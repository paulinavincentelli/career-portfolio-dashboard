"""Read-only native extraction from exact supported public employer job routes."""
from contextlib import closing
from datetime import datetime, timezone
from html.parser import HTMLParser
import http.client
import ipaddress
import json
import re
import socket
import ssl
import time
from urllib.parse import urljoin, urlsplit

LIMIT = 2_000_000
UUID = r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}"
SLUG = r"[a-z0-9](?:[a-z0-9-]{0,180}[a-z0-9])?"
FIELDS = ("basic_qualifications", "preferred_qualifications")
LABELS = {
    "basic_qualifications": "Basic / minimum qualifications",
    "preferred_qualifications": "Preferred qualifications",
}
CLOSED = re.compile(r"\b(?:this job (?:is no longer available|has been closed)|this (?:job|position|posting) is (?:closed|no longer accepting applications)|no longer accepting new applications|this role is no longer open|job not found|position has been filled)\b",re.I)


def clean(s):
    return re.sub(r"\s+", " ", str(s or "")).strip()


def route(url, fetch=False):
    if not isinstance(url, str) or not 1 <= len(url) <= 700 or not url.isascii() or re.search(r"[\s\\%]",url):
        return None
    try:
        p = urlsplit(url)
        if (p.scheme != "https" or p.username is not None or p.port not in (None,443) or
                p.netloc.lower() != p.hostname or p.hostname is None):
            return None
    except (AttributeError,ValueError):
        return None
    h,x=p.hostname,p.path
    known = [
        ("amazon","Amazon",{"www.amazon.jobs","amazon.jobs"},rf"/(?:en/)?jobs/(\d{{5,12}})(?:/{SLUG})?/?"),
        ("zoox","Zoox",{"jobs.lever.co"},rf"/zoox/({UUID})/?"),
        ("waymo","Waymo",{"careers.withwaymo.com"},rf"/jobs/({SLUG})/?"),
        ("openai","OpenAI",{"openai.com","www.openai.com"},rf"/careers/({SLUG})/?"),
        ("ashby","OpenAI",{"jobs.ashbyhq.com"},rf"/openai/({UUID})/?"),
    ]
    if fetch:
        known.append(("zoox","Zoox",{"api.lever.co"},rf"/v0/postings/zoox/({UUID})/?"))
    for source,company,hosts,pattern in known:
        m=re.fullmatch(pattern,x,re.I) if h in hosts else None
        if m:
            identity=m.group(1).lower()
            host={"amazon":"www.amazon.jobs","openai":"openai.com"}.get(source,h)
            url=f"https://{host}{x}"
            endpoint=(f"https://api.lever.co/v0/postings/zoox/{identity}" if source=="zoox" else url)
            return source,company,identity,url,endpoint
    return None


def public_address(info):
    address=ipaddress.ip_address(info[4][0])
    if isinstance(address,ipaddress.IPv6Address) and address.ipv4_mapped:
        address=address.ipv4_mapped
    return address.is_global and not address.is_multicast and not address.is_reserved


class PinnedHTTPS(http.client.HTTPSConnection):
    def connect(self):
        found=socket.getaddrinfo(self.host,443,type=socket.SOCK_STREAM,proto=socket.IPPROTO_TCP)
        if not found or any(not public_address(item) for item in found):
            raise OSError("Unexpected non-public network address")
        error=None
        for fam,typ,proto,_,addr in found[:2]:
            sock=socket.socket(fam,typ,proto)
            try:
                sock.settimeout(self.timeout)
                sock.connect(addr)
                self.sock=self._context.wrap_socket(sock,server_hostname=self.host)
                return
            except OSError as exc:
                error=exc
                sock.close()
        raise OSError("Could not connect to the posting") from error


def fetch_page(url, source, identity):
    deadline=time.monotonic()+12
    allowed_types={"application/json"} if source=="zoox" else {"text/html","application/xhtml+xml"}
    for _ in range(3):
        target=route(url, fetch=True)
        if not target or target[0]!=source or target[2]!=identity:
            raise ValueError("Posting redirected outside the supported employer route.")
        remaining=deadline-time.monotonic()
        if remaining<=0: raise TimeoutError("Posting request expired.")
        parsed=urlsplit(url)
        with closing(PinnedHTTPS(parsed.hostname,context=ssl.create_default_context(),timeout=min(4,remaining))) as conn:
            conn.request("GET",parsed.path,headers={"Accept":", ".join(sorted(allowed_types)),
                "Accept-Encoding":"identity","User-Agent":"CareerPortfolioDashboard/1.0 (user-initiated local job lookup)"})
            response=conn.getresponse()
            if response.status in (301,302,303,307,308):
                url=urljoin(url,response.getheader("Location",""))
                continue
            if response.status in (404,410):
                return None
            if response.status!=200:
                raise OSError("The employer did not return a readable posting.")
            if response.getheader("Content-Encoding","identity").lower()!="identity" or response.getheader("Content-Type","").split(";",1)[0].lower() not in allowed_types:
                raise ValueError("Unexpected posting format.")
            length=response.getheader("Content-Length")
            if length and (not length.isascii() or not length.isdigit() or len(length)>10 or int(length)>LIMIT):
                raise ValueError("Posting is too large.")
            chunks=[]; size=0
            while True:
                remaining=deadline-time.monotonic()
                if remaining<=0: raise TimeoutError("Posting request expired.")
                if conn.sock: conn.sock.settimeout(min(4,remaining))
                chunk=response.read1(min(65536,LIMIT+1-size))
                if not chunk: break
                size+=len(chunk)
                if size>LIMIT: raise ValueError("Posting is too large.")
                chunks.append(chunk)
            return b"".join(chunks).decode("utf-8",errors="strict")
    raise ValueError("Too many posting redirects.")


def fetch_public_page(url, max_chars=20000):
    """Fetch one public page for a job search and return its readable text."""
    if not isinstance(url,str) or not 1<=len(url)<=700 or not url.isascii() or re.search(r"[\s\\%]",url):
        raise ValueError("That page address is not supported.")
    parsed=urlsplit(url)
    if parsed.scheme!="https" or parsed.username is not None or parsed.password is not None:
        raise ValueError("That page address is not supported.")
    if parsed.port not in (None,443) or parsed.netloc.lower()!=parsed.hostname or parsed.hostname is None:
        raise ValueError("That page address is not supported.")
    target=parsed.path or "/"
    if parsed.query: target+="?"+parsed.query
    deadline=time.monotonic()+15
    with closing(PinnedHTTPS(parsed.hostname,context=ssl.create_default_context(),timeout=8)) as conn:
        conn.request("GET",target,headers={"Accept":"text/html, application/xhtml+xml","Accept-Encoding":"identity",
            "User-Agent":"CareerPortfolioDashboard/1.0 (user-initiated local job search)"})
        response=conn.getresponse()
        if response.status!=200:
            raise OSError("The page could not be read.")
        if (response.getheader("Content-Encoding","identity").lower()!="identity" or
                response.getheader("Content-Type","").split(";",1)[0].lower() not in {"text/html","application/xhtml+xml"}):
            raise ValueError("That page is not a readable web page.")
        length=response.getheader("Content-Length")
        if length and (not length.isascii() or not length.isdigit() or len(length)>10 or int(length)>LIMIT):
            raise ValueError("That page is too large.")
        chunks=[]; size=0
        while True:
            remaining=deadline-time.monotonic()
            if remaining<=0: raise TimeoutError("The page request expired.")
            chunk=response.read1(min(65536,LIMIT+1-size))
            if not chunk: break
            size+=len(chunk)
            if size>LIMIT: raise ValueError("That page is too large.")
            chunks.append(chunk)
    page=Blocks(b"".join(chunks).decode("utf-8",errors="replace"))
    return "\n".join(line for _,line in page.rows if line)[:max_chars]


class Blocks(HTMLParser):
    """Nonexecuting HTML -> plain text, headings, job schema, and apply links."""
    def __init__(self,content):
        super().__init__(convert_charrefs=True)
        self.rows=[]; self.links=[]; self.schemas=[]; self.meta={}
        self.kind=None; self.parts=[]; self.anchor=None; self.anchor_text=[]
        self.ignored=None; self.schema_parts=None
        self.feed(content)
        self.flush()
        self.close()

    def flush(self):
        line=clean("".join(self.parts))
        if line:
            self.rows.append((self.kind or "text",line))
        self.parts=[]

    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if self.ignored: return
        if tag in {"script","style","template","svg","noscript"}:
            self.ignored=tag
            if tag=="script" and attrs.get("type","").lower()=="application/ld+json":
                self.schema_parts=[]
            return
        if tag=="meta" and (attrs.get("property") or attrs.get("name")) and attrs.get("content"):
            self.meta[attrs.get("property") or attrs.get("name")]=clean(attrs["content"])
        if tag=="a":
            self.anchor=attrs.get("href") or ""; self.anchor_text=[]
        if tag in {"h1","h2","h3","h4","h5","h6","p","li","br","div","section","main","article","ul","ol","dt","dd"}:
            self.flush()
            if tag not in {"br","p"} or self.kind not in {"li","dd"}:
                self.kind=tag if tag!="br" else self.kind

    def handle_endtag(self,tag):
        if self.ignored:
            if tag==self.ignored:
                self.ignored=None
                if self.schema_parts is not None:
                    try:
                        blob=json.loads("".join(self.schema_parts))
                        if isinstance(blob,dict):
                            blob=blob.get("@graph",[blob])
                        if isinstance(blob,list):
                            self.schemas.extend(v for v in blob if isinstance(v,dict) and v.get("@type")=="JobPosting")
                    except (ValueError,RecursionError):
                        pass
                    self.schema_parts=None
            return
        if tag=="a" and self.anchor is not None:
            self.links.append((self.anchor,clean("".join(self.anchor_text))))
            self.anchor=None
        if tag in {"h1","h2","h3","h4","h5","h6","p","li","div","section","main","article","ul","ol","dt","dd"}:
            self.flush()
            if not (tag=="p" and self.kind=="li"): self.kind=None

    def handle_data(self,text):
        if self.ignored:
            if self.schema_parts is not None:self.schema_parts.append(text)
            return
        if self.anchor is not None:self.anchor_text.append(text)
        self.parts.append(text)


def heading_for(line,source):
    word=line.strip(" :.–!?").casefold()
    if (re.fullmatch(r"(?:basic|minimum|required|position|essential|mandatory) (?:qualifications|requirements)",word) or
        (source in {"amazon","zoox","waymo"} and word in {"qualifications","requirements","what you'll need to succeed","what you’ll need to succeed","what you’ll need","what you'll need"} or source=="waymo" and word=="you have")):
        return FIELDS[0]
    if (re.fullmatch(r"(?:preferred|bonus|desired|additional) (?:qualifications|requirements)",word) or
            word in {"nice to have","nice-to-have","bonus points","we prefer","we'd prefer if you have","we’d prefer if you have","preferred"}):
        return FIELDS[1]
    if (word.startswith("you may thrive") or word.startswith("you might thrive") or word.startswith("you'll thrive") or word.startswith("you’ll thrive") or
        word in {"what we're looking for","what we’re looking for","what you bring","what you'll bring","what you’ll bring","you have","what success looks like","we are looking for"}):
        return FIELDS[1]
    return None


def qualifications(rows,source,trustworthy=False):
    found={key:[] for key in FIELDS}; notes={}; active=None; groups={}; current_group=None
    closed_section=re.compile(r"^(?:about (?:us|the (?:role|team|company))|compensation|salary|benefits|job details|responsibilities|in this role(?:, you will)?|you will|equal opportunity|apply now|who we (?:are|hire)|ready to apply)(?:$|:)",re.I)
    for kind,line in rows:
        first,colon,rest=line.partition(":")
        full=heading_for(line,source)
        prefix=heading_for(first,source) if colon else None
        marked=full or prefix
        if marked:
            active=marked
            current_group=None
            if active==FIELDS[1]:
                current_group=clean(line if full else first).rstrip(":")
                groups.setdefault(current_group,[])
            if not full and rest.strip():
                found[active].append(rest.strip())
                if current_group:groups[current_group].append(rest.strip())
            continue
        if kind.startswith("h") or closed_section.match(line) or line.startswith(("OpenAI is an equal opportunity","Amazon is an equal opportunity","Zoox is an equal opportunity","Waymo is an equal opportunity","#0000")):
            active=None; current_group=None
            continue
        if active and line not in found[active] and len(line)>=3:
            line=re.sub(r"(?:[ .]*#0000)$","",line).strip()
            if line:
                found[active].append(line[:2200])
                if current_group:groups[current_group].append(line[:2200])
    # Employers sometimes say their Preferred section only references minimum requirements.
    for field in FIELDS:
        values=found[field]
        crossref=re.compile(r"^(?:please )?(?:see|refer to) (?:the )?(?:job description|(?:basic |minimum |above )?(?:position )?(?:requirements|qualifications))",re.I)
        if field==FIELDS[1] and values and all(crossref.match(v) or re.match(r"all applicants must meet",v,re.I) for v in values):
            notes[field+"_note"]="The employer refers to the listed minimum requirements; it does not provide a separate preferred list."
            values=[]
        if trustworthy and any(found.values()) and not values and field+"_note" not in notes:
            notes[field+"_note"]={
                FIELDS[0]:"No separate minimum requirements section is explicitly listed on this posting.",
                FIELDS[1]:"No separate preferred qualifications section is explicitly listed on this posting.",
            }[field]
        found[field]=list(dict.fromkeys(values))[:40]
    grouped=[{"heading":heading,"items":[v for v in items if v in found[FIELDS[1]]]} for heading,items in groups.items()]
    return {**found,**notes,"preferred_qualification_sections":[g for g in grouped if g["items"]]}


def salary_range(low,high,currency="USD",unit="YEAR"):
    if (currency=="USD" and str(unit).upper() in {"YEAR","YEARLY","ANNUAL","P1Y","PER YEAR"} and
        type(low) in (int,float) and type(high) in (int,float) and 10_000<=low<=high<=10_000_000):
        return f"${low:,.0f}–${high:,.0f} USD / year · posted base salary"
    return ""


def schema_fields(schema):
    title=clean(schema.get("title"))
    location=schema.get("jobLocation",[])
    if isinstance(location,dict):location=[location]
    locations=[]
    if isinstance(location,list):
        for item in location:
            address=item.get("address") if isinstance(item,dict) else None
            if isinstance(address,dict):
                city=clean(address.get("addressLocality")); region=clean(address.get("addressRegion"))
                if city:locations.append(", ".join(v for v in (city,region) if v))
    bs=schema.get("baseSalary")
    value=bs.get("value") if isinstance(bs,dict) else None
    pay=salary_range(value.get("minValue"),value.get("maxValue"),bs.get("currency"),value.get("unitText")) if isinstance(value,dict) else ""
    return title,", ".join(dict.fromkeys(locations)),pay


def extract(source,company,ident,url,body):
    if not body:return None
    title=location=pay=""
    rows=[]; expected=False
    if source=="zoox":
        data=json.loads(body)
        hosted=route(data.get("hostedUrl"))
        apply=urlsplit(data.get("applyUrl",""))
        if data.get("id")!=ident or not hosted or hosted[2]!=ident or apply.hostname!="jobs.lever.co" or apply.path!=f"/zoox/{ident}/apply":
            return None
        title=clean(data.get("text"))
        where=data.get("categories",{}); location=clean(where.get("location",""))
        work={"onsite":"on-site","onSite":"on-site"}.get(clean(data.get("workplaceType")),clean(data.get("workplaceType")))
        if work in {"hybrid","on-site","remote"} and location:location+=f" ({work.title()})"
        salary=data.get("salaryRange")
        if isinstance(salary,dict):
            pay=salary_range(salary.get("min"),salary.get("max"),salary.get("currency"),salary.get("interval"))
        rows=Blocks(data.get("descriptionBody") or data.get("description") or "").rows
        for section in data.get("lists",[]):
            rows.append(("h2",clean(section.get("text",""))))
            rows.extend(Blocks(section.get("content","")).rows)
        expected=bool(title and rows)
    else:
        page=Blocks(body)
        top=next((i for i,(t,_) in enumerate(page.rows) if t=="h1"),0)
        outer=page.rows[top:]
        apply=[urljoin(url,h) for h,t in page.links if t.casefold().startswith("apply")]
        schema=page.schemas[0] if len(page.schemas)==1 else {}
        if schema:
            title,location,pay=schema_fields(schema)
        title=title or next((s for t,s in outer if t=="h1"),"")
        if not title and source=="openai":
            candidate=page.meta.get("og:title","")
            title=re.sub(r"\s*[|–]\s*OpenAI\s*$","",candidate).strip() or next((v for k,v in outer if k=="h2"),"")
        if source=="amazon":
            expected=any(urlsplit(v).hostname in {"amazon.jobs","www.amazon.jobs"} and
                urlsplit(v).path==f"/applicant/jobs/{ident}/apply" for v in apply)
            start=next((i for i,(k,t) in enumerate(outer) if k.startswith("h") and t.casefold()=="description"),-1)
            end=next((i for i,(k,t) in enumerate(outer) if i>start and k.startswith("h") and t.casefold()=="job details"),len(outer))
            rows=outer[start+1:end] if start>=0 else []
            if not location:
                locations=[]
                for _,item in outer[end:end+15]:
                    m=re.fullmatch(r"USA, ([A-Z]{2}), ([A-Za-z .'-]{2,55})",item)
                    if m:locations.append(m[2]+", "+m[1])
                location=" / ".join(dict.fromkeys(locations))
        elif source in {"openai","ashby"}:
            expected=any(urlsplit(v).hostname=="jobs.ashbyhq.com" and
                re.fullmatch(rf"/openai/{ident if source=='ashby' else UUID}/application/?",urlsplit(v).path,re.I) for v in apply)
            if source=="ashby" and schema:
                identifier=schema.get("identifier",{})
                if isinstance(identifier,dict) and identifier.get("value")==ident and schema.get("directApply") is True and not any(CLOSED.search(line) for _,line in outer):
                    expected=True
            start=next((i for i,(_,t) in enumerate(outer) if t==title),0)
            end=next((i for i,(_,t) in enumerate(outer) if i>start and (t.startswith("OpenAI is an equal opportunity") or t.startswith("We are an equal opportunity") or t.casefold()=="about openai")),len(outer))
            rows=outer[start:end]
            if not pay:
                for _,label in outer:
                    match=re.fullmatch(r"\$([0-9]{2,3})K\s*[–—-]\s*\$([0-9]{2,3})K(?:\s*\+\s*Offers Equity)?",label,re.I)
                    if match:
                        pay=salary_range(int(match[1])*1000,int(match[2])*1000)
                        break
            if source=="ashby" and schema.get("description"):
                rows=Blocks(schema["description"]).rows
            if not location and ident.endswith("san-francisco"):
                location="San Francisco, CA"
        elif source=="waymo":
            expected=bool(schema and any(urlsplit(v).hostname=="careers.withwaymo.com" and
                urlsplit(v).path.rstrip("/")==f"/jobs/{ident}" and urlsplit(v).fragment=="apply" for v in apply))
            rows=Blocks(schema.get("description","")).rows
    all_text=" ".join(line for _,line in rows)
    if not expected or not title or not all_text or CLOSED.search(all_text):
        return None
    supported=qualifications(rows,source)
    found=any(supported[key] for key in FIELDS)
    trusted=found and len(all_text)>=200
    details=qualifications(rows,source,trustworthy=trusted)
    if not pay:
        match=re.search(r"\$([1-9]\d{2}(?:,?\d{3}))(?:\s*(?:/year|per year|USD))?\s*(?:–|—|-|to)\s*\$([1-9]\d{2}(?:,?\d{3}))",all_text,re.I)
        if match:pay=salary_range(*[int(x.replace(",","")) for x in match.groups()])
    return {"title":title,"company":company,"url":url,"location":location,"compensation":pay,
        "description":"\n".join(line for _,line in rows)[:13000],"requirements":[],"source":company+" official posting",
        "checked_at":datetime.now(timezone.utc).isoformat(),**details},trusted


def posting_details(payload):
    target=route(payload.get("url") if isinstance(payload,dict) and set(payload)=={"url"} else None)
    if target is None:
        return {"status":"unsupported","job":None,"message":"This link is not a supported official job posting. You can still enter the details manually."}
    source,company,ident,url,endpoint=target
    try:
        body=fetch_page(endpoint,source,ident)
        parsed=extract(source,company,ident,url,body)
    except (OSError,ValueError,TypeError,AttributeError,http.client.HTTPException,RecursionError):
        parsed=None
    if not parsed:
        return {"status":"unavailable","job":None,"message":"The employer’s posting could not be verified as open and readable. Nothing was saved."}
    job,captured=parsed
    if captured:
        return {"status":"open","job":job,"message":"Job details pulled from the employer’s posting. Review them before saving."}
    return {"status":"partial","job":job,"message":"The posting is open, but its qualifications couldn’t be separated reliably. Check the posting or add them manually."}

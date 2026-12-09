// Demo portfolio used only in Demo mode (index.html?demo).
// Sample profile built from public information about Elon Musk, for illustration only.
// It is not affiliated with, written by, or endorsed by Elon Musk or his companies.
// The contact details are placeholders (reserved example.com domain, fictional 555-01xx number).
// The cover letter and saved jobs are fictional templates (made-up companies), not his.
// Demo mode keeps everything in memory; new portfolios always start blank.
const careerSeed = {
  profile: {
    name: "Elon Musk",
    contact: "elon.musk@example.com · (555) 010-0142 · Starbase, Texas",  // placeholder contact: reserved example domain and fictional 555-01xx number
    education: "B.A., Physics and B.S., Economics (Wharton) — University of Pennsylvania, 1997\nAttended Queen's University, Kingston, Ontario, 1990–1992; began graduate studies in physics at Stanford University in 1995 and left after two days to start a company",
    summary: "Engineer and entrepreneur who founded SpaceX and has led Tesla as CEO since 2008. Co-founded Zip2, X.com (later PayPal), Neuralink and The Boring Company. Led SpaceX through the first landing of an orbital rocket booster, the return of crewed launches to U.S. soil, Starlink's growth past 13 million subscribers and the largest IPO in history."
  },
  roles: [
    {id:"spacex", title:"Founder, CEO & Chief Engineer", company:"SpaceX", dates:"2002 – Present", location:"Starbase, TX", current:true},
    {id:"tesla", title:"Chief Executive Officer (Chairman 2004–2018)", company:"Tesla", dates:"2004 – Present", location:"Austin, TX"},
    {id:"neuralink", title:"Co-founder", company:"Neuralink", dates:"2016 – Present", location:"Fremont, CA"},
    {id:"boring", title:"Founder", company:"The Boring Company", dates:"2016 – Present", location:"Bastrop, TX"},
    {id:"paypal", title:"Co-founder & CEO", company:"X.com (later PayPal)", dates:"1999 – 2002", location:"Palo Alto, CA"},
    {id:"zip2", title:"Co-founder", company:"Zip2", dates:"1995 – 1999", location:"Palo Alto, CA"}
  ],
  achievements: [
    {id:"booster-landing",role:"spacex",title:"Landed an orbital rocket booster",category:"Engineering",metric:"First ever",detail:"SpaceX landed the first stage of a Falcon 9 upright at Cape Canaveral after an orbital launch, a first in spaceflight history.",source:"Space.com, Dec 2015",
      date:"2015-12-21",outcome:"Made orbital-class rocket boosters recoverable",measurement:"first-ever landing of an orbital booster, followed by the first reflight of a used booster in March 2017",approach:"leading SpaceX's Falcon 9 controlled-descent and landing program"},
    {id:"dragon",role:"spacex",title:"Flew a commercial spacecraft to orbit and back",category:"Engineering",metric:"First commercial",detail:"Dragon became the first commercial spacecraft from a privately owned company to orbit Earth and return.",source:"CNN Fast Facts",
      date:"2010-12-08",outcome:"Proved a private company could return a spacecraft from orbit",measurement:"first commercial spacecraft by a private company to orbit and return",approach:"developing the Dragon capsule and Falcon 9 launch system at SpaceX"},
    {id:"crew",role:"spacex",title:"Returned crewed launches to U.S. soil",category:"Engineering",metric:"First since 2011",detail:"SpaceX and NASA launched astronauts on Falcon 9, the first crewed spaceflight from U.S. soil since 2011.",source:"CNN Fast Facts",
      date:"2020-05-30",outcome:"Restored U.S. crew launch capability",measurement:"first crewed spaceflight from U.S. soil since 2011",approach:"developing Crew Dragon with NASA's Commercial Crew Program"},
    {id:"starlink",role:"spacex",title:"Scaled Starlink satellite internet",category:"Business",metric:"13.6M subscribers",detail:"Starlink ended Q3 2026 with 13.6 million consumer subscribers globally.",source:"Broadband Breakfast, Oct 2026",
      date:"2026-09-30",outcome:"Built the largest satellite internet service",measurement:"13.6 million subscribers worldwide by Q3 2026",approach:"pairing reusable rockets with in-house satellite manufacturing"},
    {id:"ipo",role:"spacex",title:"Led the largest IPO in history",category:"Business",metric:"$75B raised",detail:"SpaceX listed on Nasdaq (SPCX) in June 2026, raising $75 billion, more than double the previous record.",source:"NPR, Jun 2026",
      date:"2026-06-12",outcome:"Took SpaceX public",measurement:"$75 billion raised, the largest IPO ever",approach:"leading the company through its merger with xAI and Nasdaq listing"},
    {id:"starship",role:"spacex",title:"Flew Starship to orbit",category:"Engineering",metric:"Flight 14",detail:"Starship reached orbit for the first time on its 14th test flight, carrying next-generation Starlink V3 satellites.",source:"Stocktwits, Sep 2026",
      date:"2026-09-28",outcome:"Reached orbit with a fully reusable launch system design",measurement:"first orbital Starship flight, carrying 26 Starlink V3 satellites",approach:"iterative flight testing of Starship and Super Heavy at Starbase"},
    {id:"tesla-scale",role:"tesla",title:"Scaled electric vehicle production",category:"Business",metric:"1.79M deliveries",detail:"Tesla delivered 1.79 million vehicles in 2024.",source:"AP, Jan 2026",
      date:"2024-12-31",outcome:"Grew Tesla into a high-volume automaker",measurement:"1.79 million vehicles delivered in 2024",approach:"leading Tesla as CEO and product architect"},
    {id:"tesla-ceo",role:"tesla",title:"Led Tesla as CEO since 2008",category:"Leadership",metric:"",detail:"Joined Tesla as chairman in 2004 and became CEO and product architect in October 2008.",source:"CNN Fast Facts"},
    {id:"neuralink-implant",role:"neuralink",title:"First human brain-computer implant",category:"Science",metric:"21 patients",detail:"Neuralink implanted its first device in a human patient in January 2024 and had implanted 21 patients by January 2026.",source:"AP, Jan 2024; Built In, Apr 2026",
      date:"2024-01-28",outcome:"Moved Neuralink's brain-computer interface into human trials",measurement:"first human implant in January 2024; 21 patients by January 2026",approach:"co-founding Neuralink and backing its FDA-cleared clinical trial"},
    {id:"boring-tunnels",role:"boring",title:"Founded The Boring Company",category:"Engineering",metric:"",detail:"Founded a tunneling company focused on underground transit for cars and people.",source:"Built In"},
    {id:"paypal-sale",role:"paypal",title:"Sold PayPal to eBay",category:"Business",metric:"$1.5B",detail:"X.com merged with Confinity in 2000 and became PayPal, which eBay acquired in 2002 for $1.5 billion.",source:"Britannica",
      date:"2002-10-03",outcome:"Built one of the first large online payment networks",measurement:"acquired by eBay for $1.5 billion",approach:"co-founding X.com and merging it with Confinity to form PayPal"},
    {id:"zip2-sale",role:"zip2",title:"Sold Zip2 to Compaq",category:"Business",metric:"$307M",detail:"Zip2 provided online city guides, maps and business directories to newspapers; Compaq bought it in 1999 for $307 million.",source:"Britannica; CNN Fast Facts",
      date:"1999-02-16",outcome:"Built an early online city-guide business",measurement:"sold to Compaq for $307 million",approach:"co-founding Zip2 and selling its software to newspapers"}
  ],
  skills: [
    {id:"reusable",name:"Reusable launch systems",category:"Engineering"},
    {id:"rocket",name:"Rocket and spacecraft design",category:"Engineering"},
    {id:"ev",name:"Electric vehicles",category:"Engineering"},
    {id:"manufacturing",name:"Manufacturing scale-up",category:"Engineering"},
    {id:"satellite",name:"Satellite networks",category:"Engineering"},
    {id:"product",name:"Product architecture",category:"Leadership"},
    {id:"founding",name:"Company building",category:"Leadership"},
    {id:"capital",name:"Capital raising",category:"Business"},
    {id:"physics",name:"Physics",category:"Science"},
    {id:"economics",name:"Economics",category:"Business"},
    {id:"bci",name:"Brain-computer interfaces",category:"Science"},
    {id:"software",name:"Internet software",category:"Engineering"}
  ],
  resumes: [
    {id:"demo-cover-letter",kind:"cover-letter",jobId:"demo-job-1",resumeId:"",name:"Cover letter template — Head of Launch Operations",target:"Head of Launch Operations",company:"Northwind Aerospace",
      content:"Dear Hiring Team,\n\nI'm applying for the Head of Launch Operations role at Northwind Aerospace. [Open with why this role and company interest you.]\n\n[Pick one or two achievements from your portfolio that match the posting. Lead with the outcome, then the measurement, then how you did it.]\n\n[Close with what you would focus on in your first months and a thank-you.]\n\nSincerely,\n[Your name]",
      added:"2026-11-02T17:00:00.000Z",updated:"2026-11-02T17:00:00.000Z",description:"Fictional template for the demo.",summary:"",roles:[],skills:[],achievements:[]}
  ],
  interestedRoles: [
    {id:"demo-job-1",title:"Head of Launch Operations",company:"Northwind Aerospace",location:"Remote (US)",url:"",description:"Fictional example posting. Lead launch operations, range safety and mission readiness for a growing launch provider.",notes:"Example saved job for the demo (fictional company).",status:"Applied",added_at:"2026-10-28T17:00:00.000Z",updated_at:"2026-11-02T17:00:00.000Z"},
    {id:"demo-job-2",title:"VP, Vehicle Manufacturing",company:"Contoso Mobility",location:"Austin, TX",url:"",description:"Fictional example posting. Own vehicle production ramp, factory automation and quality.",notes:"Example saved job for the demo (fictional company).",status:"Interested",added_at:"2026-11-10T17:00:00.000Z",updated_at:"2026-11-10T17:00:00.000Z"},
    {id:"demo-job-3",title:"Director, Satellite Networks",company:"Fabrikam Space",location:"Seattle, WA · Hybrid",url:"",description:"Fictional example posting. Lead constellation planning and ground network operations.",notes:"",status:"To review",added_at:"2026-11-18T17:00:00.000Z",updated_at:"2026-11-18T17:00:00.000Z"}
  ]
};

;
"use strict";

const jobSearch = {
  query:"", posting:"", source:"portfolio", jobs:[], selected:null, report:null,
  busy:false, matching:false, error:"", note:"", careerUrl:"",
  connected:false, model:"gpt-5.4", available:false, manualPostingUrl:"",
  engine:"", ollamaModel:""
};
let jobSearchTimer;
let jobSearchVersion = 0;
let jobMatchVersion = 0;
let jobSearchController;
const interestedRoleStatuses = ["To review", "Interested", "Applied", "Interviewing", "Archived"];
const interestedRoleFilter = {query:"", status:""};
let archivedRolesOpen = false;
let rolesPane = "saved";
let savedJobReview = null;
let discoverScrollY = 0;

function validInterestedRole(item) {
  return item && ["id","title","company","location","url","description","notes","status","added_at","updated_at"]
    .every(key=>typeof item[key]==="string") && item.id && item.title.trim() && item.company.trim() &&
    interestedRoleStatuses.includes(item.status) && (!item.url || Boolean(publicJobLink(item.url)));
}
function interestedRoles() { return state.interestedRoles ?? []; }
function roleLinkKey(value) {
  const link=publicJobLink(value);
  if (!link) return "";
  const url=new URL(link);
  url.hash="";
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_|^(gclid|fbclid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href.replace(/\/$/, "");
}
function duplicateInterestedRole(job, exceptId="") {
  const link=roleLinkKey(job.url);
  return interestedRoles().find(item=>item.id!==exceptId &&
    (link && roleLinkKey(item.url) ? link===roleLinkKey(item.url) :
      item.title.trim().toLowerCase()===job.title.trim().toLowerCase() &&
      item.company.trim().toLowerCase()===job.company.trim().toLowerCase()));
}
function interestedRoleLogo(item) {
  const initials=item.company.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase();
  return '<span class="interested-company-logo company-initials" aria-hidden="true">'+e(initials)+'</span>';
}
function roleAnalysis(value) {
  const clean=String(value || '').replace(/^\s*Verified\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+\d{1,2},?\s+\d{4}\.?\s*/i,'').trim();
  const result={fit:'',tradeoff:'',interview_angle:'',notes:''};
  const headings=[...clean.matchAll(/(?:^|\s+)(Fit|Tradeoff|Interview angle|Notes)\s*:/gi)];
  if(!headings.length){result.notes=clean;return result;}
  result.notes=clean.slice(0,headings[0].index).trim();
  headings.forEach((match,index)=>{
    const key=match[1].toLowerCase().replace(' ','_');
    const text=clean.slice(match.index+match[0].length,headings[index+1]?.index ?? clean.length).trim();
    result[key]=[result[key],text].filter(Boolean).join('\n');
  });
  return result;
}
function roleAnalysisText(analysis) {
  return [['Fit','fit'],['Tradeoff','tradeoff'],['Interview angle','interview_angle'],['Notes','notes']].filter(([,key])=>analysis[key]?.trim()).map(([label,key])=>label+': '+analysis[key].trim()).join('\n');
}
function interestedRoleNotes(value) {
  const analysis=roleAnalysis(value);
  return '<ul class="interested-role-notes">'+[['Fit',analysis.fit || 'Not reviewed yet.'],['Tradeoff',analysis.tradeoff],['Interview angle',analysis.interview_angle || 'Not reviewed yet.'],['Notes',analysis.notes]]
    .filter(([,text])=>text).map(([label,text])=>'<li><strong>'+label+':</strong> '+e(text)+'</li>').join('')+'</ul>';
}
function jobQualifications(job) {
  const list=value=>Array.isArray(value)?value.filter(item=>typeof item==='string' && item.trim()):[];
  const found={basic:list(job.basic_qualifications),preferred:list(job.preferred_qualifications)};
  let section='';
  const text=String(job.description || '').replace(/\b((?:basic|minimum|required|position|preferred)\s+(?:qualifications|requirements))\s*:/gi,'\n$1:\n');
  for(let line of text.split(/\n+/)) {
    const heading=line.match(/^\s*(?:(basic|minimum|required|position)\s+(?:qualifications|requirements)|(preferred)\s+(?:qualifications|requirements))\s*:?\s*(.*)$/i);
    if(heading){section=heading[2]?'preferred':'basic';line=heading[3];}
    if(/^\s*(?:position\s+)?(?:responsibilities|benefits|compensation|about the (?:team|company)|job details)\s*:?\s*$/i.test(line) || /^\s*(?:Amazon(?:\.com)? is an|Our inclusive culture|\d+ hours\s*\/\s*week|Salary Range\b)/i.test(line)){section='';continue;}
    line=line.replace(/#0000/g,'').trim().replace(/^[•*\-]\s*/,'');
    if(section && !list(job[section+'_qualifications']).length && line)found[section].push(line);
  }
  for(const key of ['basic','preferred'])found[key]=[...new Set(found[key])];
  return found;
}
function jobCompensation(job) {
  return typeof job.compensation==='string' && job.compensation.trim()?job.compensation.trim():'Pay range not provided';
}
function roleStatusSelect(item) {
  const tone=status=>'status-'+status.toLowerCase().replace(/\s+/g,'-');
  const label='Status for '+item.title+' at '+item.company;
  return '<details class="role-status-control" data-role-status-menu="'+e(item.id)+'"><summary class="role-status-select '+tone(item.status)+'" aria-label="'+e(label+': '+item.status)+'"><span class="role-status-dot" aria-hidden="true"></span>'+e(item.status)+'<span class="role-status-arrow" aria-hidden="true"></span></summary>'+
    '<fieldset class="role-status-options"><legend class="sr-only">'+e(label)+'</legend>'+interestedRoleStatuses.map(status=>
      '<label class="role-status-option '+tone(status)+'"><input type="radio" name="role-status-'+e(item.id)+'" aria-label="'+e(status)+'" data-role-status="'+e(item.id)+'" value="'+e(status)+'"'+(item.status===status?' checked':'')+'><span class="role-status-dot" aria-hidden="true"></span><span>'+e(status)+'</span></label>').join('')+'</fieldset></details>';
}

const postingQualificationFields=[
  ["basic_qualifications","Basic / minimum qualifications","basic_qualifications_note","basic"],
  ["preferred_qualifications","Preferred qualifications","preferred_qualifications_note","preferred"]
];
function postingStrings(items) {
  return Array.isArray(items)?[...new Set(items.filter(item=>typeof item==="string").map(item=>item.trim()).filter(Boolean))]:[];
}
function preferredPostingSections(job) {
  const raw=Array.isArray(job.preferred_qualification_sections)?job.preferred_qualification_sections:[];
  const cleaned=raw.filter(group=>group && typeof group.heading==="string" && group.heading.trim())
    .map(group=>({heading:group.heading.trim(),items:postingStrings(group.items)})).filter(group=>group.items.length);
  const older=postingStrings(job.posting_expectations);
  if(older.length)cleaned.push({heading:"Other information from the posting",items:older});
  return cleaned;
}
function postingQualificationBody(items,note,groups=[]) {
  const groupedItems=new Set(groups.flatMap(group=>group.items));
  const individual=items.filter(item=>!groupedItems.has(item));
  const list=values=>'<ul>'+values.map(item=>'<li>'+e(item)+'</li>').join("")+'</ul>';
  return (individual.length?list(individual):"")+
    groups.map(group=>'<h4>'+e(group.heading)+'</h4>'+list(group.items)).join("")+
    (typeof note==="string" && note.trim()?'<p class="muted">'+e(note)+'</p>':"")+
    (!items.length && !groups.length && !(typeof note==="string" && note.trim())?'<p class="muted">Not captured yet. Check the original posting or add the requirements in Edit job.</p>':"");
}
function postingSourceText(job) {
  const checked=typeof job.checked_at==="string" && Number.isFinite(Date.parse(job.checked_at))?dateDisplay(job.checked_at):"";
  return checked?"Fetched from the employer’s posting on "+checked+".":"";
}
function qualificationsPatch(current, fetched) {
  const existing=jobQualifications(current);
  const patch={};
  for(const [key,,noteKey,section] of postingQualificationFields) {
    const existingItems=existing[section];
    if(existingItems.length || (section==="preferred" && preferredPostingSections(current).length) ||
       (typeof current[noteKey]==="string" && current[noteKey].trim())) continue;
    const incoming=postingStrings(fetched[key]);
    if(incoming.length)patch[key]=incoming;
    if(section==="preferred"){
      const sections=preferredPostingSections(fetched);
      if(sections.length)patch.preferred_qualification_sections=sections;
    }
    if(typeof fetched[noteKey]==="string" && fetched[noteKey].trim())patch[noteKey]=fetched[noteKey].trim();
  }
  return patch;
}
function postingQualificationPreview(job, review) {
  const lookup=review?.postingLookup;
  if(!lookup)return "";
  if(lookup.busy)return '<p class="job-result-note" role="status">Checking the employer’s posting…</p>';
  const groups=preferredPostingSections(lookup.patch ?? {});
  const details=postingQualificationFields.filter(([key,,noteKey,section])=>
    lookup.patch?.[key]?.length || lookup.patch?.[noteKey] || (section==="preferred" && groups.length));
  return '<section class="job-result-note" aria-label="Posting refresh preview"><h3>Posting refresh preview</h3>'+
    '<p role="status">'+e(lookup.message || "")+'</p>'+
    (lookup.fetched?.checked_at?'<p>'+e(postingSourceText(lookup.fetched))+'</p>':"")+
    details.map(([key,label,noteKey,section])=>'<section><h4>'+e(label)+'</h4>'+
      postingQualificationBody(lookup.patch[key] ?? [],lookup.patch[noteKey],section==="preferred"?groups:[])+'</section>').join("")+
    (lookup.error?'<p class="job-error" role="alert">'+e(lookup.error)+'</p>':"")+
    (details.length?btn(lookup.saving?"Saving…":"Add missing details","apply-posting-refresh",{variant:"primary"}):"")+'</section>';
}
async function refreshSavedPosting(id) {
  const review=savedJobReview;
  const item=interestedRoles().find(x=>x.id===id);
  if(!item || review?.id!==id || !publicJobLink(item.url) || review.postingLookup?.busy || review.postingLookup?.saving)return;
  const lookup=review.postingLookup={busy:true,url:item.url};
  refreshSearchView();
  try {
    const result=await careerApi("posting-details",{url:item.url});
    const current=interestedRoles().find(x=>x.id===id);
    if(savedJobReview!==review || !current || current.url!==lookup.url)return;
    lookup.fetched=["open","partial"].includes(result.status)?result.job:null;
    lookup.patch=lookup.fetched?qualificationsPatch(current,lookup.fetched):{};
    lookup.message=Object.keys(lookup.patch).length
      ?"Review the details below. Saving will only add details that are missing."
      : (result.message || "No new source details were found. The saved job is unchanged.");
    if(lookup.fetched && !Object.keys(lookup.patch).length)lookup.message+=" Nothing will be changed.";
  } catch(error) {
    lookup.message="The posting could not be checked locally. Open the original posting or enter details in Edit job.";
  } finally {
    lookup.busy=false;
    if(savedJobReview===review) {
      refreshSearchView();
      document.querySelector('[aria-label="Posting refresh preview"]')?.scrollIntoView({block:"nearest"});
    }
  }
}
async function applySavedPostingRefresh() {
  const review=savedJobReview;
  const lookup=review?.postingLookup;
  if(!lookup?.fetched || lookup.busy || lookup.saving)return;
  const current=interestedRoles().find(item=>item.id===review.id);
  if(!current || current.url!==lookup.url) {
    lookup.error="This job’s link changed. Refresh the posting again before saving.";
    refreshSearchView();return;
  }
  const patch=qualificationsPatch(current,lookup.fetched);
  if(!Object.keys(patch).length) {
    lookup.message="There are no missing details to add. The saved job is unchanged.";
    lookup.patch={};refreshSearchView();return;
  }
  // If a different update populated any field since the preview, never replace it.
  const permitted=Object.fromEntries(Object.entries(patch).filter(([key])=>Object.hasOwn(lookup.patch,key)));
  if(!Object.keys(permitted).length) {
    lookup.message="This job changed. Check the posting again before saving.";
    lookup.patch={};refreshSearchView();return;
  }
  lookup.saving=true;
  lookup.error="";
  refreshSearchView();
  try {
    const record={...current,...permitted,
      ...(lookup.fetched.checked_at?{qualifications_checked_at:lookup.fetched.checked_at}:{}),
      ...(publicJobLink(lookup.fetched.url)?{qualifications_source_url:lookup.fetched.url}:{}),
      updated_at:new Date().toISOString()};
    await commitWorkspace({...state,interestedRoles:interestedRoles().map(item=>item.id===current.id?record:item)},"Posting details added");
    lookup.patch={};
    lookup.fetched=null;
    lookup.message="Missing details were added. Existing job notes and status were kept.";
  } catch(error) {
    lookup.error=error.message || "The details couldn’t be saved. Check the posting again before retrying.";
  } finally {
    lookup.saving=false;
    if(savedJobReview===review)refreshSearchView();
  }
}
function savedRoleQualifications(job) {
  const qualifications=jobQualifications(job);
  const section=(heading,items,note,groups=[])=>'<section><h3>'+heading+'</h3>'+postingQualificationBody(items,note,groups)+'</section>';
  return '<section class="panel job-qualifications" id="job-details" tabindex="-1">'+sectionTitle('Qualifications',job.title+' · '+job.company,
    '<div class="button-group">'+(publicJobLink(job.url)?btn("Refresh from posting","refresh-saved-posting",{id:job.id,symbol:"file"}):"")+
    btn('Hide review','close-saved-job-review',{variant:'quiet'})+'</div>')+
    '<div class="qualification-source">'+(publicJobLink(job.url)?'<a class="inline-link" href="'+e(publicJobLink(job.url))+'" target="_blank" rel="noopener noreferrer">View original posting</a>':'')+
    (job.qualifications_summary?'<p class="muted">Summarized from the employer’s posting.</p>':'')+
    (postingSourceText({checked_at:job.qualifications_checked_at || job.checked_at})?'<p class="muted">'+e(postingSourceText({checked_at:job.qualifications_checked_at || job.checked_at}))+'</p>':"")+'</div>'+
    '<div class="qualification-grid">'+section('Basic / minimum qualifications',qualifications.basic,job.basic_qualifications_note)+section('Preferred qualifications',qualifications.preferred,job.preferred_qualifications_note,preferredPostingSections(job))+
     '</div>'+postingQualificationPreview(job,savedJobReview?.id===job.id?savedJobReview:null)+'</section>';
}
function interestedRoleCards(archived=false) {
  const query=interestedRoleFilter.query.trim().toLowerCase();
  const ordered=interestedRoles().filter(item=>(item.status==='Archived')===archived).sort((a,b)=>(Date.parse(b.added_at) || 0)-(Date.parse(a.added_at) || 0));
  const items=ordered.filter(item=>(archived || !interestedRoleFilter.status || item.status===interestedRoleFilter.status) &&
    [item.title,item.company,item.location,item.notes,item.description].join(" ").toLowerCase().includes(query));
  if (!items.length) return archived?empty(ordered.length?"No matching archived jobs":"No archived jobs yet",ordered.length?"Try another search.":"Jobs you archive will appear here."):
    empty(ordered.length?"No matching roles":"Your next opportunity starts here",
    ordered.length?"Try another filter or search.":"Add a job you come across, or find one in Find jobs. New jobs start in To review.");
  return '<div class="interested-role-list">'+items.map(item=>
    '<div class="interested-role-item"><article class="interested-role-card"><span class="saved-number" aria-label="'+(archived?'Archived role':'Role')+' '+(ordered.indexOf(item)+1)+' of '+ordered.length+'">'+(ordered.indexOf(item)+1)+'</span><div class="interested-role-content">'+
    '<time class="saved-date" datetime="'+e(item.added_at)+'">Added '+e(dateDisplay(item.added_at))+'</time>'+
    '<div class="interested-role-heading"><div class="interested-role-identity">'+interestedRoleLogo(item)+'<div><h3><button type="button" class="role-review-title" data-action="review-interested-role" data-id="'+e(item.id)+'" aria-expanded="'+(savedJobReview?.id===item.id)+'">'+e(item.title)+'</button></h3><span class="job-company">'+e(item.company)+
    '</span><p class="muted">'+e(item.location || "Location not specified")+'</p><p class="role-compensation">'+e(jobCompensation(item))+'</p></div></div>'+roleStatusSelect(item)+'</div>'+
    interestedRoleNotes(item.notes)+
    '<small class="muted">'+e(item.source || "Added manually")+'</small>'+
    '<div class="interested-role-actions">'+
    (publicJobLink(item.url)?'<a class="button" href="'+e(publicJobLink(item.url))+'" target="_blank" rel="noopener noreferrer">Open posting</a>':"")+
    '<button type="button" class="button" data-action="review-interested-role" data-id="'+e(item.id)+'" aria-expanded="'+(savedJobReview?.id===item.id)+'"'+(savedJobReview?.id===item.id?' aria-controls="job-details"':'')+'>'+(savedJobReview?.id===item.id?'Hide review':'Review role')+'</button>'+btn("Customized Resume","customized-resume",{id:item.id,symbol:"file"})+btn("Edit","edit-interested-role",{id:item.id,variant:"quiet"})+
    '</div></div></article>'+(savedJobReview?.id===item.id?savedRoleQualifications(item):'')+'</div>').join("")+'</div>';
}
function openCustomizedResume(id) {
  const job=interestedRoles().find(item=>item.id===id);
  if(!job)return;
  modal('Customized Resume','<div class="dialog-body form-grid"><div><h3>'+e(job.title)+'</h3><p class="muted">'+e(job.company)+'</p></div>'+
    '<p>Customized résumé generation is being set up. It is not available yet.</p><div class="dialog-actions">'+btn('Close','close')+'</div></div>');
}
function archivedRolesSection() {
  const count=interestedRoles().filter(item=>item.status==='Archived').length;
  return '<details class="panel archived-roles" id="archived-roles"'+(archivedRolesOpen?' open':'')+'><summary><span>Archived jobs</span><span class="archived-role-count">'+count+'</span></summary>'+interestedRoleCards(true)+'</details>';
}
function refreshRoleResults() {
  document.querySelector('#interested-role-results').innerHTML=interestedRoleCards();
  document.querySelector('#archived-role-results').innerHTML=archivedRolesSection();
}
function interestedRolesSection() {
  const active=interestedRoles().filter(item=>item.status!=="Archived").length;
  const pending=interestedRoles().filter(item=>item.status==="To review").length;
  return '<section class="panel interested-roles">'+sectionTitle("Saved jobs",
    active+' saved · '+pending+' to review')+
    '<div class="interested-role-filters"><label class="input-icon">'+icon("search")+
    '<input type="search" id="interested-role-query" aria-label="Filter saved roles" placeholder="Filter by title, company, or notes" value="'+e(interestedRoleFilter.query)+'"></label>'+
    '<label class="field"><span class="sr-only">Filter roles by status</span><select id="interested-role-status"><option value="">All statuses</option>'+
    interestedRoleStatuses.filter(status=>status!=="Archived").map(status=>'<option'+(status===interestedRoleFilter.status?' selected':"")+'>'+e(status)+'</option>').join("")+
    '</select></label></div><div id="interested-role-results">'+interestedRoleCards()+'</div></section><div id="archived-role-results">'+archivedRolesSection()+'</div>';
}
function editInterestedRole(id="", posting=null) {
  const item=interestedRoles().find(item=>item.id===id) ?? posting ?? {};
  const analysis=roleAnalysis(item.notes);
  modal(id?"Edit job":"Add job",'<form id="interested-role-form" class="dialog-body form-grid" data-id="'+e(id)+'">'+
    field("Role title","title",item.title,{required:true})+field("Company","company",item.company,{required:true})+
    field("Location / work arrangement","location",item.location,{placeholder:"e.g., San Francisco · Hybrid"})+
    field("Posted compensation range","compensation",item.compensation,{placeholder:"e.g., $150,000–$190,000 USD / year · base salary"})+
    field("Posting URL","url",item.url,{type:"url",placeholder:"https://…"})+
    selectField("Review status","status",item.status || "To review",interestedRoleStatuses.map(status=>[status,status]))+
    field("Fit","fit",analysis.fit,{area:true,placeholder:"How this job fits your experience and skills"})+
    field("Tradeoff (optional)","tradeoff",analysis.tradeoff,{area:true,placeholder:"Any gap or tradeoff to consider; leave blank if none"})+
    field("Interview angle","interview_angle",analysis.interview_angle,{area:true,placeholder:"Relevant examples to discuss in an interview"})+
    field("Additional notes (optional)","notes",analysis.notes,{area:true})+
    field("Job description","description",item.description,{area:true})+
    field("Basic / minimum qualifications","basic_qualifications",jobQualifications(item).basic.join('\n'),{area:true,placeholder:"One requirement per line, from the posting"})+
    field("Preferred qualifications","preferred_qualifications",jobQualifications(item).preferred.join('\n'),{area:true,placeholder:"One requirement per line, from the posting"})+
    '<p id="interested-role-error" class="job-error" role="alert" hidden></p>'+
    '<div class="dialog-actions">'+btn("Cancel","close")+'<button class="button primary" type="submit">Save job</button></div></form>');
  const form=document.querySelector("#interested-role-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const values=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
    const warning=document.querySelector("#interested-role-error");
    let error="";
    if (!values.title || !values.company) error="Enter a role title and company.";
    else if (values.url && !publicJobLink(values.url)) error="Enter an http or https posting URL.";
    else if (duplicateInterestedRole(values,id)) error="This role is already saved. Edit the existing role instead.";
    if (error) {warning.textContent=error;warning.hidden=false;return;}
    const now=new Date().toISOString();
    const record={...item,...values,id:id || uid(),added_at:item.added_at || now,updated_at:now,
      source:item.source || "Added manually",requirements:item.requirements ?? []};
    if(['fit','tradeoff','interview_angle'].some(key=>key in values)) {
      record.notes=roleAnalysisText(values);
      for(const key of ['fit','tradeoff','interview_angle'])delete record[key];
    }
    for(const key of ['basic_qualifications','preferred_qualifications'])if(key in values)record[key]=values[key].split(/\n+/).map(line=>line.trim().replace(/^[•*\-]\s*/,'')).filter(Boolean);
    if(item.local_posting && item.checked_at) {
      record.qualifications_checked_at=item.checked_at;
      record.qualifications_source_url=item.url;
    }
    delete record.local_posting;
    if(id && postingQualificationFields.some(([key])=>JSON.stringify(postingStrings(record[key]))!==JSON.stringify(postingStrings(item[key]))))record.qualifications_summary=false;
    if (!validInterestedRole(record)) return;
    const roles=id?interestedRoles().map(saved=>saved.id===id?record:saved):[record,...interestedRoles()];
    try {
      await commitWorkspace({...state,interestedRoles:roles},id?"Role updated":"Role saved for review");
      if(record.status==='Archived') {
        archivedRolesOpen=false;
        if(savedJobReview?.id===record.id)savedJobReview=null;
      }
      interestedRoleFilter.query="";interestedRoleFilter.status="";
      if(form.isConnected)dialog.close();
      refreshSearchView();
    } catch(error){warning.textContent=error.message;warning.hidden=false;}
  });
}
function saveSelectedRole() {
  const job=jobSearch.jobs[jobSearch.selected];
  if (!job || job.sample) return;
  if (duplicateInterestedRole(job)) {notify("This role is already saved");return;}
  editInterestedRole("",job);
}
function switchRolesPane(pane, {posting=false}={}) {
  if (rolesPane==="find" && pane!=="find") discoverScrollY=window.scrollY;
  rolesPane=pane;
  if (pane==="find") savedJobReview=null;
  refreshSearchView();
  if (posting) {
    document.querySelector("#job-posting")?.focus();
  } else {
    window.scrollTo(0,pane==="find"?discoverScrollY:0);
    document.querySelector(pane==="find"?"#show-find-jobs":"#show-saved-jobs")?.focus({preventScroll:true});
  }
}
function reviewInterestedRole(id) {
  const job=interestedRoles().find(item=>item.id===id);
  if (!job) return;
  if(savedJobReview?.id===id){closeSavedJobReview();return;}
  savedJobReview={id,source:jobSearch.source,report:localJobReport(job),matching:false,error:""};
  refreshSearchView();
  const details=document.querySelector("#job-details");
  details?.focus({preventScroll:true});
  details?.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function closeSavedJobReview() {
  const id=savedJobReview?.id;
  savedJobReview=null;
  refreshSearchView();
  const trigger=[...document.querySelectorAll('[data-action="review-interested-role"]')].find(button=>button.dataset.id===id);
  (trigger ?? document.querySelector("#show-saved-jobs"))?.focus({preventScroll:true});
}

const skillTopics = [
  ["Enterprise Wi-Fi", /\b(wi-?fi|wireless|802\.11)\b/gi],
  ["RF engineering", /\b(rf|radio frequency|radio resource|rrm)\b/gi],
  ["Python", /\bpython\b/gi], ["Test automation", /\b(test automation|automated testing|regression|robot framework)\b/gi],
  ["CI/CD", /\b(ci\/cd|continuous integration|jenkins|github actions|gitlab|pre-commit)\b/gi],
  ["Firmware", /\bfirmware\b/gi], ["Customer escalations", /\b(escalations?|customer-facing|customer support|tac)\b/gi],
  ["Root-cause analysis", /\b(root.cause|troubleshooting|debugging|reproduction)\b/gi],
  ["Engineering leadership", /\b(leadership|engineering management|mentoring|managing teams|team management)\b/gi],
  ["Quality engineering", /\b(quality engineering|quality assurance|qa|software quality)\b/gi],
  ["Networking", /\b(networking|tcp|ip|routing|switching|sd-wan)\b/gi],
  ["Cloud platforms", /\b(cloud|aws|azure|gcp)\b/gi], ["Linux", /\blinux\b/gi],
  ["C/C++", /\bc\+\+|\bc programming\b/gi], ["Java", /\bjava\b/gi],
  ["JavaScript", /\b(javascript|typescript|react|node\.js)\b/gi],
  ["Kubernetes", /\b(kubernetes|k8s)\b/gi], ["Distributed systems", /\bdistributed systems\b/gi],
  ["Security", /\b(security|fips|compliance|threat)\b/gi],
  ["Performance testing", /\b(performance|scale|scalability|latency|load testing)\b/gi],
  ["Interoperability", /\b(interoperability|interop|roaming)\b/gi],
  ["Technical communication", /\b(presentations?|communication|enablement|technical writing)\b/gi],
  ["Partner engineering", /\b(partner|silicon|vendor)\b/gi],
  ["AI engineering", /\b(ai|machine learning|llm|artificial intelligence)\b/gi]
];

function jobProfile(sourceId) {
  if (sourceId === "portfolio") {
    return {
      id:"portfolio", name:"Full career portfolio", target:state.roles[0]?.title || "",
      summary:state.profile.summary,
      roles:state.roles.map(({title,company})=>({title,company})),
      skills:state.skills.map(item=>item.name),
      competencies:[], achievements:state.achievements.filter(eligibleAchievement).map(achievementBullet),
      incomplete:state.achievements.filter(item=>!eligibleAchievement(item)).length
    };
  }
  const saved = state.resumes.find(item=>item.id===sourceId && item.kind!=="cover-letter");
  if (!saved) return jobProfile("portfolio");
  const snapshot = saved.snapshot ?? state;
  const achievements = snapshot.achievements.filter(item=>saved.achievements.includes(item.id));
  return {
    id:saved.id, name:saved.name, target:saved.target, summary:saved.summary,
    roles:snapshot.roles.filter(item=>saved.roles.includes(item.id)).map(({title,company})=>({title,company})),
    skills:snapshot.skills.filter(item=>saved.skills.includes(item.id)).map(item=>item.name),
    competencies:(saved.competencies ?? []).map(item=>item.domain+" "+item.capabilities),
    achievements:achievements.filter(eligibleAchievement).map(achievementBullet),
    incomplete:achievements.filter(item=>!eligibleAchievement(item)).length
  };
}
function jobCandidates() {
  return [jobProfile("portfolio"),...state.resumes.filter(item=>item.kind!=="upload" && item.kind!=="cover-letter").map(item=>jobProfile(item.id))];
}
function profileText(profile) {
  return [profile.target,profile.summary,...profile.roles.map(item=>item.title+" "+item.company),
    ...profile.skills,...profile.competencies,...profile.achievements].join(" ");
}
function topicMatches(regex,text) {
  regex.lastIndex=0;
  return regex.test(text);
}
function localJobMatch(job,candidate) {
  const text = [job.title,job.description,...(job.requirements ?? [])].join(" ");
  const required = skillTopics.filter(([,pattern])=>topicMatches(pattern,text));
  const content = profileText(candidate);
  const matched = required.filter(([,pattern])=>topicMatches(pattern,content)).map(([name])=>name);
  const missing = required.filter(([name])=>!matched.includes(name)).map(([name])=>name);
  return {
    id:candidate.id, score:required.length ? Math.round(matched.length/required.length*100) : null,
    matched_skills:matched,
    strengths:matched.length ? ["Portfolio evidence mentions "+matched.slice(0,4).join(", ")+"."] : [],
    gaps:missing.length ? missing.map(name=>"Add evidence for "+name+".") : [],
    explanation:required.length ? matched.length+" of "+required.length+" detected skill areas appear in this profile. Experience depth and impact require review." :
      "The description needs more detail to identify comparable skill areas."
  };
}
function localJobReport(job) {
  return {method:"Local skill coverage",matches:jobCandidates().map(candidate=>localJobMatch(job,candidate))
    .sort((a,b)=>(b.score ?? -1)-(a.score ?? -1))};
}
function publicJobLink(value) {
  try {
    const url=new URL(value);
    return ["http:","https:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {return "";}
}
async function careerApi(path,payload,signal) {
  const response=await fetch("/api/"+path,{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal
  });
  let result;
  try {result=await response.json();}
  catch {throw Error("The local search server is unavailable. Start server.py to connect live search.");}
  if (!response.ok) throw Error(result.error || "The request could not be completed.");
  return result;
}
async function refreshCareerConnection() {
  try {
    const response=await fetch("/api/status");
    if (!response.ok) return;
    const result=await response.json();
    jobSearch.connected=result.connected;
    jobSearch.model=result.model;
    jobSearch.engine=result.engine||"";
    jobSearch.ollamaModel=result.ollama?.model||"";
    jobSearch.available=true;
  } catch {jobSearch.available=false;}
  if (view()==="roles") render();
}
function jobEngineNote() {
  if (jobSearch.engine==="ollama") return '<p class="job-result-note">Answered by the local Ollama model '+
    e(jobSearch.ollamaModel||"on this Mac")+'. Profiles and postings stay on this computer.</p>';
  if (jobSearch.engine==="openai") return '<p class="job-result-note">Answered by OpenAI ('+e(jobSearch.model)+
    '). API usage is billed separately from ChatGPT.</p>';
  return '<p class="job-result-note">No AI is answering yet. Start Ollama on this Mac, or connect an OpenAI key.</p>';
}
function searchPage() {
  const selectedSource = state.resumes.some(item=>item.id===jobSearch.source && item.kind!=="upload" && item.kind!=="cover-letter") ? jobSearch.source : "portfolio";
  jobSearch.source=selectedSource;
  const profileControl = jobProfileControl(selectedSource,"job-profile");
  const tabs='<div class="roles-discovery-heading"><div class="button-group" role="group" aria-label="Jobs view">'+
    '<button type="button" id="show-saved-jobs" class="button'+(rolesPane==="saved"?' primary':'')+'" data-action="show-saved-jobs" aria-pressed="'+(rolesPane==="saved")+'">Saved jobs</button>'+
    '<button type="button" id="show-find-jobs" class="button'+(rolesPane==="find"?' primary':'')+'" data-action="show-find-jobs" aria-pressed="'+(rolesPane==="find")+'">Find jobs</button></div></div>';
  const heading=head("Roles","Save promising jobs, review the fit, and track your next steps.",
    '<div class="button-group">'+btn("Paste job link","paste-job-link",{symbol:"file",variant:"primary"})+
    btn("Add job","add-interested-role",{symbol:"plus"})+'</div>');
  if (rolesPane==="saved") {
    return heading+tabs+interestedRolesSection();
  }
  return heading+tabs+
    '<div class="roles-discovery-heading"><div class="button-group"><h2>Find jobs</h2>'+
    btn(jobSearch.engine?"AI connection":"Connect AI","connect-career-ai",{symbol:"spark",variant:"quiet"})+
    '</div><p>Search career pages or paste a posting, then save the jobs you want to review.</p>'+
    jobEngineNote()+'</div>'+
    '<div class="job-search-options"><section class="panel job-search-option">'+
    '<form id="company-search-form" class="form-grid"><label class="field"><span>Search</span>'+
    '<input type="search" id="job-query" placeholder="Company or role, e.g., Acme or Platform Engineering" value="'+e(jobSearch.query)+'" maxlength="1000"></label>'+
    '<button class="button primary" type="submit"'+(jobSearch.busy?" disabled":"")+'>'+icon("search")+
    (jobSearch.busy?"Searching career pages…":"Search roles")+'</button></form></section>'+
    '<div class="job-search-or" role="separator" aria-label="Or"><span>OR</span></div>'+
    '<section class="panel job-search-option"><form id="posting-search-form" class="form-grid"><label class="field"><span>Job link or description</span>'+
    '<textarea id="job-posting" rows="3" placeholder="Paste a job posting URL or the full job description" maxlength="50000">'+e(jobSearch.posting)+'</textarea></label>'+
    '<button class="button primary" type="submit"'+(jobSearch.busy?" disabled":"")+'>'+icon("file")+'Review posting</button></form>'+
    '</section></div>'+
    (jobSearch.error?'<div class="job-error" role="alert">'+e(jobSearch.error)+'</div>':"")+
    (jobSearch.manualPostingUrl?'<p class="job-result-note">'+btn("Add job manually","add-job-with-posting-url",{variant:"quiet"})+'</p>':"")+
    '<section class="panel job-results" aria-busy="'+jobSearch.busy+'">'+sectionTitle("Search results",
      jobSearch.busy?"Finding official career pages and checking active listings…":
      jobSearch.jobs.length+" posting"+(jobSearch.jobs.length===1?"":"s"),
      '<div class="job-result-controls">'+btn(jobSearch.jobs.some(job=>job.sample)?"Clear sample":"Show sample",jobSearch.jobs.some(job=>job.sample)?"clear-job-sample":"show-job-sample",{variant:"quiet"})+profileControl+(jobSearch.careerUrl?'<a class="button" href="'+e(jobSearch.careerUrl)+'" target="_blank" rel="noopener noreferrer">Company careers</a>':"")+'</div>')+
    (jobSearch.note?'<p class="job-result-note">'+e(jobSearch.note)+'</p>':"")+
    (jobSearch.jobs.length?'<div class="job-cards">'+jobSearch.jobs.map((job,index)=>{
      const candidate=localJobMatch(job,jobProfile(jobSearch.source));
      return '<button type="button" class="job-card'+(jobSearch.selected===index?" selected":"")+
        '" data-action="select-job" data-id="'+index+'" aria-pressed="'+(jobSearch.selected===index)+'"><div><span class="job-company">'+e(job.company || job.source)+'</span>'+
        '<h3>'+e(job.title)+'</h3><p>'+e(job.location || "Location not specified")+'</p><small>'+e(job.source)+
        (job.checked_at?' · Checked '+e(new Date(job.checked_at).toLocaleDateString()):"")+'</small></div><span class="job-card-score">'+
        (candidate.score===null?"—":candidate.score+"%")+'<small>skill coverage</small></span></button>';
    }).join("")+'</div>':(jobSearch.busy?'<p class="job-result-note" role="status">Searching…</p>':""))+'</section>'+
    jobDetails(jobSearch.jobs[jobSearch.selected]);
}
function jobProfileControl(source,id) {
  return '<label class="field job-profile-control"><span>Analyze using</span><select id="'+id+'">'+
    '<option value="portfolio">Full career portfolio</option>'+state.resumes.filter(item=>item.kind!=="upload" && item.kind!=="cover-letter").map(item=>'<option value="'+e(item.id)+'"'+
    (item.id===source?" selected":"")+'>'+e(item.name)+'</option>').join("")+'</select></label>';
}
function highlightJobText(text,matchedSkills) {
  const patterns=skillTopics.filter(([name])=>matchedSkills.includes(name)).map(([,pattern])=>pattern.source);
  if (!patterns.length) return e(text);
  const regex=new RegExp(patterns.join("|"),"gi");
  let output="",position=0;
  for (const match of text.matchAll(regex)) {
    output+=e(text.slice(position,match.index))+'<mark>'+e(match[0])+'</mark>';
    position=match.index+match[0].length;
  }
  return output+e(text.slice(position));
}
function jobDetails(job, review=null) {
  if (!job) return "";
  if(review)return savedRoleQualifications(job);
  const context=review ?? jobSearch;
  const report=context.report ?? localJobReport(job);
  const matches=report.matches;
  const best=matches.find(item=>item.id===context.source) ?? matches[0];
  const dismiss=review
    ? btn("Back to saved jobs","close-saved-job-review",{variant:"quiet"})+
      (jobSearch.jobs.length?btn("Back to search results","return-to-job-results",{variant:"quiet"}):"")
    : btn("Collapse","collapse-job",{variant:"quiet"});
  return '<section class="panel job-details" id="job-details" tabindex="-1" aria-busy="'+context.matching+'">'+sectionTitle("Role match",
    job.title, '<div class="button-group">'+dismiss+
    (review?jobProfileControl(context.source,"saved-job-profile"):
      (!job.sample?btn(duplicateInterestedRole(job)?"Saved to roles":"Save to roles","save-interested-role",{symbol:"plus"}):""))+
    btn(context.matching?"Analyzing…":"Run AI analysis",review?"analyze-saved-job":"analyze-job",{symbol:"spark"})+'</div>')+
    (review?'<p class="job-result-note">Reviewing a saved job. Check the original posting for current availability.</p>':"")+
    (review && review.error?'<p class="job-error" role="alert">'+e(review.error)+'</p>':"")+
    '<div class="job-metrics">'+
    '<div><span>'+e(report.method==="AI analysis"?"Match score":"Skill coverage")+'</span><strong>'+(best?.score===null || !best ? "—" : Math.round(best.score)+"%")+'</strong><small>'+e(jobProfile(context.source).name)+'</small></div>'+
    '<div><span>Matched skill areas</span><strong>'+(best?.matched_skills.length ?? 0)+'</strong><small>Supported by profile content</small></div>'+
    '<div><span>Gaps to address</span><strong>'+(best?.gaps.length ?? 0)+'</strong><small>See evidence gaps below</small></div>'+
    '<div><span>Eligible achievements</span><strong>'+jobProfile(context.source).achievements.length+'</strong><small>Complete XYZ, date, and experience</small></div></div>'+
    '<div class="job-details-grid"><div class="job-description"><div class="job-detail-meta">'+badge(job.company || "Job posting")+
    '<span>'+e(job.location || "")+'</span></div><h3>'+e(job.title)+'</h3>'+
    (publicJobLink(job.url)?'<a class="inline-link" href="'+e(publicJobLink(job.url))+'" target="_blank" rel="noopener noreferrer">Open original posting</a>':"")+
    '<p class="job-status">'+e(job.active_evidence || (review?"Saved job · availability not verified":"Pasted description · activity status not verified"))+'</p>'+
    '<div class="job-description-text">'+highlightJobText(job.description,best?.matched_skills ?? [])+'</div>'+
    (job.local_posting?'<div class="qualification-grid" aria-label="Posting qualifications"><section><h4>Basic / minimum qualifications</h4>'+
      postingQualificationBody(jobQualifications(job).basic,job.basic_qualifications_note)+'</section><section><h4>Preferred qualifications</h4>'+
      postingQualificationBody(jobQualifications(job).preferred,job.preferred_qualifications_note,preferredPostingSections(job))+'</section></div>':
      (job.requirements?.length?'<h4>Requirements</h4><ul>'+job.requirements.map(item=>'<li>'+highlightJobText(item,best?.matched_skills ?? [])+'</li>').join("")+'</ul>':""))+
    '</div><div class="job-match-list"><div class="job-ranking-head"><h3>Résumé strength</h3>'+
    '<p>'+e(report.method)+' · highest match first</p><small>'+
    (report.method==="AI analysis"?"Skills 45% · experience 35% · documented impact 20%":"Coverage of detected skill areas only")+
    '. Scores are estimates, not hiring probabilities.</small></div>'+
    matches.map(match=>{
      const candidate=jobProfile(match.id);
      return '<article class="resume-match"><div class="match-title"><h4>'+e(candidate.name)+'</h4><strong>'+
      (match.score===null?"—":Math.round(match.score)+"%")+'</strong></div>'+
      (match.score!==null?'<meter min="0" max="100" value="'+Math.round(match.score)+'" aria-label="'+e(candidate.name)+' match score">'+match.score+'%</meter>':"")+
      '<p>'+e(match.explanation)+'</p>'+
      (match.matched_skills.length?'<div class="match-tags">'+match.matched_skills.map(skill=>tag(skill,"wireless")).join("")+'</div>':"")+
      (match.strengths.length?'<details><summary>Strengths</summary><ul>'+match.strengths.map(text=>'<li>'+e(text)+'</li>').join("")+'</ul></details>':"")+
      (match.gaps.length?'<details><summary>Gaps to address</summary><ul>'+match.gaps.map(text=>'<li>'+e(text)+'</li>').join("")+'</ul></details>':"")+
      (candidate.incomplete?'<small class="match-warning">'+candidate.incomplete+' achievement(s) need XYZ details, a date, experience, or review before builder use.</small>':"")+
      (candidate.id!=="portfolio"?btn("Open résumé","open-resume",{id:candidate.id,variant:"quiet"}):"")+'</article>';
    }).join("")+'</div></div></section>';
}
function refreshSearchView() {
  if (view()==="roles") render();
}
async function runCareerSearch() {
  clearTimeout(jobSearchTimer);
  const query=jobSearch.query.trim();
  if (!query) {jobSearch.error="Enter a company or role.";refreshSearchView();return;}
  if (!jobSearch.engine) {openCareerConnection();return;}
  const version=++jobSearchVersion;
  ++jobMatchVersion;
  jobSearchController?.abort();
  jobSearchController=new AbortController();
  jobSearch.busy=true;jobSearch.error="";jobSearch.note="";jobSearch.jobs=[];jobSearch.selected=null;jobSearch.report=null;jobSearch.careerUrl="";
  refreshSearchView();
  try {
    const result=await careerApi("search",{query,candidate:jobProfile(jobSearch.source)},jobSearchController.signal);
    if (version!==jobSearchVersion) return;
    jobSearch.jobs=result.jobs ?? [];jobSearch.note=result.summary;jobSearch.careerUrl=publicJobLink(result.career_url);
  } catch(error) {
    if (version===jobSearchVersion && error.name!=="AbortError") jobSearch.error=error.message;
  } finally {if(version===jobSearchVersion){jobSearch.busy=false;refreshSearchView();}}
}
async function importJobPosting() {
  clearTimeout(jobSearchTimer);
  const input=jobSearch.posting.trim();
  if (!input){jobSearch.error="Paste a job URL or description.";refreshSearchView();return;}
  const isUrl=/^https?:\/\//i.test(input) && !/\s/.test(input);
  jobSearch.manualPostingUrl="";
  const version=++jobSearchVersion;
  ++jobMatchVersion;
  jobSearchController?.abort();
  jobSearchController=new AbortController();
  jobSearch.busy=true;jobSearch.error="";jobSearch.note="";jobSearch.jobs=[];jobSearch.selected=null;jobSearch.report=null;jobSearch.careerUrl="";
  refreshSearchView();
  try {
    if (isUrl) {
      const result=await careerApi("posting-details",{url:input},jobSearchController.signal);
      if(version!==jobSearchVersion)return;
      if (["open","partial"].includes(result.status) && result.job?.title && result.job?.company) {
        jobSearch.jobs=[{...result.job,local_posting:true}];
        jobSearch.note=result.message || "Review the details from the employer’s posting before saving.";
      } else if (jobSearch.engine==="ollama") {
        // The local reader only knows a few employer routes, so the local model reads other postings.
        const read=await careerApi("posting",{url:input},jobSearchController.signal);
        if(version!==jobSearchVersion)return;
        if (read.jobs?.length) {
          jobSearch.jobs=read.jobs;
          jobSearch.note=read.summary || "Read from the employer’s posting by the local model. Review it before saving.";
        } else {
          jobSearch.error=(read.summary || "The posting could not be read.")+" You can add it manually.";
          jobSearch.manualPostingUrl=publicJobLink(input);
        }
      } else {
        jobSearch.error=(result.message || "The posting could not be read locally.")+" You can add it manually.";
        jobSearch.manualPostingUrl=publicJobLink(input);
      }
    } else {
      const lines=input.split(/\n/).map(line=>line.trim()).filter(Boolean);
      jobSearch.jobs=[{title:lines[0].slice(0,180),company:"",location:"",url:"",description:input,requirements:[],
        active_evidence:"Pasted description · activity status not verified",source:"Pasted job posting"}];
    }
    if(jobSearch.jobs.length) selectJob(0);
  } catch(error) {
    if(version===jobSearchVersion && error.name!=="AbortError"){
      jobSearch.error=isUrl?"The posting could not be checked locally. Add it manually or try again later.":error.message;
      if(isUrl)jobSearch.manualPostingUrl=publicJobLink(input);
    }
  } finally {if(version===jobSearchVersion){jobSearch.busy=false;refreshSearchView();}}
}
function selectJob(index) {
  if (!jobSearch.jobs[index]) return;
  ++jobMatchVersion;
  jobSearch.selected=index;jobSearch.report=localJobReport(jobSearch.jobs[index]);jobSearch.matching=false;
  refreshSearchView();
  if (rolesPane==="find") document.querySelector("#job-details")?.scrollIntoView({behavior:"smooth",block:"start"});
  if(jobSearch.engine && !jobSearch.jobs[index].sample && !jobSearch.jobs[index].local_posting) analyzeJob();
}
async function analyzeJob() {
  if(!jobSearch.engine){openCareerConnection();return;}
  const job=jobSearch.jobs[jobSearch.selected];
  if(!job || jobSearch.matching)return;
  const version=++jobMatchVersion;
  jobSearch.matching=true;jobSearch.error="";refreshSearchView();
  try {
    const candidates=jobCandidates();
    const matches=[];
    for(let start=0;start<candidates.length;start+=20){
      const report=await careerApi("match",{job,candidates:candidates.slice(start,start+20)});
      if(version!==jobMatchVersion)return;
      matches.push(...report.matches);
    }
    jobSearch.report={method:"AI analysis",matches:matches.sort((a,b)=>b.score-a.score)};
  } catch(error){if(version===jobMatchVersion)jobSearch.error=error.message;}
  finally{if(version===jobMatchVersion){jobSearch.matching=false;refreshSearchView();}}
}
async function analyzeSavedJob() {
  if(!jobSearch.engine){openCareerConnection();return;}
  const review=savedJobReview;
  const job=interestedRoles().find(item=>item.id===review?.id);
  if (!job || review.matching) return;
  review.matching=true;review.error="";refreshSearchView();
  try {
    const candidates=jobCandidates();
    const matches=[];
    for(let start=0;start<candidates.length;start+=20){
      const report=await careerApi("match",{job,candidates:candidates.slice(start,start+20)});
      if (savedJobReview!==review) return;
      matches.push(...report.matches);
    }
    review.report={method:"AI analysis",matches:matches.sort((a,b)=>b.score-a.score)};
  } catch(error){if(savedJobReview===review) review.error=error.message;}
  finally{if(savedJobReview===review){review.matching=false;refreshSearchView();}}
}
function showJobSample() {
  clearTimeout(jobSearchTimer);
  ++jobSearchVersion;
  ++jobMatchVersion;
  jobSearchController?.abort();
  jobSearch.busy=false;
  jobSearch.matching=false;
  jobSearch.error="";
  jobSearch.careerUrl="";
  jobSearch.note="Sample analysis using an illustrative job description and your current portfolio. Scores are calculated from local skill coverage.";
  jobSearch.jobs=[{
    title:"Wireless Quality Engineering Lead",
    company:"Example employer",
    location:"Sample location",
    url:"",
    description:"Lead enterprise wireless firmware validation and Python test automation. Partner with customers on escalations and root-cause analysis. Build CI/CD regression coverage and drive quality engineering with silicon partners. Kubernetes experience is required.",
    requirements:["Enterprise Wi-Fi and firmware validation","Python and test automation","Customer escalations and root-cause analysis","CI/CD regression testing","Silicon partner collaboration","Kubernetes experience"],
    source:"Sample job",
    active_evidence:"Illustrative sample for reviewing the analysis layout",
    sample:true
  }];
  selectJob(0);
}
function clearJobSample() {
  ++jobMatchVersion;
  jobSearch.jobs=[];jobSearch.selected=null;jobSearch.report=null;jobSearch.note="";
  jobSearch.matching=false;jobSearch.error="";
  refreshSearchView();
}
async function openCareerConnection() {
  const local=jobSearch.engine==="ollama";
  let modelOptions='<option value="">Loading…</option>';
  try {
    const res=await fetch("/api/models?provider=openai");
    if(res.ok) {
      const data=await res.json();
      modelOptions=data.models.map(m=>'<option value="'+e(m)+'"'+(m===jobSearch.model?' selected':'')+'>'+e(m)+'</option>').join("");
    }
  } catch(_) {
    modelOptions=['gpt-6-astra','gpt-6','gpt-6-mini','gpt-5','gpt-5-mini','gpt-4.1','gpt-4.1-mini','gpt-4o','gpt-4o-mini','o1-preview','o1-mini','o3-mini'].map(m=>'<option value="'+m+'"'+(m===jobSearch.model?' selected':'')+'>'+m+'</option>').join("");
  }
  modal("AI connection",'<form class="dialog-body form-grid" id="career-connection-form">'+
    '<p>Job search, résumé matching, and achievement suggestions are answered by the local Ollama model on this Mac, or by an OpenAI key. Searches send the selected profile’s professional content; achievement suggestions send only the original bullet. Contact fields are excluded from search profiles.</p>'+
    (local?'<p class="muted">The local model '+e(jobSearch.ollamaModel||"")+' is answering now, so your profile and postings stay on this computer.</p>':
      '<p class="muted">Start Ollama with <code>ollama serve</code> to answer locally, free and private.</p>')+
    '<p class="muted">An OpenAI key is held only in the local server’s memory for this session. API usage is billed separately from ChatGPT.</p>'+
    '<label class="field"><span>OpenAI API key</span><input type="password" name="apiKey" required autocomplete="off" placeholder="Enter your API key"></label>'+
    '<label class="field"><span>Model</span><select name="model" required>'+modelOptions+'</select></label>'+
    '<p id="career-connect-error" class="job-error" hidden></p>'+
    '<div class="dialog-actions">'+(jobSearch.connected?btn("Disconnect","disconnect-career-ai",{variant:"quiet"}):"")+
    '<button class="button primary" type="submit">Connect AI</button></div></form>');
}
document.addEventListener("submit",async event=>{
  if(event.target.id==="company-search-form"){event.preventDefault();runCareerSearch();}
  if(event.target.id==="posting-search-form"){event.preventDefault();importJobPosting();}
  if(event.target.id==="career-connection-form"){
    event.preventDefault();
    const form=event.target;
    const button=form.querySelector('[type="submit"]');button.disabled=true;
    try {
      const result=await careerApi("connect",{key:form.elements.apiKey.value,model:form.elements.model.value});
      form.elements.apiKey.value="";
      jobSearch.connected=result.connected;jobSearch.model=result.model;
      jobSearch.engine=result.connected?"openai":"ollama";
      dialog.close();refreshSearchView();notify("AI configured for this local session");
    } catch(error){
      const warning=document.querySelector("#career-connect-error");
      warning.textContent=error.message;warning.hidden=false;
    } finally{button.disabled=false;}
  }
});
document.addEventListener("input",event=>{
  if(event.target.id==="interested-role-query"){
    interestedRoleFilter.query=event.target.value;
    refreshRoleResults();
  }
  if(event.target.id==="job-query"){
    jobSearch.query=event.target.value;
    clearTimeout(jobSearchTimer);
    // Invalidate older results immediately, before the next debounced search.
    ++jobSearchVersion;jobSearchController?.abort();jobSearch.busy=false;
    if(jobSearch.engine && jobSearch.query.trim().length>=2){
      jobSearchTimer=setTimeout(runCareerSearch,1200);
    }
  }
  if(event.target.id==="job-posting"){
    jobSearch.posting=event.target.value;
    jobSearch.manualPostingUrl="";
    if(jobSearch.busy){
      ++jobSearchVersion;jobSearchController?.abort();jobSearch.busy=false;
      const submit=document.querySelector('#posting-search-form [type="submit"]');
      if(submit)submit.disabled=false;
    }
  }
});
document.addEventListener("change",async event=>{
  if(event.target.id==="interested-role-status"){
    interestedRoleFilter.status=event.target.value;
    refreshRoleResults();
  }
  if(event.target.dataset.roleStatus){
    const item=interestedRoles().find(item=>item.id===event.target.dataset.roleStatus);
    if(item && interestedRoleStatuses.includes(event.target.value)){
      event.target.disabled=true;
      const menu=event.target.closest?.('.role-status-control');
      const choices=menu?[...menu.querySelectorAll('input')]:[];
      choices.forEach(input=>input.disabled=true);
      if(menu)menu.open=false;
      const next={...item,status:event.target.value,updated_at:new Date().toISOString()};
      try {
        await commitWorkspace({...state,interestedRoles:interestedRoles().map(saved=>saved.id===item.id?next:saved)},"Role status updated");
        if(next.status==='Archived') {
          archivedRolesOpen=false;
          if(savedJobReview?.id===item.id)savedJobReview=null;
        }
        refreshSearchView();
        if(next.status==='Archived')document.querySelector('#archived-roles > summary')?.focus({preventScroll:true});
        else [...document.querySelectorAll('.role-status-control')].find(node=>node.dataset.roleStatusMenu===item.id)?.querySelector('summary')?.focus({preventScroll:true});
      } catch(error){
        if(event.target.type==='radio')choices.forEach(input=>input.checked=input.value===item.status);
        else event.target.value=item.status;
        menu?.querySelector('summary')?.focus({preventScroll:true});
        notify(error.message);
      }
      finally{event.target.disabled=false;choices.forEach(input=>input.disabled=false);}
    }
  }
  if(event.target.id==="saved-job-profile" && savedJobReview){
    const job=interestedRoles().find(item=>item.id===savedJobReview.id);
    if (!job) return;
    savedJobReview={id:job.id,source:event.target.value,report:localJobReport(job),matching:false,error:""};
    refreshSearchView();
    document.querySelector("#saved-job-profile")?.focus();
  }
  if(event.target.id==="job-profile"){
    ++jobMatchVersion;
    jobSearch.matching=false;
    jobSearch.source=event.target.value;
    if(jobSearch.selected!==null && jobSearch.jobs[jobSearch.selected]){
      jobSearch.report=localJobReport(jobSearch.jobs[jobSearch.selected]);
    }
    refreshSearchView();
  }
});
document.addEventListener("click",event=>{
  const activeStatus=event.target.closest('.role-status-control');
  document.querySelectorAll('.role-status-control[open]').forEach(menu=>{if(menu!==activeStatus)menu.open=false;});
  const target=event.target.closest("[data-action]");
  if(!target)return;
  if(target.dataset.action==="show-saved-jobs")switchRolesPane("saved");
  if(target.dataset.action==="show-find-jobs")switchRolesPane("find");
  if(target.dataset.action==="paste-job-link")switchRolesPane("find",{posting:true});
  if(target.dataset.action==="close-saved-job-review")closeSavedJobReview();
  if(target.dataset.action==="return-to-job-results")switchRolesPane("find");
  if(target.dataset.action==="analyze-saved-job")analyzeSavedJob();
  if(target.dataset.action==="add-interested-role")editInterestedRole();
  if(target.dataset.action==="add-job-with-posting-url" && jobSearch.manualPostingUrl)editInterestedRole("",{url:jobSearch.manualPostingUrl});
  if(target.dataset.action==="refresh-saved-posting")refreshSavedPosting(target.dataset.id);
  if(target.dataset.action==="apply-posting-refresh")applySavedPostingRefresh();
  if(target.dataset.action==="edit-interested-role")editInterestedRole(target.dataset.id);
  if(target.dataset.action==="review-interested-role")reviewInterestedRole(target.dataset.id);
  if(target.dataset.action==="customized-resume")openCustomizedResume(target.dataset.id);
  if(target.dataset.action==="save-interested-role")saveSelectedRole();
  if(target.dataset.action==="show-job-sample")showJobSample();
  if(target.dataset.action==="clear-job-sample")clearJobSample();
  if(target.dataset.action==="connect-career-ai")openCareerConnection();
  if(target.dataset.action==="select-job")selectJob(Number(target.dataset.id));
  if(target.dataset.action==="collapse-job"){
    ++jobMatchVersion;jobSearch.selected=null;jobSearch.report=null;jobSearch.matching=false;refreshSearchView();
  }
  if(target.dataset.action==="analyze-job")analyzeJob();
  if(target.dataset.action==="disconnect-career-ai"){
    careerApi("disconnect",{}).then(()=>{jobSearch.connected=false;dialog.close();refreshCareerConnection();})
      .catch(error=>notify(error.message));
  }
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const menu=event.target.closest('.role-status-control');
  if(menu?.open){event.preventDefault();menu.open=false;menu.querySelector('summary')?.focus();}
});
document.addEventListener('toggle',event=>{
  const menu=event.target;
  if(menu.id==='archived-roles') {
    if(menu.isConnected)archivedRolesOpen=menu.open;
    return;
  }
  if(!menu.matches?.('.role-status-control') || !menu.open)return;
  const options=menu.querySelector('.role-status-options');
  const rect=menu.getBoundingClientRect();
  menu.classList.toggle('opens-up',window.innerHeight-rect.bottom<options.offsetHeight+14 && rect.top>options.offsetHeight+14);
},true);

;
"use strict";

// Vendored parsers run locally. No résumé content is sent to an external service.
const resumeParserUrls = new Map();
let resumePdfModule;
let resumeDocxModule;
function resumeParserUrl(name) {
  if(resumeParserUrls.has(name))return resumeParserUrls.get(name);
  const embedded=window.careerParserSources?.[name];
  const url=embedded?URL.createObjectURL(new Blob([Uint8Array.from(atob(embedded),char=>char.charCodeAt(0))],{type:"text/javascript"})):
    new URL("vendor/"+name,location.href).href;
  resumeParserUrls.set(name,url);return url;
}
function readableResumeText(text) {
  if(typeof text!=="string" || text.length>200000 || !/\p{L}/u.test(text) || text.includes("\0"))
    throw Error("The file did not provide enough complete, readable résumé text. Upload a text-based file or paste the full text for review.");
  return text.trim();
}
function checkResumeZip(bytes) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let end=-1;
  for(let position=bytes.length-22;position>=Math.max(0,bytes.length-65557);position--){
    if(view.getUint32(position,true)===0x06054b50){end=position;break;}
  }
  if(end<0)throw Error("This DOCX archive could not be read. Save a fresh copy and try again.");
  const count=view.getUint16(end+10,true);let position=view.getUint32(end+16,true),size=0;
  if(!count || count>500)throw Error("This DOCX is too complex to review. Save a simpler copy.");
  for(let index=0;index<count;index++){
    if(position+46>bytes.length || view.getUint32(position,true)!==0x02014b50)throw Error("This DOCX archive is damaged.");
    size+=view.getUint32(position+24,true);
    if(size>20*1024*1024)throw Error("This DOCX expands beyond the review limit. Save a simpler copy.");
    position+=46+view.getUint16(position+28,true)+view.getUint16(position+30,true)+view.getUint16(position+32,true);
  }
}
async function readResumeAttachment(attachment) {
  const bytes=Uint8Array.from(atob(attachment.data.split(',')[1]),char=>char.charCodeAt(0));
  if(attachment.type==="text/plain"){
    const text=readableResumeText(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    const columns=text.split('\n').filter(line=>/\S.{4,} {4,}\S.{10,}/.test(line)).length>=3;
    return {text,method:"Automatic plain-text scan",warnings:[],analysis:{textLayer:"yes",simple:columns?"no":"yes",contact:resumeHasContact(text)?"yes":"no",textConfirmed:true,
      evidence:{textLayer:"The complete file decoded as readable UTF-8 text.",simple:columns?"Repeated aligned blocks suggest a column layout.":"Plain text contains no embedded fonts, tables, headers, or text boxes.",contact:"Contact details are assessed directly in the plain-text document.",textConfirmed:"The entire file was decoded; there are no embedded image regions."}}};
  }
  if(attachment.type==="application/pdf"){
    resumePdfModule ??= import(resumeParserUrl("pdf.mjs")).catch(error=>{resumePdfModule=null;throw error;});
    const pdf=await resumePdfModule;
    pdf.GlobalWorkerOptions.workerSrc=resumeParserUrl("pdf.worker.mjs");
    const loading=pdf.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,useWasm:false});
    let document;const deadline=setTimeout(()=>loading.destroy(),20000);
    try{
      document=await loading.promise;
      if(document.numPages>20)throw Error("This document exceeds 20 pages. Upload only the résumé pages.");
      const pages=[],warnings=[],pageInfo=[];
      for(let number=1;number<=document.numPages;number++){
        const page=await document.getPage(number),viewport=page.getViewport({scale:1});
        const content=await page.getTextContent();
        let text="",lastY=null;const segments=[];
        for(const item of content.items){
          if(typeof item.str!=="string")continue;
          const y=item.transform?.[5];
          if(lastY!==null && y!==undefined && Math.abs(y-lastY)>3 && !text.endsWith("\n"))text+="\n";
          text+=item.str+(item.hasEOL?"\n":" ");lastY=y ?? lastY;
          if(item.str.trim())segments.push({str:item.str,x:item.transform?.[4] || 0,y:y || 0,width:item.width || 0,
            fontSize:Math.hypot(item.transform?.[2] || 0,item.transform?.[3] || 0) || item.height || 0});
        }
        const info={number,text,segments,width:viewport.width,height:viewport.height,rotation:page.rotate || 0,table:false,largeImage:false,inspectionFailed:false};
        try{
          const tree=await page.getStructTree();info.table=pdfTreeHasTable(tree);
          info.largeImage=pdfHasLargeImage(await page.getOperatorList(),pdf.OPS,viewport.width*viewport.height);
        }catch{info.inspectionFailed=true;}
        pageInfo.push(info);
        pages.push(text);
      }
      const analysis=inspectPdfPages(pageInfo);warnings.push(...analysis.warnings);
      return {text:readableResumeText(pages.join("\n\n")),method:"Automatic PDF text, font, and position scan",warnings,analysis};
    } finally {clearTimeout(deadline);await loading.destroy();}
  }
  if(attachment.type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"){
    checkResumeZip(bytes);
    resumeDocxModule ??= new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src=resumeParserUrl("mammoth.browser.min.js");
      script.onload=()=>resolve(window.mammoth);script.onerror=()=>{resumeDocxModule=null;reject(Error("The DOCX reader could not load. Paste the full résumé text instead."));};
      document.head.append(script);
    });
    const reader=await resumeDocxModule;
    const result=await reader.extractRawText({arrayBuffer:bytes.buffer});
    let inspected;
    try{inspected=await inspectDocx(bytes,result.value);}
    catch(error){inspected={text:result.value,analysis:{textLayer:"yes",simple:"",contact:"",textConfirmed:false,
      evidence:{simple:error.message,contact:"Header/footer structure could not be inspected.",textConfirmed:"Only raw text extraction succeeded; document structure is unresolved."},warnings:[error.message]}};}
    return {text:readableResumeText(inspected.text),method:"Automatic DOCX text and structure scan",analysis:inspected.analysis,
      warnings:[...(inspected.analysis.warnings || []),...(result.messages || []).map(message=>message.message)]};
  }
  throw Error("Upload a PDF, DOCX, or TXT résumé.");
}

;
"use strict";

// Document metadata and geometry supply evidence; ambiguous cases stay unresolved.
function resumeMedian(values) {
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  return sorted.length?sorted[Math.floor(sorted.length/2)]:null;
}
function resumeHasContact(text) {
  return typeof atsContactPresent==="function"?atsContactPresent(text):/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text);
}
function resumeSectionAbove(lines,y) {
  const candidates=lines.filter(line=>line.y>y+2).sort((a,b)=>a.y-b.y);
  for(const line of candidates){
    const text=line.items.slice().sort((a,b)=>a.x-b.x).map(item=>item.str).join(' ').replace(/\s+/g,' ').trim();
    if(text.length>110)continue;
    if(typeof atsSectionLabels==='function'?atsSectionLabels(text).length:
      /^(?:professional summary|(?:professional |work )?experience|education|(?:technical |core )?(?:skills|competencies)(?: and technical domain expertise)?|projects)$/i.test(text))return text;
  }
  return '';
}
function inspectPdfPages(pages) {
  const evidence={},warnings=[];
  const segments=pages.flatMap(page=>page.segments);
  const fonts=segments.filter(item=>item.str.trim().length>=5).map(item=>item.fontSize).filter(size=>size>0);
  const median=resumeMedian(fonts);
  const gaps=[];
  let taggedTable=false,rotated=false,largeImage=false,missingText=false;
  for(const page of pages){
    taggedTable ||= page.table;
    rotated ||= Boolean(page.rotation);
    largeImage ||= page.largeImage;
    missingText ||= !page.text.trim() || page.inspectionFailed;
    const lines=[];
    for(const segment of [...page.segments].sort((a,b)=>b.y-a.y || a.x-b.x)){
      let line=lines.find(row=>Math.abs(row.y-segment.y)<Math.max(2,segment.fontSize*.3));
      if(!line){line={y:segment.y,items:[]};lines.push(line);}line.items.push(segment);
    }
    for(const line of lines){
      const items=line.items.sort((a,b)=>a.x-b.x);
      for(let index=0;index<items.length-1;index++){
        const left=items.slice(0,index+1),right=items.slice(index+1);
        const end=Math.max(...left.map(item=>item.x+item.width));
        if(right[0].x-end>=30 && left.map(item=>item.str).join('').length>=5 && right.map(item=>item.str).join('').length>=18)
          gaps.push({x:right[0].x,page:page.number,y:line.y,section:resumeSectionAbove(lines,line.y),
            left:left.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim().slice(0,100),
            right:right.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim().slice(0,180)});
      }
    }
  }
  const aligned=gaps.find(gap=>gaps.filter(other=>other.page===gap.page && Math.abs(other.x-gap.x)<16 && Math.abs(other.y-gap.y)>3).length>=2);
  let simple="",layoutIssue=null;
  if(taggedTable || aligned){simple="no";evidence.simple=taggedTable?"A table is explicitly tagged in the PDF structure.":"Repeated aligned text blocks indicate a table or multiple columns; parsing risk detected.";}
  else if(median!==null && median<8){simple="no";evidence.simple="Typical text size is approximately "+median.toFixed(1)+" pt, which may be difficult to read.";}
  else if(!rotated && median!==null && median>=9){simple="yes";evidence.simple="Page text positions show no repeated column/table pattern; typical text size is about "+median.toFixed(1)+" pt. This is a geometry-based estimate.";}
  else evidence.simple=rotated?"Rotated page text makes reading order uncertain.":"Font size or reading order could not be assessed confidently from the PDF metadata.";
  if(simple==='no'){
    if(taggedTable || aligned){
      const page=taggedTable?pages.find(page=>page.table)?.number:aligned.page;
      const rows=aligned && aligned.page===page?gaps.filter(gap=>gap.page===page && Math.abs(gap.x-aligned.x)<16).sort((a,b)=>b.y-a.y):[];
      const examples=[...new Map(rows.map(row=>[row.y.toFixed(1),{left:row.left,right:row.right}])).values()].slice(0,2);
      layoutIssue={kind:taggedTable?'table':'possible-columns',page,section:rows.find(row=>row.section)?.section || '',examples};
    }else layoutIssue={kind:'small-text',fontSize:Number(median.toFixed(1)),page:null,section:'',examples:[]};
  }
  const contactPages=pages.filter(page=>resumeHasContact(page.text));
  let contact=resumeHasContact(pages.map(page=>page.text).join('\n'))?"yes":"no";
  if(contactPages.length>1 && contactPages.every(page=>page.segments.filter(item=>resumeHasContact(item.str)).every(item=>item.y<page.height*.08 || item.y>page.height*.92))){
    contact="";evidence.contact="Contact text repeats near page margins; it may be in a running header or footer.";
  }else evidence.contact=contact==="yes"?"Contact information is present as extractable page text, without a detected repeated header/footer pattern. PDFs do not expose Word-style header semantics.":"No readable email address or phone number was detected.";
  const complete=!largeImage && !missingText;
  evidence.textLayer="Text was extracted from "+pages.filter(page=>page.text.trim()).length+" of "+pages.length+" pages.";
  evidence.textConfirmed=complete?"No image-only pages or large image regions were detected.":"An image-heavy, empty, or uninspected page needs a text-completeness check.";
  if(largeImage)warnings.push("A large image region may contain résumé details that text extraction missed.");
  if(missingText)warnings.push("At least one page has no readable text or could not be fully inspected.");
  return {simple,contact,textLayer:"yes",textConfirmed:complete,evidence,warnings,layoutIssue};
}
function pdfHasLargeImage(operatorList,OPS,pageArea) {
  let matrix=[1,0,0,1,0,0];const stack=[];
  const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
  for(let index=0;index<operatorList.fnArray.length;index++){
    const op=operatorList.fnArray[index],args=operatorList.argsArray[index];
    if(op===OPS.save)stack.push([...matrix]);
    else if(op===OPS.restore)matrix=stack.pop() || [1,0,0,1,0,0];
    else if(op===OPS.transform && args?.length===6)matrix=multiply(matrix,args);
    else if([OPS.paintImageXObject,OPS.paintInlineImageXObject,OPS.paintImageXObjectRepeat].includes(op)){
      if(Math.abs(matrix[0]*matrix[3]-matrix[1]*matrix[2])>pageArea*.2)return true;
    }
  }
  return false;
}
function pdfTreeHasTable(node) {
  return Boolean(node && (/^(Table|TR|TD|TH)$/.test(node.role || "") || node.children?.some(pdfTreeHasTable)));
}
async function resumeZipText(bytes,name) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
  for(let position=bytes.length-22;position>=Math.max(0,bytes.length-65557);position--){if(view.getUint32(position,true)===0x06054b50){end=position;break;}}
  if(end<0)throw Error("The DOCX archive could not be inspected.");
  let position=view.getUint32(end+16,true);const count=view.getUint16(end+10,true);
  for(let index=0;index<count;index++){
    if(position+46>bytes.length || view.getUint32(position,true)!==0x02014b50)throw Error("The DOCX archive is damaged.");
    const length=view.getUint16(position+28,true),filename=new TextDecoder().decode(bytes.slice(position+46,position+46+length));
    if(filename===name){
      const method=view.getUint16(position+10,true),size=view.getUint32(position+20,true),expanded=view.getUint32(position+24,true),offset=view.getUint32(position+42,true);
      if(expanded>8000000 || offset+30>bytes.length)throw Error("The DOCX part exceeds the inspection limit.");
      const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
      if(start+size>bytes.length)throw Error("The DOCX archive is damaged.");
      const data=bytes.slice(start,start+size);let unpacked;
      if(method===0)unpacked=data;
      else if(method===8)unpacked=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      else throw Error("This DOCX compression method cannot be inspected.");
      if(unpacked.length!==expanded)throw Error("The DOCX part has an inconsistent size.");
      return new TextDecoder("utf-8",{fatal:true}).decode(unpacked);
    }
    position+=46+length+view.getUint16(position+30,true)+view.getUint16(position+32,true);
  }
  return null;
}
function resumeXml(xml) {
  if(!xml)return null;
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error("Unsupported XML declarations in the DOCX.");
  const parsed=new DOMParser().parseFromString(xml,"application/xml");
  if(parsed.getElementsByTagName("parsererror").length)throw Error("A DOCX XML part is malformed.");
  return parsed;
}
const wordNS="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const wordNodes=(node,name)=>node?Array.from(node.getElementsByTagNameNS(wordNS,name)):[];
const wordValue=node=>node?.getAttributeNS(wordNS,"val") || "";
function wordText(node) {
  return wordNodes(node,"p").map(paragraph=>wordNodes(paragraph,"t").map(t=>t.textContent).join('')).join('\n');
}
async function inspectDocx(bytes,text) {
  const body=resumeXml(await resumeZipText(bytes,"word/document.xml"));
  if(!body)throw Error("The DOCX document body is missing.");
  const styles=resumeXml(await resumeZipText(bytes,"word/styles.xml"));
  const styleMap=new Map(wordNodes(styles,"style").map(style=>[style.getAttributeNS(wordNS,"styleId"),style]));
  const resolveSize=(id,seen=new Set())=>{
    if(!id || seen.has(id))return null;seen.add(id);const style=styleMap.get(id);
    const size=Number(wordValue(wordNodes(style,"sz")[0]));
    return size?size/2:resolveSize(wordValue(wordNodes(style,"basedOn")[0]),seen);
  };
  const defaults=wordNodes(styles,"docDefaults")[0];
  const defaultSize=Number(wordValue(wordNodes(defaults,"sz")[0]))/2 || null;
  const sizes=[];
  for(const paragraph of wordNodes(body,"p")){
    const paragraphSize=resolveSize(wordValue(wordNodes(paragraph,"pStyle")[0])) || defaultSize;
    for(const run of wordNodes(paragraph,"r"))if(wordNodes(run,"t").some(t=>t.textContent.trim().length>=5)){
      const direct=Number(wordValue(wordNodes(run,"sz")[0]))/2;
      sizes.push(direct || resolveSize(wordValue(wordNodes(run,"rStyle")[0])) || paragraphSize);
    }
  }
  const hasTable=wordNodes(body,"tbl").length>0,hasBox=wordNodes(body,"txbxContent").length>0;
  const hasColumns=wordNodes(body,"cols").some(node=>Number(node.getAttributeNS(wordNS,"num") || 1)>1);
  const known=sizes.filter(value=>value!==null),median=resumeMedian(known),fontCoverage=sizes.length?known.length/sizes.length:0;
  let simple=hasTable || hasBox || hasColumns?"no":fontCoverage>=.8 && median>=9?"yes":fontCoverage>=.8 && median<8?"no":"";
  const evidence={simple:hasTable?"A table exists in the DOCX body.":hasBox?"Text boxes exist in the DOCX body.":hasColumns?"The DOCX defines multiple text columns.":median!==null?"Typical text size is approximately "+median.toFixed(1)+" pt; no table, column, or text-box structure was detected.":"The DOCX does not provide enough font-size metadata to assess typography confidently."};
  let layoutIssue=null;
  if(simple==='no'){
    const table=wordNodes(body,'tbl')[0];let section='';
    for(let node=table?.previousElementSibling;node;node=node.previousElementSibling){
      const value=wordNodes(node,'t').map(t=>t.textContent).join(' ').trim();
      if(value && value.length<=110 && (typeof atsSectionLabels!=='function' || atsSectionLabels(value).length)){section=value;break;}
    }
    const examples=table?wordNodes(table,'tr').slice(0,2).map(row=>{
      const cells=wordNodes(row,'tc');return {left:wordText(cells[0]).replace(/\s+/g,' ').slice(0,100),right:wordText(cells[1]).replace(/\s+/g,' ').slice(0,180)};
    }).filter(row=>row.left && row.right):[];
    layoutIssue={kind:hasTable?'table':hasBox?'text-box':hasColumns?'columns':'small-text',page:null,section,examples,fontSize:median};
  }
  const bodyText=wordText(body),extra=[];
  // Relationship targets enumerate real headers/footers rather than guessed filenames.
  const relationships=resumeXml(await resumeZipText(bytes,"word/_rels/document.xml.rels"));
  if(relationships)for(const relation of Array.from(relationships.documentElement.children)){
    if(/\/(header|footer)$/.test(relation.getAttribute("Type") || "") && relation.getAttribute("TargetMode")!=="External"){
      const target=relation.getAttribute("Target") || "";
      if(!target.includes("..") && !target.startsWith("/")){
        const xml=resumeXml(await resumeZipText(bytes,"word/"+target));if(xml)extra.push(wordText(xml));
      }
    }
  }
  const contact=resumeHasContact(bodyText)?"yes":"no";
  evidence.contact=contact==="yes"?"Email or phone was found inside word/document.xml, the document body.":extra.some(resumeHasContact)?"Contact details were found only in a header/footer, outside the document body.":"No readable contact details were found in the document body.";
  const largeImage=Array.from(body.getElementsByTagNameNS("http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing","extent"))
    .some(node=>Number(node.getAttribute("cx"))*Number(node.getAttribute("cy"))>1.4e13);
  const textConfirmed=!hasBox && !largeImage;
  evidence.textLayer="Readable text nodes were extracted from the DOCX document.";
  evidence.textConfirmed=textConfirmed?"No text-box or large-image content was detected outside the normal text flow.":"A text box or large embedded image may need an extraction-completeness check.";
  const sectionStyle=wordNodes(body,"pStyle").some(node=>/^heading[1-6]$/i.test(wordValue(node)));
  return {text:[text,...extra].filter(Boolean).join('\n'),analysis:{simple,contact,textLayer:"yes",textConfirmed,sections:sectionStyle?"yes":"",evidence,layoutIssue,
    warnings:textConfirmed?[]:["An image or text box may contain content outside the normal text flow."]}};
}

;
// Turns the text of an existing résumé into starter portfolio entries.
// Runs entirely in the browser; nothing is sent anywhere. Results are a best-effort
// starting point that the user reviews before the portfolio is created.
const resumeImportHeadings = {
  summary: /^(professional |career |executive )?(summary|profile|objective|about( me)?)$/i,
  experience: /^(professional |work |relevant |career )?(experience|employment( history)?|work history|career history)$/i,
  education: /^(education|education (and|&) (training|certifications?)|academic background)$/i,
  skills: /^((core|technical|key|professional) )?(skills|competencies|expertise|technologies)( (and|&) (tools|expertise|technologies))?$/i,
  other: /^(certifications?|licenses?( (and|&) certifications?)?|projects|awards|honors|publications|patents|volunteer(ing)?( experience)?|languages|interests|recognition|activities|references)$/i
};
const resumeImportMonth = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const resumeImportDatePart = "(?:" + resumeImportMonth + "\\s+\\d{4}|\\d{1,2}/\\d{4}|\\d{4})";
const resumeImportDateRange = new RegExp("(" + resumeImportDatePart + ")\\s*(?:–|—|-|to)\\s*(" + resumeImportDatePart + "|present|current|now)", "i");
const resumeImportBullet = /^\s*(?:[•●▪◦‣∙·*–—-]|\d+[.)])\s+/;
const resumeImportEmail = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const resumeImportPhone = /(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const resumeImportUrl = /\b(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com)\/[^\s|,·]+/i;
const resumeImportLocation = /^(?:[A-Z][A-Za-z.'-]*\s?){1,3},\s*[A-Z]{2}$|^(?:[Rr]emote|REMOTE)(?:\s*\(.*\))?$/;

function resumeImportHeading(line) {
  const clean = line.replace(/[:\s]+$/, "").trim();
  if (!clean || clean.length > 45) return "";
  for (const [key, pattern] of Object.entries(resumeImportHeadings)) if (pattern.test(clean)) return key;
  return "";
}
function resumeImportId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function resumeImportTitle(text) {
  const words = text.replace(/[.;:,]+$/, "").split(/\s+/);
  return words.slice(0, 8).join(" ") + (words.length > 8 ? "…" : "");
}
function resumeImportMetric(text) {
  const match = text.match(/\$\d[\d,.]*\s?(?:k|m|b|million|billion)?|\d[\d,.]*\s?(?:%|x\b|\+)|\d[\d,.]*\s(?:million|billion)/i);
  return match ? match[0].trim() : "";
}
function resumeImportRole(lines) {
  const joined = lines.join(" | ");
  const range = joined.match(resumeImportDateRange);
  const rest = range ? joined.replace(range[0], " | ") : joined;
  const parts = rest.split(/\s+[|•·–—]\s+|\s*\|\s*|\t|\s{2,}|,\s+(?=[A-Z][a-z]+,\s*[A-Z]{2}\b)/)
    .map(part => part.replace(/^[,\s(]+|[,\s)]+$/g, "").trim()).filter(Boolean);
  const location = parts.find(part => resumeImportLocation.test(part)) || "";
  let named = parts.filter(part => part !== location);
  if (named.length === 1) {                        // "Title, Company" or "Title at Company"
    const split = named[0].match(/^(.+?)(?:,\s+|\s+at\s+|\s+@\s+)(.+)$/);
    if (split) named = [split[1].trim(), split[2].trim()];
  }
  const cap = value => value.charAt(0).toUpperCase() + value.slice(1);
  return {
    id: resumeImportId(),
    title: named[0] || "Role",
    company: named[1] || "",
    dates: range ? cap(range[1]) + " – " + cap(range[2].toLowerCase() === "present" ? "Present" : range[2]) : "",
    location,
    ...(range && /present|current|now/i.test(range[2]) ? {current: true} : {})
  };
}

function parseResumeText(text) {
  const lines = String(text || "").replace(/\r/g, "").split("\n").map(line => line.replace(/\s+/g, " ").trim()).filter(Boolean);
  const result = {profile: {name: "", contact: "", summary: "", education: ""}, roles: [], achievements: [], skills: []};
  const sections = {header: [], summary: [], experience: [], education: [], skills: [], other: []};
  let current = "header";
  for (const line of lines) {
    const heading = resumeImportHeading(line);
    if (heading) { current = heading; continue; }
    sections[current].push(line);
  }

  // Header: name, contact details and an optional headline.
  const header = sections.header.slice(0, 8);
  const nameLine = header.find(line => !/[@\d/]|https?:/i.test(line) && line.split(/\s+/).length <= 5 && line.length <= 40);
  result.profile.name = nameLine || "";
  const contact = [];
  let headline = "";
  for (const line of header) {
    if (line === nameLine) continue;
    const pieces = line.split(/\s*[|•·]\s*|\s{2,}/).map(piece => piece.trim()).filter(Boolean);
    const found = pieces.filter(piece => resumeImportEmail.test(piece) || resumeImportPhone.test(piece) || resumeImportUrl.test(piece) || resumeImportLocation.test(piece));
    if (found.length) contact.push(...found);
    else if (!headline && line.length > 3) headline = line;
  }
  result.profile.contact = [...new Set(contact)].join(" · ");

  result.profile.summary = sections.summary.map(line => line.replace(resumeImportBullet, "")).join(" ").trim() || headline;
  result.profile.education = sections.education.map(line => line.replace(resumeImportBullet, "")).join("\n").trim();

  // Skills: "Category: a, b, c" lines keep their category; other lines are split on separators.
  const seenSkills = new Set();
  for (const raw of sections.skills) {
    const line = raw.replace(resumeImportBullet, "");
    const labelled = line.match(/^([^:]{2,30}):\s*(.+)$/);
    const category = labelled ? labelled[1].trim() : "Skills";
    for (const item of (labelled ? labelled[2] : line).split(/\s*[,;|•·]\s*/)) {
      const name = item.replace(/[.\s]+$/, "").trim();
      if (!name || name.length > 40 || seenSkills.has(name.toLowerCase())) continue;
      seenSkills.add(name.toLowerCase());
      result.skills.push({id: resumeImportId(), name, category});
    }
  }

  // Experience: non-bullet lines form a role header; bullets become achievements.
  let role = null, pending = [], lastAchievement = null;
  const startRole = () => {
    if (!pending.length) return;
    const longLines = pending.filter((line, index) => index >= 2 && line.length > 70);
    role = resumeImportRole(pending.filter(line => !longLines.includes(line)).slice(0, 3));
    result.roles.push(role);
    pending = [];
    lastAchievement = null;
    for (const line of longLines) addAchievement(line);
  };
  const addAchievement = detail => {
    if (!role) { role = resumeImportRole(["Role"]); result.roles.push(role); }
    lastAchievement = {id: resumeImportId(), role: role.id, title: resumeImportTitle(detail), category: "Imported",
      metric: resumeImportMetric(detail), detail, source: "Imported résumé"};
    result.achievements.push(lastAchievement);
  };
  for (const line of sections.experience) {
    if (resumeImportBullet.test(line)) {
      startRole();
      addAchievement(line.replace(resumeImportBullet, ""));
    } else if (lastAchievement && !pending.length && /^[a-z0-9(&,]/.test(line)) {
      lastAchievement.detail += " " + line;          // a bullet that wrapped onto the next line
      lastAchievement.title = resumeImportTitle(lastAchievement.detail);
      lastAchievement.metric ||= resumeImportMetric(line);
    } else {
      pending.push(line);
      lastAchievement = null;
    }
  }
  startRole();
  return result;
}

// Word stores list bullets as paragraph formatting, not characters, so plain text
// extraction loses them. For imports, read document.xml directly and mark list
// paragraphs with "• " so they become achievements. Uses the DOCX helpers in resume-inspection.js.
async function resumeImportDocxText(attachment) {
  const bytes = Uint8Array.from(atob(attachment.data.split(",")[1]), char => char.charCodeAt(0));
  const body = resumeXml(await resumeZipText(bytes, "word/document.xml"));
  if (!body) return "";
  return wordNodes(body, "p").map(paragraph => {
    let text = "";
    for (const node of paragraph.getElementsByTagNameNS(wordNS, "*")) {
      if (node.localName === "t") text += node.textContent;
      else if (node.localName === "tab") text += "\t";
      else if (node.localName === "br" || node.localName === "cr") text += "\n";
    }
    const style = wordValue(wordNodes(paragraph, "pStyle")[0]);
    const listed = wordNodes(paragraph, "numPr").length > 0 || /list|bullet/i.test(style);
    return listed && text.trim() && !resumeImportBullet.test(text) ? "• " + text.trim() : text;
  }).join("\n");
}
async function resumeImportText(attachment) {
  if (attachment.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    try { const text = await resumeImportDocxText(attachment); if (text.trim()) return text; } catch { /* fall back to the standard reader */ }
  }
  return (await readResumeAttachment(attachment))?.text || "";
}

;
"use strict";

// Common parsing checks. These weights are not a universal ATS standard.
const atsVersion = "readability-4";
const atsScanTasks=new Map(),atsScanState=new Map();
let atsBatchRunning=false;
let atsSession = null;
const atsNormalize = text => String(text || "").normalize("NFKC").toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}+#]+/gu," ").trim();
function atsFingerprint(text) {
  let first=2166136261,second=5381;
  for(let i=0;i<text.length;i++){first=Math.imul(first^text.charCodeAt(i),16777619);second=Math.imul(second,33)^text.charCodeAt(i);}
  return text.length+":"+(first>>>0).toString(16)+":"+(second>>>0).toString(16);
}
function atsSourceKey(item) {
  // A job description is never part of a readability assessment.
  return atsFingerprint(item.kind==="upload"?(item.attachment?.type || "")+"\n"+(item.attachment?.data || ""):resumePaper(item));
}
function atsBuilderText(item) {
  const entities={amp:"&",lt:"<",gt:">",quot:'"',"#39":"'"};
  return resumePaper(item).replace(/<\/(?:h[1-6]|p|li|tr|section|header|div)>/g,"\n")
    .replace(/<[^>]*>/g," ").replace(/&(amp|lt|gt|quot|#39);/g,(_,key)=>entities[key])
    .replace(/[ \t]+/g," ").replace(/\n\s*\n/g,"\n").trim();
}
function atsSectionLabels(text) {
  const patterns=[/^(professional |career )?(summary|profile|objective)$/,
    /^(work |professional |relevant )?(experience|employment|history)$/,
    /^(education|education and training|academic background)$/,
    /^(technical |professional |core )?(skills|competencies|expertise)( (and )?technical domain expertise)?$/,
    /^(selected |personal |academic )?projects?( experience)?$/,
    /^(certifications?|licenses?|qualifications)( and certifications)?$/];
  return [...new Set(String(text || "").split("\n").map(line=>line.trim()).filter(line=>
    patterns.some(pattern=>pattern.test(atsNormalize(line)))))];
}
function atsContactPresent(text) {
  if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text))return true;
  return (String(text || "").match(/[+()\d][\d ()+.\-]{5,}\d/g) || []).some(value=>{
    const count=value.replace(/\D/g,"").length;
    return count>=7 && count<=15 && !/^(?:19|20)\d{2}\s*-\s*(?:19|20)\d{2}$/.test(value.trim());
  });
}
function atsGuessName(text) {
  const line=String(text || "").split("\n").map(line=>line.trim()).find(Boolean) || "";
  return line.length<=100 && /\p{L}/u.test(line) && !/[@\d]/.test(line) &&
    !/^(resume|résumé|curriculum vitae|cv)$/i.test(line) && !atsSectionLabels(line).length?line:"";
}
function atsInputProblems(review) {
  const problems=[];
  if(typeof review.text!=="string" || !/\p{L}/u.test(review.text) || review.text.includes("\0") ||
    (review.text.match(/\ufffd/g) || []).length>2 || review.text.length>200000)
    problems.push("Provide complete, readable résumé text. Upload a text-based document or paste the full text from the original.");
  for(const [key,label] of [["textLayer","whether text can be selected and copied from the original"],
    ["sections","whether sections have clear, recognizable headings"],
    ["simple","whether readable fonts and a simple reading order are used without columns, tables, or text boxes"],
    ["contact","whether contact details are in the body, outside page headers, footers, and text boxes"]]){
    if(!["yes","no"].includes(review[key]))problems.push("Confirm "+label+".");
  }
  if(!review.textConfirmed)problems.push("Confirm that the text and name below accurately represent the complete original résumé.");
  if(typeof review.name!=="string")problems.push("Check the name field; leave it blank only if the résumé has no name.");
  else if(review.name.trim() && (!/\p{L}/u.test(review.name) || !atsNormalize(review.text).includes(atsNormalize(review.name))))
    problems.push("The name must appear in the résumé text. Correct the extracted text or name, or leave the name blank if it is missing.");
  return problems;
}
function atsBuilderReview(item) {
  const text=atsBuilderText(item);
  const profile=item.snapshot?.profile ?? state.profile;
  return {version:atsVersion,sourceKey:atsSourceKey(item),text,name:profile.name || "",textLayer:"yes",
    sections:/<section>\s*<h3>/.test(resumePaper(item))?"yes":"no",simple:resumePaper(item).includes("<table")?"no":"yes",
    contact:atsContactPresent(text)?"yes":"no",textConfirmed:true,
    layoutIssue:resumePaper(item).includes('<table')?{kind:'table',page:null,section:'Core Competencies & Technical Domain Expertise',
      examples:(item.competencies || []).slice(0,2).map(entry=>({left:entry.domain,right:entry.capabilities}))}:null,
    method:"Automatic check of the printable builder résumé",reviewed:item.updated || item.added || null};
}
function atsLayoutFinding(review) {
  const issue=review.layoutIssue || {},kind=issue.kind;
  const page=Number.isInteger(issue.page) && issue.page>0 && issue.page<=20?issue.page:null;
  const location=[page?'Page '+page:'Source document',issue.section].filter(Boolean).join(' · ');
  const finding={location,page,examples:Array.isArray(issue.examples)?issue.examples:[],inferred:kind==='possible-columns'};
  if(kind==='table' || kind==='columns' || kind==='possible-columns')return {...finding,
    title:kind==='table'?'Text is arranged in a table':kind==='columns'?'Text is arranged in columns':'Possible side-by-side text',
    explanation:'Some application systems may mix the text from the left and right sides.',
    action:'Use a one-column list. Put each category above its details.',
    note:kind==='possible-columns'?'The text was extracted successfully. Check the original to confirm this possible layout issue.':''};
  if(kind==='text-box')return {...finding,title:'Text box detected',explanation:'Some résumé text sits inside a text box, which can be read separately from the main text.',
    action:'Move that text into normal paragraphs in the document body.'};
  if(kind==='small-text')return {...finding,title:'Small text detected',explanation:'Typical text size is approximately '+Number(issue.fontSize).toFixed(1)+' pt.',
    action:'Increase the body text size in the original document, then upload the updated résumé.'};
  return {...finding,title:'Layout marked for review',explanation:review.evidence?.simple || 'A layout concern was identified in this résumé.',
    action:'Inspect the original and use “Correct a scan finding” if this flag does not reflect the document.'};
}
function atsReport(item) {
  if(!item)return null;
  const review=item.kind==="upload"?item.ats:atsBuilderReview(item);
  if(!review || review.version!==atsVersion || review.sourceKey!==atsSourceKey(item) || atsInputProblems(review).length)return null;
  if(item.kind==="upload" && !Number.isFinite(Date.parse(review.reviewed)))return null;
  const contact=atsContactPresent(review.text);
  const checks=[
    {label:"Machine-readable text",points:30,passed:review.textLayer==="yes",
      evidence:review.evidence?.textLayer || (review.textLayer==="yes"?"Text was extracted and assessed for missing-content signals.":"The original has no reliable selectable text layer; pasted text does not repair the file."),
      fix:"Export a text-based PDF or DOCX so the original text can be selected and copied."},
    {label:"Clear section headings",points:20,passed:review.sections==="yes",
      evidence:review.evidence?.sections || (atsSectionLabels(review.text).length?"Detected: "+atsSectionLabels(review.text).join(", ")+".":"Heading clarity was reviewed against the original."),
      fix:"Use clear section labels such as Experience, Education, Skills, or Projects, as appropriate to your résumé."},
    {label:"Name is present in the text",points:10,passed:Boolean(review.name.trim()),
      evidence:review.name.trim() || "No name was identified in the résumé text.",fix:"Include your name as readable text."},
    {label:"Email or phone is searchable",points:10,passed:contact,
      evidence:contact?"A readable email address or phone number was detected.":"No readable email or phone was detected.",
      fix:"Include a readable email address or phone number and check the extracted details."},
    {label:"Reading order and text size",points:20,passed:review.simple==="yes",finding:review.simple==='no'?atsLayoutFinding(review):null,
      evidence:review.evidence?.simple || (review.simple==="yes"?"Readable typography and simple flow confirmed.":"Complex layout or difficult-to-read typography was identified."),
      fix:review.simple==='no'?atsLayoutFinding(review).action:"Keep the text in a clear reading order."},
    {label:"Contact details in the document body",points:10,passed:contact && review.contact==="yes",
      evidence:review.evidence?.contact || (contact && review.contact==="yes"?"Contact details are in the body rather than a page header, footer, or text box.":"Contact details are missing or placed outside the body."),
      fix:"Place contact details in the document body rather than a page header, footer, or text box."}
  ];
  return {score:checks.reduce((sum,check)=>sum+(check.passed?check.points:0),0),checks,review,
    method:review.method || "Original résumé and text reviewed",reviewed:review.reviewed,
    headings:atsSectionLabels(review.text)};
}
function atsSummary(item,builderMode=false) {
  const report=atsReport(item);
  const scan=atsScanState.get(item.id),current=item.ats?.version===atsVersion && item.ats.sourceKey===atsSourceKey(item);
  const count=current?atsUnknownKeys(item.ats).length:0;
  const scanning=scan?.status==='scanning',failed=scan?.status==='error' && scan.key===atsSourceKey(item);
  const status=scanning?'Scanning résumé…':failed?'Score unavailable':count?count+' check'+(count===1?'':'s')+' need'+(count===1?'s':'')+' clarification':'Waiting for scan';
  return '<div class="ats-summary" aria-live="polite"><div><span class="ats-label">ATS Readability Score</span><strong class="ats-score">'+
    (report?report.score+'<small> / 100</small>':'<span class="ats-pending'+(scanning?' ats-running':'')+'">'+e(status)+'</span>')+'</strong><small>'+
    (report?(item.kind==="upload"?(report.review.automatic?'Scanned ':'Reviewed ')+e(dateDisplay(report.reviewed)):builderMode?'Updates with your printable résumé.':'Automatically checked from the saved résumé.'):
      failed?e(scan.message):count?'The remaining checks were completed automatically.':'Text and document layout are checked automatically.')+'</small></div>'+
    btn(report?"View readability report":count?"Resolve clarification":"View scan","review-ats",{id:item.id || "",variant:"quiet"})+'</div>';
}
function atsBuilderSummary(item) {
  return '<section class="panel ats-builder-panel">'+atsSummary(item,true)+'</section>';
}
function atsShowProblems(form,problems) {
  const box=form.querySelector("#ats-problems");
  box.innerHTML=problems.length?'<strong>Complete the readability check</strong><ul>'+problems.map(problem=>'<li>'+e(problem)+'</li>').join("")+'</ul>':"";
  box.hidden=!problems.length;if(problems.length)box.scrollIntoView({block:"nearest"});
}
function atsUnknownKeys(review) {
  return ['textLayer','sections','simple','contact'].filter(key=>!['yes','no'].includes(review?.[key]))
    .concat(typeof review?.name==='string'?[]:['name'],review?.textConfirmed?[]:['textConfirmed']);
}
function atsAutomaticReview(item,result) {
  const analysis=result.analysis || {},text=result.text;
  const profileName=state.profile.name || '';
  const profileMatch=profileName && text.split('\n').some(line=>atsNormalize(line)===atsNormalize(profileName));
  const guess=atsGuessName(text),words=guess.split(/\s+/);
  const plausible=words.length>=2 && words.length<=5 && !/\b(engineer|manager|director|software|professional|summary|curriculum|resume|résumé|quality|leadership)\b/i.test(guess);
  const headings=atsSectionLabels(text);
  const review={version:atsVersion,sourceKey:atsSourceKey(item),text,name:profileMatch?profileName:plausible?guess:null,
    textLayer:analysis.textLayer || '',sections:analysis.sections || (headings.length?'yes':/[^\x00-\x7f]/.test(text.replace(/[’“”–—•]/g,''))?'':'no'),
    simple:analysis.simple || '',contact:analysis.contact || '',textConfirmed:analysis.textConfirmed===true,
    evidence:{...analysis.evidence,sections:headings.length?'Recognizable headings detected: '+headings.join(', ')+'.':'No conventional headings were identified in the extracted text.'},
    layoutIssue:analysis.layoutIssue || null,method:result.method,automatic:true,warnings:result.warnings || [],reviewed:new Date().toISOString()};
  const previous=item.ats;
  if((text.match(/\ufffd/g) || []).length>2){review.textConfirmed=false;review.evidence.textConfirmed='Unrecognized characters were detected. Check and correct the extracted text.';}
  if(['readability-2','readability-3'].includes(previous?.version) && previous.sourceKey===review.sourceKey){
    for(const key of new Set([...atsUnknownKeys(review),...(previous.clarified || [])]))if(previous[key]!==undefined && previous[key]!==null){
      if(key==='textConfirmed' && atsNormalize(previous.text)!==atsNormalize(text))continue;
      if(key==='name' && !atsNormalize(text).includes(atsNormalize(previous.name)))continue;
      review[key]=previous[key];review.evidence[key]='Uses your existing confirmation for this unchanged file.';
    }
  }
  return review;
}
async function atsEnsureScan(item,retry=false) {
  const key=atsSourceKey(item);
  if(item.ats?.version===atsVersion && item.ats.sourceKey===key)return item;
  const active=atsScanTasks.get(item.id);if(active?.key===key)return active.promise;
  const promise=(async()=>{
    atsScanState.set(item.id,{key,status:'scanning'});
    try{
      const result=await readResumeAttachment(item.attachment);
      const current=find('resumes',item.id);if(!current || atsSourceKey(current)!==key)return null;
      const updated={...current,ats:atsAutomaticReview(current,result)};
      if(current.ats && current.ats.version!==atsVersion)updated.legacyAtsReview ??= structuredClone(current.ats);
      await storeResume(updated,'');atsScanState.set(item.id,{key,status:'done'});return updated;
    }catch(error){atsScanState.set(item.id,{key,status:'error',message:error.message});throw error;}
    finally{atsScanTasks.delete(item.id);}
  })();
  atsScanTasks.set(item.id,{key,promise});return promise;
}
async function atsScanPending() {
  if(atsBatchRunning || view()!=='saved')return;
  atsBatchRunning=true;
  try{
    while(view()==='saved'){
      const item=state.resumes.find(item=>item.kind==='upload' &&
        !(item.ats?.version===atsVersion && item.ats.sourceKey===atsSourceKey(item)) &&
        !(atsScanState.get(item.id)?.key===atsSourceKey(item) && atsScanState.get(item.id)?.status==='error'));
      if(!item)break;
      const pending=atsEnsureScan(item);if(!dialog.open)render();
      try{await pending;}catch{/* The card displays the specific scan failure. */}
      if(view()==='saved' && !dialog.open)render();
    }
  }finally{atsBatchRunning=false;}
}
function atsSetDialogWidth() {
  dialog.classList.add('ats-dialog');dialog.addEventListener('close',()=>{if(!dialog.open)dialog.classList.remove('ats-dialog');},{once:true});
}
async function openAtsReview(id) {
  let item=find('resumes',id);if(!item)return;
  if(item.kind!=='upload'){if(atsReport(item))openAtsReport(item);return;}
  if(item.ats?.version===atsVersion && item.ats.sourceKey===atsSourceKey(item)){
    if(atsReport(item))openAtsReport(item);else atsRenderQuestions(item);return;
  }
  const session={id};atsSession=session;
  modal('Scanning résumé','<div class="dialog-body form-grid"><p role="status" class="ats-running">Reading text, document structure, layout, and contact placement…</p><progress aria-label="Scanning résumé"></progress><p class="muted">This check runs locally. You can close this window while it finishes.</p>'+btn('Close','close')+'</div>');
  atsSetDialogWidth();dialog.addEventListener('close',()=>{if(atsSession===session)atsSession=null;},{once:true});
  try{
    item=await atsEnsureScan(item,true);
    if(!item || atsSession!==session)return;
    if(atsReport(item))openAtsReport(item);else atsRenderQuestions(item);
  }catch(error){
    if(atsSession!==session)return;
    modal('Could not scan this résumé','<div class="dialog-body form-grid"><p>'+e(error.message)+'</p><p>Upload an unlocked, text-based PDF, DOCX, or TXT file. A score is withheld because the scan could not establish its readability.</p><div class="dialog-actions">'+btn('Try again','retry-ats',{id})+btn('Close','close')+'</div></div>');
  }
}
function atsRenderQuestions(item,correctAll=false) {
  const review=item.ats,unknown=correctAll?['name','textLayer','sections','simple','contact','textConfirmed']:atsUnknownKeys(review);
  const session={id:item.id,sourceKey:atsSourceKey(item),unknown};atsSession=session;
  const options=[['','Choose after checking this finding'],['yes','Yes'],['no','No']];
  const labels={textLayer:'Can actual text be selected and copied from the original?',sections:'Are the résumé sections clearly labeled?',
    simple:'Is the original easy to read, with readable text and a simple flow?',contact:'Are contact details in the body rather than a running header, footer, or text box?'};
  let fields='';
  if(unknown.includes('name'))fields+=field('Which name appears in this résumé?','atsName',review.name || '',{placeholder:'Copy the name from the extracted text'})+
    '<label class="choice"><input type="checkbox" name="atsNoName"><span>The résumé has no name.</span></label>';
  for(const key of ['textLayer','sections','simple','contact'])if(unknown.includes(key))fields+=
    '<p class="ats-information">'+e(review.evidence?.[key] || 'This check could not be established automatically.')+'</p>'+selectField(labels[key],'ats_'+key,review[key] || '',options,{required:true});
  if(unknown.includes('textConfirmed'))fields+='<p class="ats-information">'+e(review.evidence?.textConfirmed || 'The scanner found a possible gap in the extracted content.')+'</p>'+
    '<label class="field"><span>Check the extracted résumé text; correct missing text or reading order if necessary</span><textarea name="atsText" rows="9" maxlength="200000">'+e(review.text)+'</textarea></label>'+
    '<label class="choice"><input type="checkbox" name="atsTextConfirmed"><span>The extracted text completely represents the original résumé.</span></label>';
  modal(correctAll?'Correct a scan finding':'Clarify '+unknown.length+' readability check'+(unknown.length===1?'':'s'),
    '<form id="ats-review-form" class="dialog-body form-grid"><p>'+(correctAll?'Correct a detected finding only if it does not reflect the original file.':'The scanner completed the other checks. Only the following finding'+(unknown.length===1?' needs':'s need')+' your input.')+'</p>'+fields+
    '<details><summary>View extracted text</summary><pre class="uploaded-resume-text">'+e(review.text)+'</pre></details>'+
    '<div id="ats-problems" class="job-error" role="alert" hidden></div><div class="dialog-actions">'+btn('Close','close')+'<button class="button primary" type="submit">Save clarification</button></div></form>');
  atsSetDialogWidth();
  const form=document.querySelector('#ats-review-form');form.addEventListener('submit',event=>{event.preventDefault();completeAtsReview(session,form);});
}
async function completeAtsReview(session,form) {
  const item=find('resumes',session.id);if(!item)return;
  if(atsSourceKey(item)!==session.sourceKey){atsShowProblems(form,['The original changed. Reopen its scan to inspect the latest file.']);return;}
  const review=structuredClone(item.ats);
  for(const key of session.unknown){
    if(key==='name')review.name=form.elements.atsNoName.checked?'':form.elements.atsName.value.trim() || null;
    else if(key==='textConfirmed'){
      review.text=form.elements.atsText.value.trim();review.textConfirmed=form.elements.atsTextConfirmed.checked;
    }else review[key]=form.elements['ats_'+key].value;
    review.evidence[key]='Clarified by you after inspecting this original file.';
  }
  const problems=atsInputProblems(review);if(problems.length){atsShowProblems(form,problems);return;}
  review.reviewed=new Date().toISOString();review.clarified=session.unknown;
  const updated={...item,ats:review};
  try{await storeResume(updated,'Readability clarification saved');if(form.isConnected){dialog.close();render();openAtsReport(updated);}}
  catch(error){atsShowProblems(form,[error.message]);}
}

function atsMethodHtml() {
  return '<details class="ats-method"><summary>How the score is calculated</summary><p>Machine-readable text: 30; clear section headings: 20; name in text: 10; searchable email or phone: 10; reading order and text size: 20; contact details in the document body: 10. Known issues lose those points; unknown inputs withhold the score. There is no minimum word count, job description, keyword match, or achievement-metric requirement.</p>'+
    '<p>These weights belong to this dashboard. Employer file-type and size rules vary; check the application instructions. A high score is not a guarantee that every ATS will parse the file correctly.</p>'+
    '<p>Guidance: <a href="https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse" target="_blank" rel="noopener noreferrer">Greenhouse parsing documentation</a> · '+
    '<a href="https://jobseekers.workable.com/hc/en-us/articles/360036231313-Import-your-resume-details-to-autofill-the-application" target="_blank" rel="noopener noreferrer">Workable résumé import guidance</a>.</p></details>';
}
function openAtsReport(value) {
  const item=typeof value==="object"?value:find("resumes",value);const report=atsReport(item);
  if(!report){if(item?.id)openAtsReview(item.id);return;}
  const failed=report.checks.filter(check=>!check.passed),passed=report.checks.filter(check=>check.passed);
  modal("ATS Readability Report",'<div class="dialog-body form-grid"><div class="ats-report-total"><strong>'+report.score+' / 100</strong><span>ATS Readability Score</span></div>'+
    '<p class="ats-report-summary">'+(failed.length?failed.length+' item'+(failed.length===1?'':'s')+' to review · '+passed.length+' checks passed':'No readability issues detected by these checks.')+'</p>'+
    failed.map(check=>atsFindingCard(check,item)).join('')+
    '<section class="ats-passed"><h3>'+passed.length+' checks passed</h3><ul class="ats-checks">'+passed.map(check=>'<li>✓ '+e(check.label)+'</li>').join('')+'</ul></section>'+
    '<section class="ats-score-details"><h3>Score breakdown</h3>'+
    '<table class="ats-breakdown"><thead><tr><th scope="col">Readability check</th><th scope="col">Points</th></tr></thead><tbody>'+
    report.checks.map(check=>'<tr><td>'+e(check.label)+(check.finding?'<small class="ats-row-note">'+e(check.finding.title+' · '+check.finding.location)+'</small>':'')+'</td><td>'+(check.passed?check.points:0)+' / '+check.points+'</td></tr>').join("")+'</tbody></table></section>'+
    '<details class="ats-scan-details"><summary>Scan details</summary><p class="muted">'+e(report.method)+(item.kind==='upload'?' · Scanned '+e(dateDisplay(report.reviewed)):'')+'</p><ul class="ats-checks">'+report.checks.map(check=>'<li><strong>'+e(check.label)+'</strong><p>'+e(check.evidence)+'</p></li>').join('')+'</ul></details>'+
    atsMethodHtml()+
    '<div class="dialog-actions">'+(item.kind==="upload"?btn("Correct a scan finding","edit-ats",{id:item.id}):"")+btn("Close","close")+'</div></div>');
  atsSetDialogWidth();
}
function atsFindingCard(check,item) {
  const finding=check.finding;
  const source=item.id && finding?'<button type="button" class="button" data-action="view-ats-original" data-id="'+e(item.id)+'" data-page="'+(finding.page || 1)+'">'+
    (item.kind==='upload' && item.attachment.type==='application/pdf' && finding.page?'Open page '+finding.page:item.kind==='upload'?'Open original file':'Open résumé builder')+'</button>':'';
  return '<article class="ats-finding"><div class="ats-finding-head"><h3>'+e(finding?.title || check.label+' needs attention')+'</h3><span>−'+check.points+' points</span></div>'+
    (finding?.location?'<p class="ats-finding-location">'+e(finding.location)+'</p>':'')+
    '<p>'+e(finding?.explanation || check.evidence)+'</p>'+
    '<div class="ats-suggested-fix"><strong>How to fix it</strong><p>'+e(finding?.action || check.fix)+'</p></div>'+
    (finding?.examples?.length?'<details class="ats-excerpts"><summary>See the text that triggered this</summary>'+finding.examples.map(pair=>'<div class="ats-detected-pair"><blockquote>'+e(pair.left)+'</blockquote><blockquote>'+e(pair.right)+'</blockquote></div>').join('')+'</details>':'')+
    (finding?.note?'<p class="ats-finding-note">'+e(finding.note)+'</p>':'')+source+'</article>';
}
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-action]");if(!button)return;
  if(button.dataset.action==="edit-ats"){const item=find("resumes",button.dataset.id);if(item)atsRenderQuestions(item,true);}
  if(button.dataset.action==="retry-ats")openAtsReview(button.dataset.id);
  if(button.dataset.action==="view-ats-original"){
    const item=find('resumes',button.dataset.id);if(!item)return;
    if(item.kind==='upload')openUploadedResume(item,Number(button.dataset.page) || 1);
    else{dialog.close();openResume(item.id,false);}
  }
  if(button.dataset.action==="review-ats"){
    if(view()==="builder")openAtsReport(draft);
    else openAtsReport(button.dataset.id);
  }
});
function atsRefreshBuilder() {
  queueMicrotask(()=>{const panel=document.querySelector("#ats-builder-summary");if(panel && draft)panel.innerHTML=atsBuilderSummary(draft);});
}
document.addEventListener("input",atsRefreshBuilder);
document.addEventListener("change",atsRefreshBuilder);
document.addEventListener("DOMContentLoaded",()=>dialog.addEventListener("close",()=>{
  if(!dialog.open && view()==="saved")render();
}));

;
"use strict";

function coverLetterRecords() {
  return state.resumes.filter(item=>item.kind==='cover-letter').slice().reverse()
    .sort((a,b)=>Date.parse(b.added)-Date.parse(a.added));
}
function coverLetterById(id) {return coverLetterRecords().find(item=>item.id===id);}
function coverLettersPage() {
  const letters=coverLetterRecords();
  return head('Cover letters',letters.length+' cover letter'+(letters.length===1?'':'s')+' · Most recently added first.',
    '<div class="button-group">'+btn('Upload cover letter','upload-cover-letter',{symbol:'upload'})+btn('New cover letter','new-cover-letter',{variant:'primary',symbol:'plus'})+'</div>')+
    applicationDocumentTabs('cover-letters')+'<section class="panel">'+(letters.length?letters.map((item,index)=>
      '<div class="saved-row"><span class="saved-number" aria-label="Cover letter '+(index+1)+' of '+letters.length+'">'+(index+1)+'</span><div class="saved-content">'+
      '<time class="saved-date" datetime="'+e(item.added)+'">Added '+e(dateDisplay(item.added))+'</time><h2>'+e(item.name)+'</h2><p>'+e([item.target,item.company].filter(Boolean).join(' · ') || 'General cover letter')+'</p>'+
      '<small class="saved-kind">'+(item.attachment?e(item.attachment.name)+' · Uploaded file':'Editable letter')+'</small></div><div class="button-group">'+
      btn('Open','open-cover-letter',{id:item.id})+btn('Edit','edit-cover-letter',{id:item.id,variant:'quiet'})+btn('Duplicate','duplicate-cover-letter',{id:item.id,variant:'quiet'})+btn('Delete','delete-cover-letter',{id:item.id,variant:'quiet'})+'</div></div>').join(''):
      empty('No cover letters yet','Add a drafted letter or upload one to keep it with your application materials.'))+'</section>';
}
async function saveCoverLetterRecord(item,base=workspaceRevision) {
  if(!validCoverLetter(item))throw Error('Complete the letter before saving.');
  await commitWorkspace({...state,resumes:[...state.resumes.filter(saved=>saved.id!==item.id),item]},'Cover letter saved',base);
}
function coverLetterLinkFields(item) {
  const jobs=interestedRoles();
  const resumes=savedResumeRecords();
  return selectField('Saved role (optional)','jobId',item.jobId || '',[['','No linked role'],...jobs.map(job=>[job.id,job.title+' · '+job.company]),
    ...(item.jobId && !jobs.some(job=>job.id===item.jobId)?[[item.jobId,'Previously linked role']]:[])])+
    selectField('Résumé (optional)','resumeId',item.resumeId || '',[['','No linked résumé'],...resumes.map(resume=>[resume.id,resume.name]),
      ...(item.resumeId && !resumes.some(resume=>resume.id===item.resumeId)?[[item.resumeId,'Previously linked résumé']]:[])]);
}
function editCoverLetter(id='') {
  const item=id?coverLetterById(id):{};
  if(!item)return notify('This cover letter could not be found.');
  const base=workspaceRevision;
  modal(id?'Edit cover letter':'New cover letter','<form id="cover-letter-form" class="dialog-body form-grid">'+
    field('Cover letter title','name',item.name,{required:true,placeholder:'e.g., Engineering Manager — Company'})+
    coverLetterLinkFields(item)+field('Target role','target',item.target)+field('Company','company',item.company)+
    (item.attachment?'<p class="muted">Original file: '+e(item.attachment.name)+'. You can edit its title and application details here.</p>':
      '<label class="field"><span>Letter</span><textarea name="content" rows="16" required placeholder="Paste your drafted cover letter here, or write your letter.">'+e(item.content)+'</textarea></label>')+
    '<p id="cover-letter-error" class="job-error" role="alert" hidden></p><div class="dialog-actions">'+btn('Cancel','close')+'<button class="button primary" type="submit">Save cover letter</button></div></form>');
  const form=document.querySelector('#cover-letter-form');
  form.elements.jobId.addEventListener('change',()=>{
    const job=interestedRoles().find(job=>job.id===form.elements.jobId.value);
    if(job){if(!form.elements.target.value.trim())form.elements.target.value=job.title;if(!form.elements.company.value.trim())form.elements.company.value=job.company;}
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='Saving…';
    const values=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
    const now=new Date().toISOString();
    try {
      if(!values.name || (!item.attachment && !values.content))throw Error('Add a title and letter before saving.');
      await saveCoverLetterRecord({...item,...values,id:item.id || uid(),kind:'cover-letter',content:values.content ?? item.content ?? '',
        added:item.added || now,updated:now,description:'',summary:'',roles:[],skills:[],achievements:[]},base);
      if(form.isConnected){dialog.close();go('cover-letters');}
    }catch(error){const warning=form.querySelector('#cover-letter-error');warning.textContent=error.message;warning.hidden=false;}
    finally{button.disabled=false;button.textContent='Save cover letter';}
  });
}
async function uploadCoverLetterFile(file,name,target='',company='',base=workspaceRevision) {
  const attachment=await readDocumentAttachment(file);
  const now=new Date().toISOString();
  const item={id:uid(),name:name.trim() || file.name.replace(/\.[^.]+$/,''),target:target.trim(),company:company.trim(),kind:'cover-letter',
    content:'',jobId:'',resumeId:'',added:now,updated:now,description:'',summary:'',roles:[],skills:[],achievements:[],attachment};
  await saveCoverLetterRecord(item,base);return item;
}
function uploadCoverLetter() {
  const base=workspaceRevision;
  modal('Upload cover letter','<form id="cover-letter-upload-form" class="dialog-body form-grid">'+
    '<label class="field"><span>Cover letter file</span><input type="file" name="letterFile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" required></label>'+
    '<p class="muted">PDF, DOCX, or TXT · Up to 2 MB per file. Your original file is saved for viewing and download.</p>'+
    field('Cover letter title (optional)','name','',{placeholder:'Uses the filename if left blank'})+field('Target role (optional)','target','')+field('Company (optional)','company','')+
    '<p id="cover-letter-upload-error" class="job-error" role="alert" hidden></p><div class="dialog-actions">'+btn('Cancel','close')+'<button class="button primary" type="submit">Upload cover letter</button></div></form>');
  const form=document.querySelector('#cover-letter-upload-form');
  form.addEventListener('submit',async event=>{
    event.preventDefault();const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='Uploading…';
    try {await uploadCoverLetterFile(form.elements.letterFile.files[0],form.elements.name.value,form.elements.target.value,form.elements.company.value,base);
      if(form.isConnected){dialog.close();go('cover-letters');}
    }catch(error){const warning=form.querySelector('#cover-letter-upload-error');warning.textContent=error.message;warning.hidden=false;}
    finally{button.disabled=false;button.textContent='Upload cover letter';}
  });
}
function openCoverLetter(id) {
  const item=coverLetterById(id);if(!item)return;
  let url='';let preview='<div class="cover-letter-preview">'+e(item.content)+'</div>';
  if(item.attachment) {
    if(!validResumeAttachment(item.attachment))return notify('The original file could not be read.');
    const bytes=Uint8Array.from(atob(item.attachment.data.split(',')[1]),char=>char.charCodeAt(0));
    url=URL.createObjectURL(new Blob([bytes],{type:item.attachment.type}));
    preview=item.attachment.type==='application/pdf'?'<iframe class="uploaded-resume-preview" title="Cover letter PDF preview" src="'+e(url)+'"></iframe>':
      item.attachment.type==='text/plain'?'<div class="cover-letter-preview">'+e(new TextDecoder().decode(bytes))+'</div>':'<p>Download the original DOCX to view or edit it in your document app.</p>';
  }
  modal(item.name,'<div class="dialog-body form-grid"><p class="muted">'+e([item.target,item.company].filter(Boolean).join(' · '))+'</p>'+preview+
    '<div class="button-group">'+btn('Edit','edit-cover-letter',{id})+btn('Download','download-cover-letter',{id,variant:'primary',symbol:'download'})+'</div></div>');
  if(url)dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
}
function downloadCoverLetter(id) {
  const item=coverLetterById(id);if(!item)return;
  if(!item.attachment)return download(item.name+'.txt',item.content);
  const link=document.createElement('a');link.href=item.attachment.data;link.download=item.attachment.name;link.click();
}
async function duplicateCoverLetter(id) {
  const item=coverLetterById(id);if(!item)return;
  const now=new Date().toISOString();
  try{await saveCoverLetterRecord({...structuredClone(item),id:uid(),name:item.name+' (copy)',added:now,updated:now});render();}
  catch(error){notify(error.message);}
}
function deleteCoverLetter(id) {
  if(!coverLetterById(id))return;
  const base=workspaceRevision;
  confirmDelete('Delete cover letter?','This removes the saved cover letter from the local server.',async ()=>{
    try{await commitWorkspace({...state,resumes:state.resumes.filter(item=>item.id!==id)},'Cover letter deleted',base);dialog.close();render();}
    catch(error){notify(error.message);}
  });
}

;
"use strict";

const paths = {
  layers:'<path d="m12 2 10 5-10 5L2 7l10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  brief:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-12 0v2h6v-2"/>',
  award:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
  tag:'<path d="M20 13 13 20a2 2 0 0 1-3 0l-7-7V4h9l8 6a2 2 0 0 1 0 3Z"/><circle cx="7.5" cy="8" r="1"/>',
  pen:'<path d="m13 6 5 5M4 20l5-1L20 8a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15l-1 5Z"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 4h6m-6 4h6"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  upload:'<path d="M12 16V3m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
document.querySelectorAll("[data-icon]").forEach(node => node.innerHTML = icon(node.dataset.icon));

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const e = escapeHtml;
const storageKey = "career-portfolio-v1";
const titles = {overview:"Overview",experience:"Experience",achievements:"Achievements",achievement:"Achievement editor",skills:"Skills",roles:"Roles",builder:"Résumé builder",saved:"Saved résumés","cover-letters":"Cover letters",ai:"Ask MØLLY"};
const categories = ["Leadership","Quality","Wireless","Automation","Other"];
const skillCategories = [...categories,"Lab & Infra"].sort((a,b)=>a.localeCompare(b));
const resumeFileTypes = {pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",txt:"text/plain"};
const resumeFileLimit = 2 * 1024 * 1024;
const main = document.querySelector("main");
const dialog = document.querySelector("dialog");
const toast = document.querySelector("#toast");
let toastTimer;
const emptyWorkspace = () => ({profile:{name:"",contact:"",summary:"",education:""},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[]});
const browserWorkspaceReadable = typeof location.protocol === "string";
// Demo mode (index.html?demo) runs the full dashboard on the fictional data in seed.js.
// Changes stay in this tab's memory and are never sent to the local server.
const DEMO_MODE = /(?:^\?|&)demo(?:=|&|$)/.test(String(location.search || ""));
const DEMO_URL = "?demo#overview";
const EXIT_DEMO_URL = (location.pathname || "/") + "#overview";
function demoWorkspace() {
  state = {...emptyWorkspace(), ...structuredClone(careerSeed)};
  draft = newDraft();
  Object.assign(draft, {name:"Chief Executive — public-information example", target:"Chief Executive Officer",
    description:"Example résumé assembled from public information for the demo."});
  const now = "2026-11-01T17:00:00.000Z";
  state.resumes.unshift({...structuredClone(draft), id:"demo-resume", snapshot:structuredClone(savedSnapshot()), added:now, updated:now});
  draft = null;
  return state;
}
let state = emptyWorkspace();
let workspaceRevision = 0;
let workspaceStatus = "loading";
let workspacePending = false;
let workspaceError = "";
let legacyRaw = null;
let legacyWorkspace = null;
let draftBaseRevision = null;
try {legacyRaw=localStorage.getItem(storageKey);} catch {/* An unavailable browser copy must not affect the server. */}
let collectionFilter = {view:"",query:"",category:""};
let draft = null;
let achievementEditorSession = null;
const achievementColumns = [
  ["title", "Achievement"], ["date", "Date"], ["experience", "Experience"], ["category", "Category"],
  ["impact", "Impact"], ["readiness", "Résumé readiness"], ["source", "Supporting document"]
];
let achievementSort = {key:"date", direction:"desc"};


// The local server's document collection retains its legacy `resumes` key.
// A kind discriminator keeps cover letters separate in navigation, counts, and analysis.
function savedResumeRecords(workspace=state) {
  return workspace.resumes.filter(item=>item.kind!=="cover-letter");
}
function validCoverLetter(item) {
  return validRecord(item,["id","name","content","company","jobId","resumeId","added","updated"]) && item.id.trim() && item.name.trim() &&
    Number.isFinite(Date.parse(item.added)) && Number.isFinite(Date.parse(item.updated)) &&
    (item.attachment ? validResumeAttachment(item.attachment) : Boolean(item.content.trim()));
}
function validRecord(record, keys) {
  return record && keys.every(key => typeof record[key] === "string");
}
function validData(data) {
  if (!data || !validRecord(data.profile, ["name","contact","summary","education"])) return false;
  if (data.interestedRoles !== undefined && (!Array.isArray(data.interestedRoles) ||
    !data.interestedRoles.every(validInterestedRole) ||
    new Set(data.interestedRoles.map(item=>item.id)).size !== data.interestedRoles.length)) return false;
  const keys = {
    roles:["id","title","company","dates","location"],
    achievements:["id","role","title","category","metric","detail","source"],
    skills:["id","name","category"],
    resumes:["id","name","target","description","summary","updated"]
  };
  return Object.entries(keys).every(([collection, fields]) =>
    Array.isArray(data[collection]) &&
    data[collection].every(record => validRecord(record, fields)) &&
    new Set(data[collection].map(record => record.id)).size === data[collection].length
  ) && data.achievements.every(item => validAchievementDate(item.date) && (!item.attachment || validResumeAttachment(item.attachment))) && data.resumes.every(resume => ["achievements","skills","roles"].every(key =>
    Array.isArray(resume[key]) && resume[key].every(id => typeof id === "string")
  ) && (!resume.added || Number.isFinite(Date.parse(resume.added))) &&
    (resume.kind !== "upload" || validResumeAttachment(resume.attachment)) &&
    validSupportingDocuments(resume.supporting) &&
    (resume.kind !== "cover-letter" || validCoverLetter(resume)) &&
    (!resume.snapshot || validData({...resume.snapshot,resumes:[]})));
}
function validAchievementDate(value) {
  if (value === undefined || value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
function sortAchievements(items, order="newest") {
  return [...items].sort((a,b) => {
    const first = validAchievementDate(a.date) ? a.date || "" : "";
    const second = validAchievementDate(b.date) ? b.date || "" : "";
    if (!first) return second ? 1 : 0;
    if (!second) return -1;
    return order === "oldest" ? first.localeCompare(second) : second.localeCompare(first);
  });
}
function achievementDateLabel(item) {
  if (!item.date || !validAchievementDate(item.date)) return "Undated";
  return new Date(item.date + "T00:00:00Z").toLocaleDateString(undefined,
    {year:"numeric",month:"short",day:"numeric",timeZone:"UTC"});
}
function missingXYZ(item) {
  return ["outcome", "measurement", "approach"].filter(key =>
    typeof item[key] !== "string" || !item[key].trim() || /\[[^\]]*\]/.test(item[key])
  );
}
function eligibleAchievement(item) {
  return Boolean(item) && missingXYZ(item).length === 0 && Boolean(item.date) && validAchievementDate(item.date) && state.roles.some(role=>role.id===item.role) && !item.review;
}
function achievementBullet(item) {
  const clean = value => value.trim().replace(/[.,!?]+$/, "");
  return clean(item.outcome) + ", as measured by " + clean(item.measurement) +
    ", by " + clean(item.approach) + ".";
}
function eligibilityLabel(item) {
  const missing = missingXYZ(item);
  const labels = missing.map(key => ({outcome:"X", measurement:"Y", approach:"Z"})[key]+(/\[[^\]]*\]/.test(item[key] ?? "")?" placeholders":""));
  if (!item.date || !validAchievementDate(item.date)) labels.push("date");
  if (!state.roles.some(role=>role.id===item.role)) labels.push("experience");
  if (labels.length) return "Needs " + labels.join(", ");
  return item.review ? "Review required" : "Ready for résumé";
}
function xyzPreview(item) {
  if (["outcome","measurement","approach"].some(key=>!item[key]?.trim())) return '<p class="muted">Complete X, Y, and Z to generate the résumé bullet.</p>';
  return '<p>' + e(achievementBullet(item)) + '</p>'+(missingXYZ(item).length?'<p class="xyz-placeholder-warning">Replace the bracketed placeholders with your verified details before résumé use.</p>':"");
}
function readLegacyWorkspace() {
  if (legacyRaw===null) return null;
  try {const copy=JSON.parse(legacyRaw);return validData(copy)?copy:null;}
  catch{return null;}
}
async function workspaceApi(method, payload) {
  let response;
  try {
    response=await fetch("/api/portfolio",{method,cache:"no-store",...(payload?{headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}:{})});
  } catch {
    throw Error("The local dashboard server could not be reached. Your change has not been confirmed.");
  }
  if(response.status===404) throw Error("This dashboard server version cannot save portfolios yet. Browser data remains unchanged.");
  let envelope;
  try {envelope=await response.json();}
  catch {throw Error("The local server did not return a portfolio response. Your change has not been confirmed.");}
  if(response.status===409){
    workspaceStatus="conflict";
    workspaceError="Another window changed the workspace. Nothing from this attempt was applied. Close this editor, reload the server workspace, and review your change before saving again.";
    showWorkspaceStatus();
    throw Error(workspaceError);
  }
  if(!response.ok) throw Error(typeof envelope?.error==="string" ? envelope.error : "The local server did not save the change.");
  if(!Number.isSafeInteger(envelope?.revision) || (envelope.state===null ? envelope.revision!==0 || method!=="GET" : envelope.revision<=0 || !validData(envelope.state))) {
    throw Error("The local server returned an invalid workspace. The open copy was not replaced.");
  }
  return envelope;
}
function showWorkspaceStatus() {
  const notice=document.querySelector("#workspace-status");
  if(!notice)return;
  notice.hidden=workspaceStatus!=="conflict" && !workspaceError && !workspacePending && !(workspaceStatus==="offline" && legacyWorkspace);
  notice.textContent=workspacePending ? "Saving to your Mac…" : workspaceError || (workspaceStatus==="offline" && legacyWorkspace ? "Read-only preview of the browser copy. The local server is unavailable." : "");
}
async function commitWorkspace(next, message="", base=workspaceRevision, initialize=false) {
  if(workspacePending) throw Error("A workspace change is already saving. Try again when it finishes.");
  if(workspaceStatus==="conflict" || base!==workspaceRevision) throw Error("This editor is based on an older workspace. Review the latest version before saving.");
  if(workspaceStatus!=="ready" && !(initialize && workspaceStatus==="uninitialized" && base===0)) throw Error("Open or initialize your local server workspace before saving.");
  if(!validData(next)) throw Error("The proposed portfolio data is not valid. Nothing was saved.");
  if(DEMO_MODE) {
    state=structuredClone(next);workspaceRevision+=1;
    if(message)notify(message+" (demo only, not saved)");
    return state;
  }
  workspacePending=true;workspaceError="";showWorkspaceStatus();
  try {
    const result=await workspaceApi("POST",{state:next,base_revision:base});
    if(result.revision<=base || result.state===null) throw Error("The local server did not confirm a new portfolio revision.");
    state=result.state;workspaceRevision=result.revision;workspaceStatus="ready";
    if(message)notify(message);
    return state;
  } catch(error) {
    workspaceError=error.message;
    throw error;
  } finally {workspacePending=false;showWorkspaceStatus();}
}
async function readServerWorkspace() {
  if(DEMO_MODE){render();return;}
  if(workspacePending)return;
  try {
    const result=await workspaceApi("GET");
    state=result.state ?? emptyWorkspace();
    workspaceRevision=result.revision;
    workspaceStatus=result.state===null?"uninitialized":"ready";
    workspaceError="";
  } catch(error) {
    workspaceError=error.message;
    if(workspaceRevision===0) {workspaceStatus="offline";if(legacyWorkspace)state=structuredClone(legacyWorkspace);}
  }
  render();
}
function newWorkspaceIntro() {
  const status=workspaceStatus==="uninitialized"?'<h1>Set up your portfolio</h1>'+
    '<div class="demo-callout"><div class="demo-callout-text"><span class="recommended-badge">'+icon("spark")+'Recommended</span>'+
    '<h2>New here? Try the Demo first</h2><p>Explore a complete, filled-in portfolio across every section. Nothing you do in the Demo is saved.</p></div>'+
    '<a class="button demo-cta" href="'+DEMO_URL+'">'+icon("eye")+'View the Demo<span class="demo-arrow" aria-hidden="true">→</span></a></div>'+
    '<p class="setup-lead">When you’re ready, start your own portfolio from an old résumé or from scratch, or restore a backup.</p>'+
    (legacyWorkspace?'<p>This browser’s existing copy: '+workspaceCounts(legacyWorkspace)+'. Check these counts before importing. The original browser data will stay in place.</p>'+
      btn("Review browser import","initialize-from-browser",{variant:"primary"}):'')+
    '<div class="button-group">'+btn("Start a New Portfolio","new-portfolio",{variant:"primary",symbol:"plus"})+btn("Manage data / restore backup","data")+'</div>'+
    '<p class="privacy-note">'+icon("lock")+'<span><strong>All your data stays on this computer.</strong> Your portfolio is saved by the local server on this machine and is never uploaded to the internet. The dashboard only goes online when you choose to, such as importing a job posting from a link or using optional AI features with your own API key.</span></p>':
    workspaceStatus==="loading"?'<p>Opening your local workspace…</p>':
    '<p>Open the Career Portfolio Dashboard server on your Mac. This dashboard won’t write to browser storage as a fallback.</p>'+
    '<div class="button-group">'+btn("Retry connection","reload-workspace")+(legacyRaw!==null?btn("Export browser copy","export-legacy-workspace"):"")+'</div>';
  return '<section class="panel workspace-intro">'+status+'</section>';
}
function workspaceCounts(copy) {
  return copy.roles.length+" experience · "+copy.achievements.length+" achievements · "+copy.skills.length+" skills · "+
    savedResumeRecords(copy).length+" résumés · "+copy.resumes.filter(item=>item.kind==="cover-letter").length+" cover letters · "+(copy.interestedRoles?.length ?? 0)+" saved jobs";
}
function setupWorkspace(useLegacy) {
  if(workspaceStatus!=="uninitialized" || (useLegacy && !legacyWorkspace))return;
  const candidate=useLegacy?structuredClone(legacyWorkspace):emptyWorkspace();
  confirmDelete(useLegacy?"Import this browser’s portfolio?":"Start with a blank portfolio?",
    useLegacy?"This creates the server workspace using this browser copy: "+workspaceCounts(candidate)+". Other browser copies are not merged; this browser’s original stays intact.":
      "Every section starts empty so you can add your own experience, achievements and skills. To see a filled-in example, open Demo in the sidebar. If you have a backup, cancel and use Manage data to restore it instead.",async ()=>{
    try {await commitWorkspace(candidate,"Local workspace created",0,true);dialog.close();render();}
    catch(error){notify(error.message);}
  });
}
// Start a New Portfolio: import an old résumé (parsed locally) or start from scratch.
async function startPortfolio(candidate, message) {
  if (workspaceStatus!=="uninitialized") { if (dialog.open) dialog.close(); return; }
  try { await commitWorkspace(candidate,message,0,true); if (dialog.open) dialog.close(); go("overview"); }
  catch(error) { notify(error.message); }
}
function newPortfolioDialog() {
  modal("Start a new portfolio",'<div class="dialog-body new-portfolio">'+
    '<form id="import-resume-form" class="new-portfolio-option"><h3>'+icon("upload")+'Upload an old résumé</h3>'+
      '<p>We read your résumé on this computer and turn it into roles, achievements, skills and profile details. You review everything before it is saved.</p>'+
      '<label class="field"><span>Résumé file</span><input type="file" name="resumeFile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" required></label>'+
      '<p class="muted">PDF, DOCX, or TXT · Up to 2 MB. Scanned images can’t be read.</p>'+
      '<p class="job-error" id="import-resume-error" role="alert" hidden></p>'+
      '<button class="button primary" type="submit">'+icon("upload")+'Read résumé</button></form>'+
    '<div class="new-portfolio-option"><h3>'+icon("plus")+'Start from scratch</h3>'+
      '<p>Begin with an empty portfolio and add your experience, achievements and skills yourself.</p>'+
      btn("Start from scratch","new-portfolio-scratch")+'</div>'+
    '</div>');
  const form=document.querySelector("#import-resume-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent="Reading résumé…";
    try {
      const file=form.elements.resumeFile.files[0];
      const attachment=await readDocumentAttachment(file);
      const text=await resumeImportText(attachment);
      if (!text.trim()) throw Error("No readable text was found in this file. Try a PDF or DOCX exported from a word processor, or start from scratch.");
      importResumePreview(parseResumeText(text),attachment,file.name);
    } catch(error) {
      if (!form.isConnected) return;
      const warning=form.querySelector("#import-resume-error");warning.textContent=error.message;warning.hidden=false;
      button.disabled=false;button.innerHTML=icon("upload")+"Read résumé";
    }
  });
}
function importResumePreview(parsed,attachment,fileName) {
  const byRole=role=>parsed.achievements.filter(item=>item.role===role.id);
  const count=(n,word)=>n+" "+word+(n===1?"":"s");
  const roles=parsed.roles.length?'<ul class="import-roles">'+parsed.roles.map(role=>'<li><strong>'+e(role.title)+'</strong>'+
      (role.company||role.dates?'<span>'+e([role.company,role.dates].filter(Boolean).join(" · "))+'</span>':"")+
      '<small>'+count(byRole(role).length,"achievement")+'</small></li>').join("")+'</ul>':
    '<p class="muted">No roles were recognized. You can add them after the portfolio is created.</p>';
  modal("Review your résumé",'<form id="import-confirm-form" class="dialog-body form-grid">'+
    '<p>Here is what we found in <strong>'+e(fileName)+'</strong>. You can edit everything after the portfolio is created.</p>'+
    '<div class="import-summary">'+
      '<div><span>Name</span><strong>'+e(parsed.profile.name||"Not found")+'</strong></div>'+
      '<div><span>Contact</span><strong>'+e(parsed.profile.contact||"Not found")+'</strong></div>'+
      '<div><span>Found</span><strong>'+count(parsed.roles.length,"role")+' · '+count(parsed.achievements.length,"achievement")+' · '+count(parsed.skills.length,"skill")+'</strong></div>'+
    '</div>'+roles+
    '<p class="muted">Imported achievements keep your original wording. Open each one to add a date and complete X (outcome), Y (measurement) and Z (approach) to make it résumé-ready.</p>'+
    '<label class="check-field"><input type="checkbox" name="keepFile" checked> Also keep the original file in Saved résumés</label>'+
    '<div class="dialog-actions">'+btn("Back","new-portfolio")+'<button class="button primary" type="submit">Create portfolio</button></div></form>');
  const form=document.querySelector("#import-confirm-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const now=new Date().toISOString();
    const upload={id:uid(),name:fileName.replace(/\.[^.]+$/,"")||"Original résumé",target:"",kind:"upload",added:now,updated:now,
      description:"Original résumé used to start this portfolio.",summary:"",roles:[],achievements:[],skills:[],attachment};
    const candidate={...emptyWorkspace(),profile:{...emptyWorkspace().profile,...parsed.profile},roles:parsed.roles,
      achievements:parsed.achievements,skills:parsed.skills,resumes:form.elements.keepFile.checked && validResumeAttachment(attachment)?[upload]:[]};
    await startPortfolio(candidate,"Portfolio created from your résumé");
  });
}
function notify(message) {
  toast.innerHTML = icon("check") + '<span>' + e(message) + '</span>';
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidden = true, 4200);
}
function view() {
  const hash = location.hash.slice(1);
  if (hash === "search") return "roles"; // Preserve existing search bookmarks.
  if (hash.startsWith("achievement/")) return "achievement";
  return Object.hasOwn(titles, hash) ? hash : "overview";
}
function go(name) {
  if (view() !== name) location.hash = name;
  else render();
}
const btn = (label, action, {variant="",symbol="",id=""} = {}) =>
  '<button type="button" class="button '+variant+'" data-action="'+action+'"'+(id?' data-id="'+e(id)+'"':"")+'>'+(symbol?icon(symbol):"")+e(label)+'</button>';
const navBtn = (label, href, variant="", symbol="") => '<a class="button '+variant+'" href="#'+href+'">'+(symbol?icon(symbol):"")+e(label)+'</a>';
const tag = (label, tone="") => '<span class="tag '+tone+'">'+e(label)+'</span>';
const empty = (title, description) => '<div class="empty">'+icon("file")+'<strong>'+e(title)+'</strong><p>'+e(description)+'</p></div>';
const head = (title, sub, action="") => '<div class="page-head"><div><h1>'+e(title)+'</h1>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>'+action+'</div>';
const sectionTitle = (title, sub, action="") => '<div class="section-head"><div><h2>'+e(title)+'</h2>'+(sub?'<p>'+e(sub)+'</p>':"")+'</div>'+action+'</div>';
const badge = category => tag(category, category==='Lab & Infra'?'lab-infra':categories.includes(category) ? category.toLowerCase() : "");
const roleById = id => state.roles.find(role => role.id === id);
const find = (key,id) => state[key].find(item => item.id === id);
const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const dateDisplay = value => new Date(value).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});

function overviewNextStep(ready) {
  if (!state.profile.name.trim() || !state.profile.contact.trim()) {
    return ["Complete your résumé profile", "Add your name and contact details once so they are ready when you build a résumé.", btn("Edit profile","profile",{variant:"quiet"})];
  }
  if (!state.roles.length) return ["Add your first experience","Start with a job or project you want to include in your portfolio.",navBtn("Go to Experience","experience","quiet")];
  if (!ready) return state.achievements.length
    ? ["Get an achievement résumé-ready","Complete one existing achievement so you can use it in your résumé.",navBtn("Review achievements","achievements","quiet")]
    : ["Add your first achievement","Record an outcome from your experience so you have evidence to use in your résumé.",navBtn("Go to Achievements","achievements","quiet")];
  if (!savedResumeRecords().length) return ["Build your first résumé","You have an achievement ready. Tailor it to a role that interests you.",btn("Open résumé builder","new-resume",{variant:"quiet"})];
  if (!interestedRoles().length) return ["Save a job you want to review","Keep its posting and your notes together in one place.",navBtn("Go to Roles","roles","quiet")];
  return ["Tailor a résumé for a saved job","Pick a saved job and review which of your achievements best fit the role.",navBtn("View saved jobs","roles","quiet")];
}

function overview() {
  const current = state.roles.find(role => role.current) ?? state.roles[0];
  const ready = state.achievements.filter(eligibleAchievement).length;
  const [nextTitle,nextText,nextAction] = overviewNextStep(ready);
  const metrics = [
    ["Experience",state.roles.length,"Career roles","brief","experience"],
    ["Achievements",state.achievements.length,ready+" ready for résumé","award","achievements"],
    ["Skills",state.skills.length,"Areas of expertise","tag","skills"],
    ["Saved résumés",savedResumeRecords().length,"Tailored versions","file","saved"]
  ];
  const rolePreview = state.roles.slice(0,2);
  const orderedSkills = sortedSkills();
  const skillCategories = skillCategoryNames();
  const pageHead =
    '<div class="page-head"><div><h1>Overview</h1>' +
    '<p>Organize your career and assemble tailored résumés. All your data stays on this computer.</p></div></div>';
  const skillPreview = skillCategories.map(category=>{
    const group=orderedSkills.filter(skill=>skillCategory(skill)===category);
    return '<section class="skill-category" aria-label="'+e(category)+' skills">' +
      '<div class="skill-category-heading"><h2>'+e(category)+'</h2><span>'+group.length+' skills</span></div>' +
      '<div class="skill-grid-inner">'+group.map(skill=>{
        const index=orderedSkills.indexOf(skill)+1;
        return '<article class="skill"><span class="saved-number" aria-label="Skill '+index+' of '+orderedSkills.length+'">'+index+'</span>' +
          '<div class="skill-content">'+skillAddedDate(skill)+'<strong>'+e(skill.name)+'</strong>'+badge(skillCategory(skill))+'</div>' +
          btn("Edit","edit-skill",{variant:"quiet",id:skill.id})+'</article>';
      }).join("")+'</div></section>';
  }).join("");
  return pageHead +
    (current?'<section class="hero"><div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><span class="orbit-track"><span class="orbit-point"></span></span><span class="orbit-track tilted"><span class="orbit-point"></span></span></div><div class="hero-content"><div class="hero-label">'+icon("brief")+(current.current?'CURRENT ROLE':'EXPERIENCE')+'</div>'+(state.profile.name.trim()?'<p class="hero-name">'+e(state.profile.name.trim())+'</p>':'')+'<h2>'+e(current.title)+'</h2><p>'+[current.company,current.location,current.dates].filter(Boolean).map(e).join(' <span>·</span> ')+'</p>'+navBtn("View experience","experience","hero-button")+'</div></section>':'')+
    '<div class="overview-paths" aria-label="Choose where to start">'+
      '<section class="panel overview-path"><div><h2>Build a résumé</h2><p>Turn your experience and achievements into a tailored résumé.</p></div>'+btn("Build a résumé","new-resume",{variant:"primary",symbol:"file"})+'</section>'+
      '<section class="panel overview-path"><div><h2>Save a job</h2><p>Keep a posting and your notes together in Saved jobs.</p></div>'+navBtn("Save a job","roles","","brief")+'</section>'+
    '</div><section class="panel overview-next" aria-label="Recommended next step"><div><span>Recommended next step</span><h2>'+e(nextTitle)+'</h2><p>'+e(nextText)+'</p></div>'+nextAction+'</section>'+
    '<div class="metrics">'+metrics.map(([label,count,sub,symbol,link])=>'<a href="#'+link+'" class="metric"><div class="metric-top"><span class="metric-icon">'+icon(symbol)+'</span><span>'+e(label)+'</span></div><strong>'+count+'</strong><small>'+e(sub)+'</small></a>').join("")+'</div>'+
    sectionTitle("Experience","Manage your work experience and the achievements attached to each.",btn("Add Work Experience","edit-role",{variant:"primary",symbol:"plus"}))+
    '<div class="role-list">'+(rolePreview.length?rolePreview.map(role=>'<article class="panel role-card"><span class="metric-icon">'+icon("brief")+'</span><div><p class="role-company">'+e(role.company)+(role.current?tag("Current","wireless"):"")+'</p><h2>'+e(role.title)+'</h2><p>'+[role.dates,role.location].filter(Boolean).map(e).join(" · ")+'</p><button class="plain inline-link" data-action="role-achievements" data-id="'+e(role.id)+'">'+state.achievements.filter(item=>item.role===role.id).length+' achievements</button></div>'+btn("Edit","edit-role",{id:role.id})+'</article>').join(""):empty("No experience yet","Add an experience to organize your work history."))+'</div>'+
    sectionTitle("Skills",state.skills.length+" skills · "+skillCategoryNames().length+" categories",btn("Add skill","edit-skill",{variant:"primary",symbol:"plus"}))+
    '<div class="skill-grid">'+(skillPreview || '<div class="empty">Add skills to describe your areas of expertise.</div>')+'</div>';
}
function sortAchievementTable(items) {
  const value = item => {
    if (achievementSort.key === "experience") {
      const role = roleById(item.role);
      return role ? role.title + " " + role.company : "";
    }
    if (achievementSort.key === "impact") return item.measurement || item.metric || "";
    if (achievementSort.key === "readiness") return eligibilityLabel(item);
    return item[achievementSort.key] || "";
  };
  return [...items].sort((first,second) => {
    const a = String(value(first)).trim();
    const b = String(value(second)).trim();
    if (!a) return b ? 1 : 0;
    if (!b) return -1;
    const comparison = a.localeCompare(b,undefined,{numeric:true,sensitivity:"base"});
    return achievementSort.direction === "asc" ? comparison : -comparison;
  });
}
function achievementTable(items) {
  if (!items.length) return empty("No achievements found","Try another search or add an achievement.");
  const headings = achievementColumns.map(([key,label]) => {
    const active = achievementSort.key === key;
    const direction = achievementSort.direction === "asc" ? "ascending" : "descending";
    const next = active && achievementSort.direction === "asc" ? "descending" : key === "date" && !active ? "descending" : "ascending";
    return (key === "source" ? '<th scope="col"><span class="sr-only">Edit</span></th>' : "")+
      '<th scope="col" aria-sort="'+(active ? direction : "none")+'"><button type="button" class="sort-heading" data-action="sort-achievements" data-id="'+key+'" aria-label="Sort '+label+' '+next+'">'+label+
      '<span class="sort-indicator" aria-hidden="true"><span class="sort-up"></span><span class="sort-down"></span></span></button></th>';
  }).join("");
  return '<div class="table-wrap"><table><thead><tr><th scope="col" class="achievement-number" aria-label="Number">No.</th>'+headings+'</tr></thead><tbody>'+
    sortAchievementTable(items).map((item,index)=>'<tr><td class="achievement-number">'+(index+1)+'</td><td><button class="plain row-title" data-action="edit-achievement" data-id="'+e(item.id)+'">'+e(item.title)+'</button></td><td class="achievement-date">'+e(achievementDateLabel(item))+'</td><td class="achievement-experience">'+(roleById(item.role) ? '<strong>'+e(roleById(item.role).title)+'</strong><small>'+e(roleById(item.role).company)+'</small>' : '<span class="muted">Select an experience</span>')+'</td><td>'+badge(item.category)+'</td><td class="achievement-impact">'+e(item.measurement || item.metric || "—")+'</td><td>'+tag(eligibilityLabel(item),eligibleAchievement(item)?"wireless":"review")+'</td><td>'+btn("Edit","edit-achievement",{variant:"quiet",id:item.id})+'</td><td class="achievement-source">'+e(item.source?.trim() || "")+'</td></tr>').join("")+'</tbody></table></div>';
}
function experience() {
  return head("Experience","Manage your work experience and the achievements attached to each.",btn("Add Work Experience","edit-role",{variant:"primary",symbol:"plus"}))+
    '<div class="role-list">'+(state.roles.length?state.roles.map(role=>'<article class="panel role-card"><span class="metric-icon">'+icon("brief")+'</span><div><p class="role-company">'+e(role.company)+(role.current?tag("Current","wireless"):"")+'</p><h2>'+e(role.title)+'</h2><p>'+[role.dates,role.location].filter(Boolean).map(e).join(" · ")+'</p><button class="plain inline-link" data-action="role-achievements" data-id="'+e(role.id)+'">'+state.achievements.filter(item=>item.role===role.id).length+' achievements</button></div>'+btn("Edit","edit-role",{id:role.id})+'</article>').join(""):empty("No experience yet","Add an experience to organize your work history."))+'</div>';
}
function filters(viewName) {
  const placeholder = viewName === "skills" ? "Search skills" : "Search achievements";
  const roleFilter = collectionFilter.role ? btn("Clear role filter", "clear-role-filter") : "";
  const filterCategories=viewName==='skills'?skillCategoryNames():categories;
  return '<div class="filters"><label class="input-icon">'+icon("search")+'<input type="search" id="collection-search" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+e(collectionFilter.query)+'"></label><label><span class="sr-only">Category</span><select id="collection-category"><option value="">All categories</option>'+filterCategories.map(category=>'<option'+(category===collectionFilter.category?" selected":"")+'>'+e(category)+'</option>').join("")+'</select></label>'+roleFilter+'</div>';
}
function skillCategory(skill) {return skill.category.trim() || 'Other';}
function skillCategoryNames(items=state.skills) {
  return [...new Set(items.map(skillCategory))].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));
}
function sortedSkills() {
  return state.skills.slice().sort((a,b)=>skillCategory(a).localeCompare(skillCategory(b),'en',{sensitivity:'base'}) || a.name.localeCompare(b.name,'en',{sensitivity:'base',numeric:true}) || a.id.localeCompare(b.id));
}
function skillAddedDate(skill) {
  const value=[skill.added_at,skill.added,skill.created_at].find(value=>typeof value==='string' && value.trim() && Number.isFinite(Date.parse(value)));
  return value?'<time class="saved-date" datetime="'+e(value)+'">Added '+e(dateDisplay(value))+'</time>':'<span class="saved-date">Added date not recorded</span>';
}
function skillsResults(items) {
  const ordered=sortedSkills();
  const selected=new Set(items.map(skill=>skill.id));
  return '<div class="skill-categories">'+skillCategoryNames(items).map(category=>{
    const group=ordered.filter(skill=>selected.has(skill.id) && skillCategory(skill)===category);
    return '<section class="skill-category" aria-label="'+e(category)+' skills"><div class="skill-category-heading"><h2>'+e(category)+'</h2><span class="muted">'+group.length+' skill'+(group.length===1?'':'s')+'</span></div><div class="skill-grid">'+group.map(skill=>
      '<article class="skill"><span class="saved-number" aria-label="Skill '+(ordered.indexOf(skill)+1)+' of '+ordered.length+'">'+(ordered.indexOf(skill)+1)+'</span><div class="skill-content">'+skillAddedDate(skill)+'<strong>'+e(skill.name)+'</strong>'+badge(skillCategory(skill))+'</div>'+btn('Edit','edit-skill',{variant:'quiet',id:skill.id})+'</article>').join('')+'</div></section>';
  }).join('')+'</div>';
}
function collectionResults(name) {
  const query = collectionFilter.query.toLowerCase().trim();
  const items = state[name].filter(item=> (!collectionFilter.role || item.role===collectionFilter.role) &&
    (!collectionFilter.category || (name==='skills'?skillCategory(item):item.category)===collectionFilter.category) &&
    [item.title,item.name,item.detail,item.metric,item.date,item.outcome,item.measurement,item.approach,item.source,item.category,roleById(item.role)?.company,roleById(item.role)?.title].filter(Boolean).join(" ").toLowerCase().includes(query));
  if (name === "achievements") return achievementTable(items);
  if (!items.length) return empty("No skills found","Try another search or add a skill.");
  return skillsResults(items);
}
function collection(name) {
  if (collectionFilter.view !== name) collectionFilter = {view:name,query:"",category:""};
  const skill = name === "skills";
  return head(titles[name],skill?state.skills.length+' skills · '+skillCategoryNames().length+' categories':"Choose a parent experience, add a date, and complete X (outcome), Y (measurement), and Z (approach) to make an achievement eligible for a résumé.",btn(skill?"Add skill":"Add achievement",skill?"edit-skill":"edit-achievement",{variant:"primary",symbol:"plus"})) +
    '<section class="panel">'+filters(name)+'<div id="collection-results">'+collectionResults(name)+'</div></section>';
}
function newDraft() {
  return {
    id:null,name:"",target:"",description:"",summary:state.profile.summary,
    roles:state.roles.map(item=>item.id),
    achievements:state.roles.flatMap(role=>sortAchievements(state.achievements.filter(item=>item.role===role.id&&eligibleAchievement(item))).slice(0,2).map(item=>item.id)),
    skills:state.skills.slice(0,8).map(item=>item.id),
    supporting:[]
  };
}
function builder() {
  draft ??= newDraft();
  const blockedCount = itemsFor("achievements").filter(item =>
    draft.achievements.includes(item.id) && !eligibleAchievement(item)
  ).length;
  const eligibilityNotice = blockedCount ? '<p class="eligibility-notice" role="status">'+blockedCount+
    ' previously selected achievement(s) need a parent experience, date, XYZ details, or review. Complete them to include them in the preview and exported résumé.</p>' : "";
  return head("Résumé builder","Choose your content and see how the résumé reads as you edit.",
      '<div class="button-group">'+btn("Save draft","save-resume",{symbol:"file"})+btn("Upload résumé","upload-resume",{symbol:"upload"})+btn("Print / Save PDF","print",{variant:"primary",symbol:"download"})+'</div>') +
    eligibilityNotice+'<div class="studio"><div class="studio-controls"><div id="ats-builder-summary">'+atsBuilderSummary(draft)+'</div>'+
    '<section class="panel editor-panel">'+sectionTitle("Target role","Use a job description to suggest relevant achievements.")+
    '<div class="form-grid">'+field("Draft name","name",draft.name,{draft:true,placeholder:"e.g., Engineering leadership résumé"})+
    field("Target job title","target",draft.target,{draft:true,placeholder:"e.g., Director of Quality Engineering"})+
    field("Job description","description",draft.description,{draft:true,area:true,placeholder:"Paste the job description here"})+
    btn("Suggest achievements","suggest",{symbol:"spark"})+
    field("Professional summary","summary",draft.summary,{draft:true,area:true})+'</div></section>'+
    '<section class="panel editor-panel">'+sectionTitle("Experience and achievements","Select achievements linked to an experience with a date, complete XYZ details, and cleared review.")+
    '<div id="resume-options">'+resumeOptions()+'</div></section>'+
    '<section class="panel editor-panel">'+sectionTitle("Skills","Select the capabilities relevant to this role.")+
    '<div class="check-list">'+itemsFor("skills").map(skill=>check("skills",skill.id,skill.name,draft.skills)).join("")+'</div></section>'+
    supportingDocumentsPanel()+'</div>'+
    '<section class="preview-column"><div class="preview-head"><div><h2>Live preview</h2><p>Updates as you edit</p></div>'+tag("US Letter")+'</div><div class="preview-body" id="preview">'+resumePaper()+'</div></section></div>';
}
function check(key,id,label,selected,extra="",disabled=false) {
  return '<label class="choice"><input type="checkbox" data-choice="'+key+'" value="'+e(id)+'"'+
    (selected.includes(id) && !disabled ? " checked" : "")+(disabled ? " disabled" : "")+
    '><span>'+e(label)+'</span>'+extra+'</label>';
}
function resumeOptions() {
  return itemsFor("roles").map(role=>'<div class="resume-role">'+check("roles",role.id,role.company+" · "+role.title,draft.roles)+
    (draft.roles.includes(role.id)?'<div class="check-list indent">'+sortAchievements(itemsFor("achievements").filter(item=>item.role===role.id)).map(item=>
      '<div class="achievement-option">'+check("achievements",item.id,item.title+" · "+achievementDateLabel(item),draft.achievements,
        tag(eligibilityLabel(item),eligibleAchievement(item)?"wireless":"review"),!eligibleAchievement(item))+
      (!eligibleAchievement(item) ? btn("Complete details","edit-achievement",{variant:"quiet",id:item.id}) : "")+'</div>'
    ).join("")+'</div>':"")+'</div>').join("") ||
    '<p class="muted">Add a role in Experience to include it here.</p>';
}
function resumePaper(record=draft) {
  const profile = record.snapshot?.profile ?? state.profile;
  const selectedRoles = itemsFor("roles",record).filter(role=>record.roles.includes(role.id));
  const skills = itemsFor("skills",record).filter(skill=>record.skills.includes(skill.id));
  const competencies = record.competencies ?? [];
  const competencyHtml = competencies.length ? '<section><h3>Core Competencies &amp; Technical Domain Expertise</h3><table class="competency-table"><thead><tr><th>Domain</th><th>Key Capabilities &amp; Technologies</th></tr></thead><tbody>'+competencies.map(item=>'<tr><td>'+e(item.domain)+'</td><td>'+e(item.capabilities)+'</td></tr>').join("")+'</tbody></table></section>' : "";
  const experienceHtml = selectedRoles.map(role=>{
    const bullets = sortAchievements(itemsFor("achievements",record).filter(item=>item.role===role.id&&record.achievements.includes(item.id)&&eligibleAchievement(item)));
    return '<div class="paper-role"><h3>'+e(role.title)+'</h3><div class="paper-company"><strong>'+e(role.company)+'</strong><span>'+e(role.dates)+'</span></div>'+
      (bullets.length?'<ul>'+bullets.map(item=>'<li>'+e(achievementBullet(item))+'</li>').join("")+'</ul>':"")+'</div>';
  }).join("");
  const recognitionHtml = record.recognition?.length ? '<section><h3>Leadership, Recognition &amp; Innovation</h3><ul>'+record.recognition.map(item=>'<li><strong>'+e(item.label)+':</strong> '+e(item.detail)+'</li>').join("")+'</ul></section>' : "";
  return '<article class="paper"><header><h2>'+e(profile.name)+'</h2>'+
    (record.target?'<p class="paper-target">'+e(record.target)+'</p>':"")+(profile.contact?'<p>'+e(profile.contact)+'</p>':"")+'</header>'+
    (record.summary.trim()?'<section><h3>Professional Summary</h3><p>'+e(record.summary)+'</p></section>':"")+
    competencyHtml+
    (experienceHtml?'<section><h3>Experience</h3>'+experienceHtml+'</section>':"")+
    (!competencies.length && skills.length?'<section><h3>Skills</h3><p>'+skills.map(item=>e(item.name)).join(" · ")+'</p></section>':"")+
    (profile.education.trim()?'<section><h3>Education</h3><p>'+e(profile.education)+'</p></section>':"")+recognitionHtml+'</article>';
}
function saved() {
  return head("Saved résumés",savedResumeRecords().length+' résumé'+(savedResumeRecords().length===1?"":"s")+' · Most recently added first.',
    '<div class="button-group">'+btn("Upload résumé","upload-resume",{symbol:"upload"})+btn("New résumé","new-resume",{variant:"primary",symbol:"plus"})+'</div>')+
    applicationDocumentTabs('saved')+'<section class="panel">'+(savedResumeRecords().length?sortedSavedResumes().map((item,index)=>
    '<div class="saved-row"><span class="saved-number" aria-label="Résumé '+(index+1)+' of '+savedResumeRecords().length+'">'+(index+1)+'</span><div class="saved-content">'+
    '<time class="saved-date" datetime="'+e(item.added || item.updated)+'">Added '+e(dateDisplay(item.added || item.updated))+'</time><h2>'+e(item.name)+'</h2><p>'+e(item.target || "General résumé")+'</p>'+
    '<small class="saved-kind">'+(item.kind==="upload"?e(item.attachment.name)+' · Uploaded file':"Editable builder draft")+'</small></div>'+
    '<div class="button-group">'+btn("Open","open-resume",{id:item.id})+btn("Duplicate","duplicate-resume",{variant:"quiet",id:item.id})+btn("Delete","delete-resume",{variant:"quiet",id:item.id})+'</div>'+atsSummary(item)+'</div>').join(""):empty("No saved résumés yet","Upload a résumé or create one in the builder and save it here."))+'</section>';
}
function applicationDocumentTabs(current) {
  return '<nav class="document-tabs button-group" aria-label="Application documents">'+[['saved','Saved résumés'],['cover-letters','Cover letters']].map(([route,label])=>
    '<a class="button'+(current===route?' primary':'')+'" href="#'+route+'"'+(current===route?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
}
function sortedSavedResumes() {
  return savedResumeRecords().slice().reverse().sort((a,b)=>Date.parse(b.added || b.updated)-Date.parse(a.added || a.updated));
}
function validResumeAttachment(file) {
  return file && typeof file.name==="string" && Object.values(resumeFileTypes).includes(file.type) &&
    Number.isInteger(file.size) && file.size>0 && file.size<=resumeFileLimit && typeof file.data==="string" &&
    file.data.startsWith('data:'+file.type+';base64,') &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(file.data.split(',')[1] || "") &&
    file.data.split(',')[1].length===Math.ceil(file.size/3)*4;
}
function validSupportingDocuments(list){
  if(list===undefined||list===null) return true;
  return Array.isArray(list) && list.every(item =>
    typeof item.id==="string" && item.id.trim().length>0 &&
    (item.title===undefined||typeof item.title==="string") &&
    (item.added===undefined||typeof item.added==="string") &&
    validResumeAttachment(item));
}
async function storeResume(item,message,base=workspaceRevision) {
  const resumes=[...state.resumes.filter(saved=>saved.id!==item.id),item];
  try {await commitWorkspace({...state,resumes},message,base);}
  catch(error){throw Error("Could not save the résumé. "+error.message);}
}
async function readDocumentAttachment(file) {
  if (!file || !file.size) throw Error("Choose a file that is not empty.");
  const extension=file.name.split('.').pop().toLowerCase();
  const type=resumeFileTypes[extension];
  if (!type) throw Error("Choose a PDF, DOCX, or TXT file.");
  if (file.size>resumeFileLimit) throw Error("Choose a file no larger than 2 MB.");
  const bytes=new Uint8Array(await file.arrayBuffer());
  if (extension==="pdf" && String.fromCharCode(...bytes.slice(0,5))!=="%PDF-") throw Error("This file does not appear to be a PDF.");
  if (extension==="docx" && (bytes[0]!==80 || bytes[1]!==75 || bytes[2]!==3 || bytes[3]!==4)) throw Error("This file does not appear to be a DOCX document.");
  const data=await new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("The file could not be read. Please try again."));
    reader.readAsDataURL(new Blob([bytes],{type}));
  });
  return {name:file.name,type,size:file.size,data};
}
async function uploadResumeFile(file,name,target,description="") {
  const attachment=await readDocumentAttachment(file);
  const now=new Date().toISOString();
  const item={id:uid(),name:name.trim() || file.name.replace(/\.[^.]+$/,""),target:target.trim(),kind:"upload",added:now,updated:now,
    description:description.trim(),summary:"",roles:[],achievements:[],skills:[],attachment};
  if (!validResumeAttachment(item.attachment)) throw Error("The file could not be saved. Please try again.");
  await storeResume(item,"Résumé uploaded");return item;
}
function uploadResume() {
  modal("Upload résumé",'<form id="resume-upload-form" class="dialog-body form-grid">'+
    '<label class="field"><span>Résumé file</span><input type="file" name="resumeFile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" required></label>'+
    '<p class="muted">PDF, DOCX, or TXT · Up to 2 MB per file. Your original file is saved for viewing and download.</p>'+
    field("Résumé title (optional)","name","",{placeholder:"Uses the filename if left blank"})+
    field("Target role (optional)","target","",{placeholder:"e.g., Engineering Manager"})+
    '<p class="job-error" id="resume-upload-error" role="alert" hidden></p><div class="dialog-actions">'+btn("Cancel","close")+
    '<button class="button primary" type="submit">Upload résumé</button></div></form>');
  const form=document.querySelector("#resume-upload-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent="Uploading…";
    try {
      const item=await uploadResumeFile(form.elements.resumeFile.files[0],form.elements.name.value,form.elements.target.value);
      if (form.isConnected) {dialog.close();render();openAtsReview(item.id);}
    } catch(error) {
      const warning=form.querySelector("#resume-upload-error");warning.textContent=error.message;warning.hidden=false;
    } finally {button.disabled=false;button.textContent="Upload résumé";}
  });
}
function attachmentBytes(attachment){return Uint8Array.from(atob(attachment.data.split(',')[1]),char=>char.charCodeAt(0));}
function attachmentUrl(attachment){return URL.createObjectURL(new Blob([attachmentBytes(attachment)],{type:attachment.type}));}
function attachmentPreview(attachment,url,title,page=1) {
  const safePage=Math.max(1,Math.min(20,Number.isInteger(page)?page:1));
  return attachment.type==="text/plain"?'<pre class="uploaded-resume-text">'+e(new TextDecoder().decode(attachmentBytes(attachment)))+'</pre>':
    attachment.type==="application/pdf"?'<iframe class="uploaded-resume-preview" title="'+e(title)+'" src="'+e(url)+'#page='+safePage+'"></iframe>':
    '<p>Download the original DOCX to view or edit it in your document app.</p>';
}
function openUploadedResume(item,page=1) {
  const attachment=item.attachment;
  if (!validResumeAttachment(attachment)) {notify("This résumé file is unavailable. Please upload it again.");return;}
  const url=attachmentUrl(attachment);
  modal(item.name,'<div class="dialog-body form-grid"><p>'+e(attachment.name)+' · Uploaded '+e(dateDisplay(item.added || item.updated))+'</p>'+
    attachmentPreview(attachment,url,"Résumé PDF preview",page)+
    '<p class="muted">This is your original file. Use New résumé to create a separate, editable builder draft.</p>'+
    '<a class="button primary" href="'+e(url)+'" download="'+e(attachment.name)+'">Download original</a></div>');
  dialog.addEventListener("close",()=>URL.revokeObjectURL(url),{once:true});
}
function supportingDocuments(record=draft){return record?.supporting ?? [];}
function fileSizeLabel(size){
  if(!Number.isFinite(size)||size<=0) return "";
  return size>=1048576?(size/1048576).toFixed(1)+" MB":Math.max(1,Math.round(size/1024))+" KB";
}
function supportingDocumentsPanel(){
  const documents=supportingDocuments();
  return '<section class="panel editor-panel">'+sectionTitle("Supporting documents","Attach evidence such as a portfolio, reference letter, or certification to this résumé.",
    btn("Upload document","upload-supporting-document",{symbol:"upload"}))+
    (documents.length?'<div class="supporting-list">'+documents.map(item=>
      '<div class="supporting-item"><div><strong>'+e(item.title||item.name)+'</strong><small>'+e(item.name)+' · '+e(fileSizeLabel(item.size))+' · Added '+e(dateDisplay(item.added))+'</small></div>'+
      '<div class="button-group">'+btn("View","view-supporting-document",{variant:"quiet",id:item.id})+btn("Remove","remove-supporting-document",{variant:"quiet",id:item.id})+'</div></div>').join("")+'</div>':
      '<p class="muted">No supporting documents yet. Upload one to keep it with this résumé.</p>')+
    '<p class="supporting-note">Uploaded files stay on this computer and are saved with the résumé when you choose Save draft.</p></section>';
}
async function uploadSupportingDocumentFile(file,title="") {
  if(!draft) throw Error("Open the résumé builder before uploading a document.");
  const attachment=await readDocumentAttachment(file);
  if(!validResumeAttachment(attachment)) throw Error("The file could not be saved. Please try again.");
  const item={id:uid(),name:attachment.name,type:attachment.type,size:attachment.size,data:attachment.data,title:title.trim(),added:new Date().toISOString()};
  draft.supporting=[...supportingDocuments(),item];
  return item;
}
function uploadSupportingDocument(){
  if(!draft) return;
  modal("Upload supporting document",'<form id="supporting-upload-form" class="dialog-body form-grid">'+
    '<label class="field"><span>Document file</span><input type="file" name="documentFile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" required></label>'+
    '<p class="muted">PDF, DOCX, or TXT · Up to 2 MB per file. The file stays on this computer.</p>'+
    field("Title (optional)","title","",{placeholder:"Uses the filename if left blank"})+
    '<p class="job-error" id="supporting-upload-error" role="alert" hidden></p><div class="dialog-actions">'+btn("Cancel","close")+
    '<button class="button primary" type="submit">Upload document</button></div></form>');
  const form=document.querySelector("#supporting-upload-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent="Uploading…";
    try {
      await uploadSupportingDocumentFile(form.elements.documentFile.files[0],form.elements.title.value);
      if(form.isConnected){dialog.close();render();notify("Supporting document added. Save the résumé to keep it.");}
    } catch(error) {
      const warning=form.querySelector("#supporting-upload-error");warning.textContent=error.message;warning.hidden=false;
    } finally {
      if(button.isConnected){button.disabled=false;button.textContent="Upload document";}
    }
  });
}
function openSupportingDocument(id){
  const item=supportingDocuments().find(entry=>entry.id===id);
  if(!item||!validResumeAttachment(item)){notify("This document is unavailable. Please upload it again.");return;}
  const url=attachmentUrl(item);
  modal(item.title||item.name,'<div class="dialog-body form-grid"><p>'+e(item.name)+' · '+e(fileSizeLabel(item.size))+' · Added '+e(dateDisplay(item.added))+'</p>'+
    attachmentPreview(item,url,(item.title||item.name)+" preview")+
    '<p class="muted">This supporting document is stored with this résumé on your computer.</p>'+
    '<a class="button primary" href="'+e(url)+'" download="'+e(item.name)+'">Download original</a></div>');
  dialog.addEventListener("close",()=>URL.revokeObjectURL(url),{once:true});
}
function removeSupportingDocument(id){
  if(!draft) return;
  const item=supportingDocuments().find(entry=>entry.id===id);
  if(!item) return;
  confirmDelete("Remove supporting document?","This removes "+item.name+" from this résumé. Save the résumé to keep the change.",()=>{
    draft.supporting=supportingDocuments().filter(entry=>entry.id!==id);
    render();
  });
}
async function uploadAchievementAttachment(file) {
  if (!achievementEditorSession) return;
  const attachment=await readDocumentAttachment(file);
  if(!validResumeAttachment(attachment)) throw Error("The file could not be saved. Please try again.");
  const item={id:uid(),name:attachment.name,type:attachment.type,size:attachment.size,data:attachment.data,added:new Date().toISOString()};
  achievementEditorSession.values.attachment = item;
  render();
  notify("Document attached. Save the achievement to keep it.");
}
function uploadAchievementAttachmentDialog(){
  if(!achievementEditorSession) return;
  modal("Upload supporting document",'<form id="achievement-attachment-upload-form" class="dialog-body form-grid">'+
    '<label class="field"><span>Document file</span><input type="file" name="documentFile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" required></label>'+
    '<p class="muted">PDF, DOCX, or TXT · Up to 2 MB per file. The file stays on this computer.</p>'+
    '<p class="job-error" id="achievement-attachment-upload-error" role="alert" hidden></p><div class="dialog-actions">'+btn("Cancel","close")+
    '<button class="button primary" type="submit">Upload document</button></div></form>');
  const form=document.querySelector("#achievement-attachment-upload-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent="Uploading…";
    try {
      await uploadAchievementAttachment(form.elements.documentFile.files[0]);
      if(form.isConnected) dialog.close();
    } catch(error) {
      const warning=form.querySelector("#achievement-attachment-upload-error");warning.textContent=error.message;warning.hidden=false;
    } finally {
      if(button.isConnected){button.disabled=false;button.textContent="Upload document";}
    }
  });
}
function openAchievementAttachment(id){
  if(!achievementEditorSession) return;
  const item=achievementEditorSession.values.attachment;
  if(!item||item.id!==id||!validResumeAttachment(item)){notify("This document is unavailable. Please upload it again.");return;}
  const url=attachmentUrl(item);
  modal(item.name,'<div class="dialog-body form-grid"><p>'+e(item.name)+' · '+e(fileSizeLabel(item.size))+' · Added '+e(dateDisplay(item.added))+'</p>'+
    attachmentPreview(item,url,item.name+" preview")+
    '<p class="muted">This document is attached to this achievement on your computer.</p>'+
    '<a class="button primary" href="'+e(url)+'" download="'+e(item.name)+'">Download original</a></div>');
  dialog.addEventListener("close",()=>URL.revokeObjectURL(url),{once:true});
}
function removeAchievementAttachment(id){
  if(!achievementEditorSession) return;
  const item=achievementEditorSession.values.attachment;
  if(!item||item.id!==id) return;
  confirmDelete("Remove attached document?","This removes "+item.name+" from this achievement. Save the achievement to keep the change.",()=>{
    delete achievementEditorSession.values.attachment;
    render();
  });
}
function render() {
  const name = view();
  document.querySelector("#crumb").textContent = titles[name];
  document.querySelector("#profile-name").textContent = state.profile.name;
  document.querySelector("#initials").textContent = state.profile.name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join("").toUpperCase();
  document.querySelectorAll("nav [data-view]").forEach(node=>(node.dataset.view===name || (name==="achievement" && node.dataset.view==="achievements"))?node.setAttribute("aria-current","page"):node.removeAttribute("aria-current"));
  const workspaceVisible=!browserWorkspaceReadable || workspaceRevision>0 || (workspaceStatus==="offline" && !!legacyWorkspace);
  main.innerHTML = '<p id="workspace-status" class="job-error" role="status" hidden></p>'+
    (workspaceVisible ? ({overview,experience,achievements:()=>collection("achievements"),achievement:achievementEditor,skills:()=>collection("skills"),roles:searchPage,builder,saved,"cover-letters":()=>coverLettersPage(),ai:aiPage})[name]() : newWorkspaceIntro());
  showWorkspaceStatus();
  if(name==="saved" && workspaceStatus==="ready")queueMicrotask(atsScanPending);
  if(name==="ai" && !aiState.checked)queueMicrotask(checkOllama);
  if(name==="ai")startAiPlaceholderTyping();else stopAiPlaceholderTyping();
}
function field(label,name,value,{area=false,draft=false,required=false,placeholder="",type="text"}={}) {
  const attributes = ' name="'+name+'"'+(draft?' data-draft':"")+(required?' required':"")+(placeholder?' placeholder="'+e(placeholder)+'"':"");
  return '<label class="field"><span>'+e(label)+'</span>'+(area?'<textarea'+attributes+' rows="3">'+e(value)+'</textarea>':'<input type="'+e(type)+'"'+attributes+' value="'+e(value)+'">')+'</label>';
}
function selectField(label,name,value,options,{required=false}={}) {
  return '<label class="field"><span>'+e(label)+'</span><select name="'+name+'"'+(required ? ' required' : '')+'>'+options.map(([key,text])=>'<option value="'+e(key)+'"'+(key===value?" selected":"")+'>'+e(text)+'</option>').join("")+'</select></label>';
}
function modal(title,body,footer="") {
  if (dialog.open) dialog.close();
  dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">'+e(title)+'</h2><button class="plain icon-button" type="button" data-action="close" aria-label="Close">'+icon("close")+'</button></div>'+body+footer;
  dialog.showModal();
}
const experienceMonths = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function experienceDateFields(item) {
  const saved = item.experienceDates ?? {};
  const monthOptions = [["","Not specified"],...experienceMonths.map((month,index)=>[String(index+1).padStart(2,"0"),month])];
  const range = prefix => '<div class="experience-date-row">'+selectField(prefix+" month",prefix.toLowerCase()+"Month",saved[prefix.toLowerCase()+"Month"] ?? "",monthOptions)+
    field(prefix+" year",prefix.toLowerCase()+"Year",saved[prefix.toLowerCase()+"Year"],{placeholder:"YYYY",type:"number"})+'</div>';
  return '<fieldset class="experience-date-fields"><legend>Experience dates</legend>'+
    (!item.experienceDates && item.dates ? '<p class="muted">Previously saved: '+e(item.dates)+'. Leave these fields blank to keep that date text.</p>' : '')+
    '<p class="muted">Use a year alone if you don’t know the month.</p>'+range("Start")+
    '<label class="choice"><input type="checkbox" name="current"'+(item.current?" checked":"")+'> Current experience</label>'+
    '<fieldset class="experience-end-fields" data-experience-end'+(item.current?" hidden disabled":"")+'>'+range("End")+'</fieldset>'+
    '<label class="choice"><input type="checkbox" name="approximate"'+(saved.approximate?" checked":"")+'> Dates are approximate</label>'+
    '<p class="job-error" data-experience-date-error hidden role="alert"></p></fieldset>';
}

function resolveExperienceDates(values, previous, current, approximate) {
  const startYear=values.startYear ?? "", startMonth=values.startMonth ?? "";
  const endYear=current ? (previous.experienceDates?.endYear ?? "") : (values.endYear ?? "");
  const endMonth=current ? (previous.experienceDates?.endMonth ?? "") : (values.endMonth ?? "");
  const yearOk=year=>!year || (/^\d{4}$/.test(year) && Number(year)>=1000);
  const monthOk=month=>!month || /^(0[1-9]|1[0-2])$/.test(month);
  if (!yearOk(startYear) || !yearOk(endYear)) return {error:"Enter valid four-digit years."};
  if (!monthOk(startMonth) || !monthOk(endMonth) || (startMonth && !startYear) || (endMonth && !endYear)) return {error:"Add a year for each month you select."};
  if (!current && startYear && endYear && (endYear<startYear || (endYear===startYear && startMonth && endMonth && endMonth<startMonth))) {
    return {error:"End date cannot be before start date."};
  }
  if (!startYear && !endYear && previous.dates && !previous.experienceDates) {
    return {dates:previous.dates}; // Free-form dates from older entries remain unchanged until replaced.
  }
  const format=(year,month)=>year ? (month ? experienceMonths[Number(month)-1]+" "+year : year) : "";
  const start=format(startYear,startMonth);
  const end=current ? "Present" : format(endYear,endMonth);
  const label=start && end ? start+" – "+end : start || (current ? "Present" : end ? "Until "+end : "");
  return {dates:(label && approximate && label!=="Present" ? "Approx. " : "")+label,
    experienceDates:{startYear,startMonth,endYear,endMonth,approximate}};
}

function edit(type,id="") {
  if (type === "achievement") {
    achievementEditorSession = null;
    const returnTo = view() === "achievement" ? "achievements" : view();
    const item = find("achievements",id) ?? draft?.snapshot?.achievements.find(item=>item.id===id);
    achievementEditorSession = {id, values:structuredClone(item ?? {}), returnTo};
    go("achievement/"+encodeURIComponent(id || "new"));
    return;
  }
  const key = {role:"roles",achievement:"achievements",skill:"skills"}[type];
  const item = find(key,id) ?? (type === "achievement" ? draft?.snapshot?.achievements.find(item=>item.id===id) : null) ?? {};
  let fields;
  if (type === "role") fields = field("Job title","title",item.title,{required:true})+field("Company / business unit","company",item.company,{required:true})+
      field("Location","location",item.location)+experienceDateFields(item);
  if (type === "skill") fields = field("Skill","name",item.name,{required:true})+selectField("Category","category",item.category,skillCategories.map(category=>[category,category]));
  const label=type==="role"?"experience":type;
  modal((id?"Edit ":"Add ")+label,'<form class="dialog-body form-grid" data-form="'+type+'" data-id="'+e(id)+'">'+fields+
    '<div class="dialog-actions">'+(id?btn("Delete","delete-entry",{variant:"danger",id:type+":"+id}):"")+'<button class="button primary" type="submit">Save '+label+'</button></div></form>');
  if (type==="role") dialog.querySelector('[name="current"]').addEventListener("change",event=>{
    const end=dialog.querySelector("[data-experience-end]");
    end.hidden=end.disabled=event.target.checked;
  });
}
// AI-prepared rewrites for the original portfolio bullets. An exact source match
// prevents a cached draft from being reused after a user changes the source.
const preparedXYZDrafts = {};
function prepareAchievementSuggestions(session) {
  if (session.suggestionsInitialized) return;
  session.suggestionsInitialized=true;
  session.originalBullet=session.values.originalBullet || session.values.detail || "";
  if (!session.originalBullet.trim()) return;
  const originalSeed=careerSeed.achievements.find(item=>item.id===session.id && item.detail===session.originalBullet);
  const prepared=originalSeed && preparedXYZDrafts[session.id];
  session.suggestionMethod=prepared?"AI suggestion":"Draft suggestion";
  session.suggestions=Object.fromEntries(["outcome","measurement","approach"].map((key,index)=>[key,prepared?.[index] ??
    ({outcome:"[x: result you achieved]",measurement:"[y: verified metric or evidence]",approach:"[z: actions, tools, or collaboration that produced the result]"})[key]]));
  if (!prepared) Promise.resolve().then(()=>generateAchievementSuggestions(session));
}
function achievementSuggestionCard(key) {
  const session=achievementEditorSession;
  if (!session?.originalBullet?.trim()) return "";
  return '<div class="xyz-suggestion-heading">'+icon("spark")+'<h3>'+e(session.suggestionMethod)+'</h3></div>'+
    '<p class="xyz-suggestion-text">'+e(session.suggestions[key])+'</p>'+
    '<small>Based on your original bullet. Fill in bracketed details and verify the wording.</small>'+
    btn("Use suggestion","accept-xyz-suggestion",{id:key,variant:"quiet"})+
    (key==="outcome" && session.suggestionMethod!=="AI suggestion"?'<div class="xyz-generation-note">'+
      (session.suggestionBusy?'<span role="status">Generating AI suggestions…</span>':btn("Generate AI suggestions","generate-xyz-suggestions",{variant:"quiet"}))+
      (session.suggestionError?'<small role="status">'+e(session.suggestionError)+'</small>':"")+'</div>':"");
}
function refreshAchievementSuggestions(session) {
  if (achievementEditorSession!==session || view()!=="achievement") return;
  for (const key of ["outcome","measurement","approach"]) {
    const node=document.querySelector("#xyz-suggestion-"+key);
    if (node) node.innerHTML=achievementSuggestionCard(key);
  }
}
async function generateAchievementSuggestions(session,requested=false) {
  if (!session?.originalBullet?.trim() || session.suggestionBusy) return;
  session.suggestionBusy=true;
  session.suggestionError="";
  refreshAchievementSuggestions(session);
  try {
    const status=await fetch("/api/status").then(response=>response.json());
    if (!status.engine) {
      if (requested) {
        openCareerConnection();
        session.suggestionError="Start Ollama on this Mac, or connect an OpenAI key, then choose Generate AI suggestions.";
      }
      return;
    }
    const result=await careerApi("achievement-suggestions",{bullet:session.originalBullet});
    if (!["outcome","measurement","approach"].every(key=>typeof result[key]==="string" && result[key].trim() && result[key].length<=4000)) throw Error("The AI returned incomplete suggestions. Please retry.");
    session.suggestions=result;
    session.suggestionMethod=status.engine==="ollama"?"Local AI suggestion":"AI suggestion";
  } catch(error) {
    session.suggestionError=requested?error.message:"AI suggestions are unavailable. You can fill in the draft placeholders.";
  } finally {
    session.suggestionBusy=false;
    refreshAchievementSuggestions(session);
  }
}
function updateAchievementPreview(form) {
  const item=Object.fromEntries(new FormData(form));
  item.review=form.elements.review.checked;
  if (achievementEditorSession && form.id==="achievement-editor-form") achievementEditorSession.values={...item};
  document.querySelector("#xyz-bullet").innerHTML=xyzPreview(item);
  document.querySelector("#xyz-status").textContent=eligibilityLabel(item);
}
function acceptAchievementSuggestion(key) {
  if (!["outcome","measurement","approach"].includes(key) || view()!=="achievement") return;
  const suggestion=achievementEditorSession?.suggestions?.[key];
  if (!suggestion) return;
  const form=document.querySelector("#achievement-editor-form");
  const field=form.elements[key];
  if (field.value.trim() && field.value!==suggestion) {
    modal("Replace your "+({outcome:"X outcome",measurement:"Y measurement",approach:"Z approach"})[key]+"?",
      '<div class="dialog-body"><p>Your current text will be replaced with this suggestion. You can continue editing afterward.</p><p>'+e(suggestion)+'</p><div class="dialog-actions">'+btn("Keep my text","close")+btn("Use suggestion","confirm-xyz-suggestion",{id:key,variant:"primary"})+'</div></div>');
    return;
  }
  applyAchievementSuggestion(key);
}
function applyAchievementSuggestion(key) {
  const session=achievementEditorSession;
  if (!session?.suggestions?.[key] || view()!=="achievement") return;
  const form=document.querySelector("#achievement-editor-form");
  const field=form.elements[key];
  field.value=session.suggestions[key];
  updateAchievementPreview(form);
  dialog.close();
  field.focus();
  const placeholder=/\[[^\]]*\]/.exec(field.value);
  if (placeholder) field.setSelectionRange(placeholder.index,placeholder.index+placeholder[0].length);
  notify("Suggestion added to "+({outcome:"X",measurement:"Y",approach:"Z"})[key]+". Edit and verify it before saving.");
}

function achievementEditor() {
  let id;
  try { id = decodeURIComponent(location.hash.slice("#achievement/".length)); }
  catch { id = ""; }
  if (id === "new") id = "";
  if (!achievementEditorSession || achievementEditorSession.id !== id) {
    const item = find("achievements",id) ?? draft?.snapshot?.achievements.find(item=>item.id===id);
    if (id && !item) return head("Achievement unavailable","Choose an achievement from your portfolio.",
      navBtn("Back to achievements","achievements"))+empty("Achievement not found","The entry may have been removed.");
    achievementEditorSession = {id, values:structuredClone(item ?? {}), returnTo:"achievements"};
  }
  const item = achievementEditorSession.values;
  prepareAchievementSuggestions(achievementEditorSession);
  const original = achievementEditorSession.originalBullet;
  const cards = [
    {key:"outcome",letter:"X",title:"Outcome",question:"What result did you create?",
      placeholder:"Start with the change your work produced",
      tips:["Describe what improved for the customer, team, or product.","Lead with an action verb such as reduced, improved, or delivered.","Focus on the result you personally contributed to."],
      example:"Reduced customer-reported wireless regressions"},
    {key:"measurement",letter:"Y",title:"Measurement",question:"How do you know it made a difference?",
      placeholder:"Add a verified metric, timeframe, or documented result",
      tips:["Use a percentage, time saved, release count, scale, or another relevant measure.","Include a baseline or timeframe when available.","Use documented acceptance or another concrete result when a number is unavailable."],
      example:"a 20% reduction over two release cycles"},
    {key:"approach",letter:"Z",title:"Approach",question:"How did you make it happen?",
      placeholder:"Explain the actions, tools, or collaboration behind the result",
      tips:["Describe the specific work that led to the outcome.","Name relevant tools, processes, or teams.","Use technical terms that accurately reflect your contribution."],
      example:"adding automated pre-release checks and partnering with firmware engineers"}
  ];
  return head(id?"Edit achievement":"Add achievement",
    "Describe the outcome, show evidence, and explain your approach.",
    btn("Back","cancel-achievement"))+
    '<form id="achievement-editor-form" class="achievement-editor" data-form="achievement" data-id="'+e(id)+'">'+
    '<input type="hidden" name="originalBullet" value="'+e(original)+'">'+
    '<section class="panel achievement-context"><h2>Achievement details</h2><div class="achievement-context-grid">'+
      field("Achievement title","title",item.title,{required:true,placeholder:"Give this achievement a short name"})+
      selectField("Experience","role",item.role ?? "",[["","Select an experience"],...state.roles.map(role=>[role.id,role.company+" · "+role.title])],{required:true})+
      field("Achievement date","date",item.date,{type:"date",required:true})+
      selectField("Category","category",item.category ?? "Leadership",categories.map(category=>[category,category]))+
    '</div></section>'+
    (original?'<section class="panel achievement-original"><h2>Previous résumé bullet</h2><p>'+e(original)+'</p><small>Use this as the source for your XYZ rewrite.</small></section>':"")+
    '<div class="xyz-method-cards">'+cards.map(card=>
      '<section class="xyz-method-card xyz-'+card.key+'"><header><span class="xyz-letter">'+card.letter+'</span><div><h2>'+card.title+'</h2><p>'+card.question+'</p></div></header>'+
      '<label class="field xyz-answer"><span class="sr-only">'+card.letter+' · '+card.question+'</span><textarea name="'+card.key+'" rows="5" placeholder="'+e(card.placeholder)+'">'+e(item[card.key])+'</textarea></label>'+
      '<div class="xyz-guidance"><h3>Tips</h3><ul>'+card.tips.map(tip=>'<li>'+e(tip)+'</li>').join("")+'</ul>'+
      '<div class="xyz-example"><h3>Example</h3><p>'+e(card.example)+'</p></div>'+
      '<div class="xyz-suggestion" id="xyz-suggestion-'+card.key+'">'+achievementSuggestionCard(card.key)+'</div></div></section>'
    ).join("")+'</div>'+
    '<p class="xyz-example-note">Examples illustrate the method. Use your own verified results and evidence.</p>'+
    '<section class="panel achievement-preview-panel"><div class="achievement-preview-heading"><h2>Résumé bullet preview</h2><span class="tag" id="xyz-status">'+e(eligibilityLabel(item))+'</span></div>'+
    '<div id="xyz-bullet" aria-live="polite">'+xyzPreview(item)+'</div>'+
    '<p class="muted">A parent experience, date, and all three XYZ answers are required for résumé eligibility. Replace all bracketed placeholders before résumé use.</p></section>'+
    '<section class="panel achievement-evidence"><h2>Supporting evidence</h2>'+
    (item.attachment ? '<div class="supporting-list"><div class="supporting-item"><div><strong>'+e(item.attachment.name)+'</strong><small>Uploaded '+e(dateDisplay(item.updated))+'</small></div><div class="button-group">'+btn("View","view-achievement-attachment",{variant:"quiet",id:id})+btn("Remove","remove-achievement-attachment",{variant:"danger",id:id})+'</div></div></div>' : "")+
    '<div class="button-group" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;">'+
    (item.attachment ? "" : btn("Upload document","upload-achievement-attachment",{symbol:"upload",variant:"primary"}))+
    '<label class="field" style="flex:1;min-width:200px;"><span>Link / reference</span><input type="url" name="source" value="'+e((item.source || "").replace(/^Imported r[ée]sum[ée]?$/i, ""))+'" placeholder="https://example.com/document-or-reference"></label>'+
    '</div>'+
    '<input type="hidden" name="detail" value="'+e(item.detail)+'"><input type="hidden" name="metric" value="'+e(item.metric)+'">'+
    '</section>'+
    '<div class="achievement-editor-actions">'+
      (id?btn("Delete achievement","delete-entry",{variant:"danger",id:"achievement:"+id}):"")+
      '<div class="button-group">'+btn("Cancel","cancel-achievement")+'<button class="button primary" type="submit">Save achievement</button></div>'+
    '</div></form>';
}
function leaveAchievementEditor() {
  const destination=achievementEditorSession?.returnTo ?? "achievements";
  achievementEditorSession=null;
  go(destination);
}
function profile() {
  const p = state.profile;
  modal("Résumé profile",'<form class="dialog-body form-grid" data-form="profile">'+field("Name","name",p.name,{required:true})+
    field("Contact line","contact",p.contact,{placeholder:"City · Email · Phone · LinkedIn"})+
    field("Default summary","summary",p.summary,{area:true})+field("Education","education",p.education,{area:true})+
    '<div class="dialog-actions"><button class="button primary" type="submit">Save profile</button></div></form>');
}
function download(name,text) {
  const url = URL.createObjectURL(new Blob([text],{type:"application/json"}));
  const link = Object.assign(document.createElement("a"),{href:url,download:name});
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function manageData() {
  const initialized=workspaceRevision>0;
  modal("Manage data",'<div class="dialog-body form-grid"><p>Your portfolio and uploaded résumé files are stored by the local dashboard server on your Mac. All browsers connected to that server use the same workspace.</p>'+
    '<div class="button-group">'+(initialized?btn("Export server backup","backup",{symbol:"download"}):"")+
    (legacyRaw!==null?btn("Export original browser copy","export-legacy-workspace",{symbol:"download"}):"")+
    (initialized && legacyWorkspace?btn("Compare browser copy","compare-browser-workspace"):"")+
    btn("Reload from server","reload-workspace")+'</div>'+
    (legacyRaw!==null?'<p class="muted">Your original browser copy is unchanged. To review or recover it, export that copy first. Restoring it replaces the server workspace; it does not merge the two.</p>':"")+
    '<form class="form-grid" data-form="restore"><label class="field"><span>Restore a backup</span><input type="file" name="backup" accept=".json,application/json" required></label><p class="muted">Restoring replaces the shared workspace. Export the current server backup first if you might need it.</p><button class="button" type="submit">Review and restore</button></form></div>');
}
function browserJobIsDuplicate(job, jobs) {
  const link=roleLinkKey(job.url);
  return jobs.some(current=>current.id===job.id || (link && roleLinkKey(current.url)===link) ||
    (current.title.trim().toLowerCase()===job.title.trim().toLowerCase() &&
      current.company.trim().toLowerCase()===job.company.trim().toLowerCase()));
}
function compareBrowserWorkspace() {
  if(workspaceStatus!=="ready" || !legacyWorkspace)return;
  const currentJobs=state.interestedRoles ?? [];
  const legacyJobs=legacyWorkspace.interestedRoles ?? [];
  const missing=legacyJobs.filter(job=>!browserJobIsDuplicate(job,currentJobs));
  const matching=legacyJobs.length-missing.length;
  const different=["roles","skills","achievements","resumes"].reduce((count,key)=>{
    const serverById=new Map(state[key].map(record=>[record.id,record]));
    return count+legacyWorkspace[key].filter(record=>{
      const latest=serverById.get(record.id);
      return latest && JSON.stringify(latest)!==JSON.stringify(record);
    }).length;
  },0);
  const profileDiffers=JSON.stringify(legacyWorkspace.profile)!==JSON.stringify(state.profile);
  const base=workspaceRevision;
  modal("Compare browser copy",'<div class="dialog-body form-grid">'+
    '<p>Server: '+workspaceCounts(state)+'.</p><p>Original browser: '+workspaceCounts(legacyWorkspace)+'.</p>'+
    '<p>'+matching+' browser jobs already have a matching server entry. '+different+' same-ID portfolio records differ'+
    (profileDiffers?', and the profile also differs':'')+'. The server versions are left unchanged.</p>'+
    (missing.length?'<form id="import-browser-jobs" class="form-grid"><p>Select only the missing jobs you recognize and want to keep. Some may have been deleted intentionally.</p>'+
      missing.map(job=>'<label class="choice"><input type="checkbox" name="job" value="'+e(job.id)+'"><span>'+e(job.title+" · "+job.company+" · "+job.status)+'</span></label>').join("")+
      '<button class="button primary" type="submit">Import selected jobs</button></form>':'<p>No missing browser jobs to import.</p>')+
    '<div class="dialog-actions">'+btn("Export original browser copy","export-legacy-workspace")+btn("Close","close")+'</div></div>');
  const form=document.querySelector("#import-browser-jobs");
  form?.addEventListener("submit",async event=>{
    event.preventDefault();
    const selected=new Set(new FormData(form).getAll("job"));
    if(!selected.size){notify("Select at least one job to import.");return;}
    const jobs=[...currentJobs];
    for(const job of missing) if(selected.has(job.id) && !browserJobIsDuplicate(job,jobs))jobs.push(structuredClone(job));
    if(jobs.length===currentJobs.length){notify("There are no additional jobs to import.");return;}
    try {
      await commitWorkspace({...state,interestedRoles:jobs},"Selected jobs imported",base);
      if(form.isConnected){dialog.close();render();}
    } catch(error){notify(error.message);}
  });
}
function searchResults(query) {
  const q = query.trim().toLowerCase();
  if (!q) return '<p class="muted">Search roles, achievements, and skills.</p>';
  const results = [
    ...state.roles.map(item=>[item.title,item.company,"edit-role",item.id]),
    ...state.achievements.map(item=>[item.title,item.detail,"edit-achievement",item.id]),
    ...state.skills.map(item=>[item.name,item.category,"edit-skill",item.id])
  ].filter(([label,context])=>(label+" "+context).toLowerCase().includes(q));
  return results.length?results.slice(0,15).map(([label,context,action,id])=>
    '<button type="button" class="search-result plain" data-action="'+action+'" data-id="'+e(id)+'"><strong>'+e(label)+'</strong><small>'+e(context)+'</small></button>').join(""):'<p class="muted">No matching portfolio entries.</p>';
}
function suggest() {
  const tokens = text => [...new Set(text.toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) ?? [])];
  const ignored = new Set("the and for with that you your are our has have will who this into from work working job role new their all strong years experience development engineer engineering teams software".split(" "));
  const keywords = new Set(tokens(draft.target+" "+draft.description).filter(word=>!ignored.has(word)));
  if (!keywords.size) return notify("Enter a target job title or job description first.");
  const ranked = state.achievements.filter(item=>eligibleAchievement(item) && item.role).map(item=>{
    const subject = tokens(item.title+" "+item.category);
    const body = tokens(achievementBullet(item));
    return {item,score:subject.filter(word=>keywords.has(word)).length*3+body.filter(word=>keywords.has(word)).length};
  }).filter(entry=>entry.score>0).sort((a,b)=>b.score-a.score).slice(0,6);
  if (!ranked.length) return notify("No eligible matches found. Complete XYZ details in Achievements, then try again.");
  draft.achievements = [...new Set([...draft.achievements,...ranked.map(({item})=>item.id)])];
  draft.roles = [...new Set([...draft.roles,...ranked.map(({item})=>item.role)])];
  render();
  document.querySelector('[data-action="suggest"]').focus();
  notify(ranked.length+" matching achievements selected. Review the selection before exporting.");
}
function savedSnapshot() {
  return {
    profile:draft.snapshot?.profile ?? state.profile,
    roles:itemsFor("roles").filter(role=>draft.roles.includes(role.id)),
    achievements:itemsFor("achievements").filter(item=>draft.achievements.includes(item.id)&&eligibleAchievement(item)),
    skills:itemsFor("skills").filter(skill=>draft.skills.includes(skill.id))
  };
}
async function saveResume() {
  const eligibleIds = new Set(itemsFor("achievements").filter(eligibleAchievement).map(item=>item.id));
  const existing = state.resumes.find(resume=>resume.id===draft.id);
  const now = new Date().toISOString();
  const item = {...structuredClone(draft),id:draft.id ?? uid(),name:draft.name.trim() || draft.target.trim() || "Untitled résumé",
    achievements:draft.achievements.filter(id=>eligibleIds.has(id)),snapshot:structuredClone(savedSnapshot()),added:existing?.added || existing?.updated || now,updated:now};
  const workingDraft=draft;
  try {await storeResume(item,"Résumé saved",draftBaseRevision ?? workspaceRevision);}
  catch(error) {notify(error.message);return;}
  if(draft!==workingDraft)return item;
  draftBaseRevision=workspaceRevision;
  draft.id=item.id;
  if(!draft.name.trim())draft.name=item.name;
  const nameInput=document.querySelector('[name="name"][data-draft]');
  if(nameInput)nameInput.value=draft.name;
  const atsPanel=document.querySelector("#ats-builder-summary");
  if(atsPanel)atsPanel.innerHTML=atsBuilderSummary(item);
  if(view()==="builder" && !atsReport(item))openAtsReview(item.id);
  return item;
}
async function openResume(id,duplicate) {
  const saved = find("resumes",id);
  if (!saved || saved.kind === "cover-letter") return;
  if (saved.kind === "upload") {
    if (!duplicate) {openUploadedResume(saved);return;}
    const now=new Date().toISOString();
    try {await storeResume({...structuredClone(saved),id:uid(),name:saved.name+" (copy)",added:now,updated:now},"Résumé duplicated");render();}
    catch(error) {notify(error.message);}
    return;
  }
  draft = structuredClone(saved);draftBaseRevision=workspaceRevision;
  if (duplicate) {
    draft.id = null;
    draft.name += " (copy)";
  }
  go("builder");
}
function itemsFor(key,record=draft) {
  const saved = (record.snapshot?.[key] ?? []).map(item => {
    // Older snapshots can pick up XYZ details completed in the portfolio.
    if (key === "achievements" && (missingXYZ(item).length || !item.date)) {
      return find("achievements",item.id) ?? item;
    }
    return item;
  });
  const ids = new Set(saved.map(item=>item.id));
  return [...saved,...state[key].filter(item=>!ids.has(item.id))];
}
function confirmDelete(title,message,callback) {
  modal(title,'<div class="dialog-body"><p>'+e(message)+'</p><div class="dialog-actions">'+btn("Cancel","close")+'<button type="button" class="button danger" id="confirm-delete">Confirm</button></div></div>');
  document.querySelector("#confirm-delete").addEventListener("click",callback,{once:true});
}
// ── AI assistant: prompts answered by local Ollama ──
const aiState={prompt:"",reply:"",model:"",error:"",busy:false,status:null,checked:false,selectedResumeId:"",aiResumeMenuOpen:false};

let aiTypingTimer=null;
const aiOwnerStrings=["Tell me about your experience","What are your key skills"];const aiRecruiterStrings=["Describe the candidate's background","What skills does the candidate have"];

function startAiPlaceholderTyping(){
  stopAiPlaceholderTyping();
  const input=document.querySelector("#ai-prompt");
  if(!input||aiTypingDone)return;
  const pool=[aiOwnerStrings[0],aiOwnerStrings[2],aiRecruiterStrings[0],aiRecruiterStrings[2]];
  const s=pool[Math.floor(Math.random()*pool.length)];
  input.classList.add("ai-typing");
  let pos=0;
  function step(){
    if(aiState.busy){aiTypingTimer=setTimeout(step,300);return;}
    if(pos<s.length){
      pos++;
      input.placeholder=s.slice(0,pos);
      aiTypingTimer=setTimeout(step,70);
    }else{
      aiTypingTimer=setTimeout(()=>{
        input.classList.remove("ai-typing");
        input.placeholder="";
        aiTypingDone=true;
      },1500);
    }
  }
  step();
}

function stopAiPlaceholderTyping(){
  if(aiTypingTimer){clearTimeout(aiTypingTimer);aiTypingTimer=null;}
  aiTypingDone=false;
  const input=document.querySelector("#ai-prompt");
  if(input){input.classList.remove("ai-typing");input.placeholder="";}
}

function filterPortfolioForResume(portfolio,resumeId){
  if(!portfolio||!resumeId)return portfolio;
  const resumes=Array.isArray(portfolio.resumes)?portfolio.resumes:[];
  const resume=resumes.find(r=>r.id===resumeId);
  if(!resume)return portfolio;
  const roleIds=new Set(resume.roles||[]);
  const achievementIds=new Set(resume.achievements||[]);
  const skillIds=new Set(resume.skills||[]);
  return {
    profile:portfolio.profile||{},
    roles:Array.isArray(portfolio.roles)?portfolio.roles.filter(r=>roleIds.has(r.id)):[],
    achievements:Array.isArray(portfolio.achievements)?portfolio.achievements.filter(a=>achievementIds.has(a.id)):[],
    skills:Array.isArray(portfolio.skills)?portfolio.skills.filter(s=>skillIds.has(s.id)):[],
    resumes:portfolio.resumes,
    interestedRoles:portfolio.interestedRoles||[]
  };
}

// Configurable Ask MØLLY API endpoint. Defaults to /api/chat (local server.py).
// Override with window.ASK_MOLLY_API_URL to point at a deployed Cloudflare Worker.
const CHAT_API_URL = (typeof window !== "undefined" && window.ASK_MOLLY_API_URL) || "/api/chat";

async function askLocalAi(payload,signal,onChunk){
  const response=await fetch(CHAT_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal});
  if(!response.ok){
    let errMsg="The AI request could not be completed.";
    try {const e=await response.json();errMsg=typeof e.error==="string"?e.error:errMsg;}catch{}
    throw Error(errMsg);
  }
  const reader=response.body.getReader();
  const decoder=new TextDecoder();
  let buffer="";
  let fullReply="";
  let modelName="";
  while(true){
    const {done,value}=await reader.read();
    if(done) break;
    buffer+=decoder.decode(value,{stream:true});
    const lines=buffer.split("\n");
    buffer=lines.pop()||"";
    for(const line of lines){
      const trimmed=line.trim();
      if(!trimmed.startsWith("data: ")) continue;
      const data=trimmed.slice(6);
      if(data==="[DONE]") continue;
      try {
        const json=JSON.parse(data);
        if(json.model) modelName=json.model;
        const content=json.choices?.[0]?.delta?.content||"";
        if(content){
          fullReply+=content;
          if(onChunk) onChunk(content);
        }
        if(json.error) throw Error(json.error);
      } catch(err){
        if(err instanceof Error && err.message) throw err;
      }
    }
  }
  return {model:modelName||"llama3.2",reply:fullReply};
}

async function checkOllama(){
  try {
    const response=await fetch("/api/ollama",{cache:"no-store"});
    const result=await response.json();
    aiState.status=typeof result?.available==="boolean"?result:{available:false,model:"",error:"Ollama could not be reached."};
  } catch {
    aiState.status={available:false,model:"",error:"The local dashboard server could not be reached. Start server.py to use Ollama."};
  }
  aiState.checked=true;
  if(view()==="ai") render();
}

function aiStatusNote(){
  if(aiState.busy) return '<p class="supporting-note">Waiting for Ollama to finish…</p>';
  const status=aiState.status;
  if(!status) return '<p class="supporting-note">Prompts are answered by the Ollama model running on this Mac. Start it with <code>ollama serve</code>.</p>';
  if(status.available) return '<p class="supporting-note">Ollama is ready on this Mac · model <strong>'+e(status.model||"default")+'</strong></p>';
  return '<p class="job-error" role="status">'+e(status.error||"Ollama is not reachable. Start it with ollama serve.")+'</p>';
}

function aiPage(){
  const answer=aiState.reply
    ? '<section class="panel ai-response"><div class="section-head"><div><h2>Response</h2><p>Answered by '+e(aiState.model||"Ollama")+'</p></div>'+
      '<div class="button-group">'+btn("Copy","copy-ai",{variant:"quiet"})+btn("Clear","clear-ai",{variant:"quiet"})+'</div></div>'+
      '<div class="ai-reply">'+e(aiState.reply)+'</div></section>'
    : "";
  const resumes=(Array.isArray(state.resumes)?state.resumes:[]).filter(r=>r.kind!=="cover-letter");
  const selected=aiState.selectedResumeId?resumes.find(r=>r.id===aiState.selectedResumeId):null;
  const selectedName=selected?(selected.name||"Unnamed résumé"):"Current portfolio data";
  const items=resumes.map(r=>'<div class="ai-resume-item"'+(aiState.selectedResumeId===r.id?' selected':"")+' data-action="select-ai-resume" data-id="'+e(r.id)+'">'+e(r.name||"Unnamed résumé")+'</div>').join("");
  const selector=('<div class="ai-resume-dropdown"><span class="ai-resume-label">Ask about résumé</span><button type="button" class="ai-resume-btn" data-action="toggle-ai-resume-menu" aria-expanded="'+(aiState.aiResumeMenuOpen?'true':'false')+'">'+e(selectedName)+'<span class="ai-resume-arrow">▾</span></button><div class="ai-resume-menu'+(aiState.aiResumeMenuOpen?' open':"")+'">'+items+'</div></div>');
  return head("Ask MØLLY","Send a prompt to the local Ollama model on this Mac. Nothing leaves this computer.")+
    '<section class="panel ai-panel">'+
      selector+
      '<label class="field"><span>Prompt</span>'+
      '<textarea id="ai-prompt" rows="6"'+(aiState.busy?" disabled":"")+'>'+e(aiState.prompt)+'</textarea></label>'+
      '<div class="dialog-actions">'+btn("Clear","clear-ai",{variant:"quiet"})+
      '<button type="button" class="button primary" data-action="send-ai"'+(aiState.busy?" disabled":"")+'>'+(aiState.busy?"Sending…":"Send prompt")+'</button></div>'+
      aiStatusNote()+'</section>'+
    (aiState.error?'<p class="job-error" role="alert">'+e(aiState.error)+'</p>':"")+
    answer;
}

async function sendAiPrompt(){
  if(aiState.busy) return;
  const input=document.querySelector("#ai-prompt");
  const prompt=String(input?input.value:aiState.prompt).trim();
  if(!prompt){notify("Enter a prompt first.");return;}
  aiState.prompt=prompt;
  aiState.busy=true;
  aiState.error="";
  aiState.reply="";
  render();
  try {
    const portfolioData=DEMO_MODE?state:filterPortfolioForResume(state,aiState.selectedResumeId||null);
    const result=await askLocalAi({prompt, portfolio: portfolioData},null,(chunk)=>{
      aiState.reply+=chunk;
      render();
    });
    aiState.model=typeof result?.model==="string"?result.model:"";
    if(!aiState.reply.trim()) throw Error("Ollama returned an empty answer. Please retry.");
  } catch(error) {
    aiState.error=error?.message||"The AI request could not be completed.";
  } finally {
    aiState.busy=false;
    render();
    document.querySelector("#ai-prompt")?.focus();
  }
}

const actions = {
  "upload-resume":uploadResume,
  "upload-supporting-document":uploadSupportingDocument,
  "view-supporting-document":id=>openSupportingDocument(id),
  "remove-supporting-document":id=>removeSupportingDocument(id),
  "upload-achievement-attachment":uploadAchievementAttachmentDialog,
  "view-achievement-attachment":id=>openAchievementAttachment(id),
  "remove-achievement-attachment":id=>removeAchievementAttachment(id),
  "new-cover-letter":()=>editCoverLetter(),
  "upload-cover-letter":()=>uploadCoverLetter(),
  "open-cover-letter":id=>openCoverLetter(id),
  "edit-cover-letter":id=>editCoverLetter(id),
  "duplicate-cover-letter":id=>duplicateCoverLetter(id),
  "download-cover-letter":id=>downloadCoverLetter(id),
  "delete-cover-letter":id=>deleteCoverLetter(id),
  profile, data:manageData, close:()=>dialog.close(), menu:()=>{
    const open = document.body.classList.toggle("nav-open");
    document.querySelector("#menu").setAttribute("aria-expanded",String(open));
  },
  search:()=>modal("Search portfolio",'<div class="dialog-body"><label class="input-icon">'+icon("search")+'<input id="global-search" type="search" placeholder="Search portfolio" aria-label="Search portfolio" autofocus></label><div id="global-results">'+searchResults("")+'</div></div>'),
  "new-resume":()=>{draft=newDraft();draftBaseRevision=null;go("builder");},
  "edit-role":id=>edit("role",id),
  "edit-achievement":id=>edit("achievement",id),
  "cancel-achievement":leaveAchievementEditor,
  "accept-xyz-suggestion":acceptAchievementSuggestion,
  "confirm-xyz-suggestion":applyAchievementSuggestion,
  "generate-xyz-suggestions":()=>generateAchievementSuggestions(achievementEditorSession, true),
  "sort-achievements":key=>{
    if (!achievementColumns.some(([column])=>column===key)) return;
    achievementSort = {
      key,
      direction:achievementSort.key === key
        ? (achievementSort.direction === "asc" ? "desc" : "asc")
        : (key === "date" ? "desc" : "asc")
    };
    if (view() === "achievements") {
      document.querySelector("#collection-results").innerHTML = collectionResults("achievements");
    } else render();
    document.querySelector('[data-action="sort-achievements"][data-id="'+key+'"]')?.focus();
  },
  "edit-skill":id=>edit("skill",id),
  "role-achievements":id=>{collectionFilter={view:"achievements",query:"",category:"",role:id};go("achievements");},
  "clear-role-filter":()=>{collectionFilter.role="";render();document.querySelector("#collection-search").focus();},
  backup:()=>{if(workspaceRevision>0)download("career-portfolio-backup.json",JSON.stringify(state,null,2));},
  "export-legacy-workspace":()=>{if(legacyRaw!==null)download("career-portfolio-browser-copy.json",legacyRaw);},
  "compare-browser-workspace":compareBrowserWorkspace,
  "initialize-from-browser":()=>setupWorkspace(true),
  "initialize-empty":()=>setupWorkspace(false),
  "new-portfolio":()=>newPortfolioDialog(),
  "new-portfolio-scratch":()=>startPortfolio(emptyWorkspace(),"New portfolio created"),
  "reload-workspace":()=>{if(dialog.open)dialog.close();readServerWorkspace();},
  suggest, "save-resume":saveResume, print:()=>window.print(),
  "send-ai":sendAiPrompt,
  "toggle-ai-resume-menu":()=>{
    aiState.aiResumeMenuOpen=!aiState.aiResumeMenuOpen;
    render();
  },
  "select-ai-resume":id=>{
    aiState.selectedResumeId=id||"";
    aiState.aiResumeMenuOpen=false;
    render();
  },
  "example-ai":prompt=>{
    const input=document.querySelector("#ai-prompt");
    if(input){input.value=prompt||"";aiState.prompt=prompt||"";input.focus();}
  },
  "clear-ai":()=>{aiState.prompt="";aiState.reply="";aiState.error="";render();},
  "copy-ai":async()=>{
    if(!aiState.reply)return;
    try {
      if(!navigator.clipboard) throw Error("This browser cannot copy to the clipboard.");
      await navigator.clipboard.writeText(aiState.reply);
      notify("Response copied.");
    } catch(error){notify(error.message||"Copy failed. Select the text and copy it manually.");}
  },
  "open-resume":id=>openResume(id,false),
  "duplicate-resume":id=>openResume(id,true),
  "delete-resume":id=>confirmDelete("Delete saved résumé?","This removes the saved version from the local server.",async ()=>{
    try {
      await commitWorkspace({...state,resumes:state.resumes.filter(item=>item.id!==id)},"Saved résumé deleted");
      if (draft?.id===id) {draft.id=null;draftBaseRevision=null;}
      dialog.close();render();
    } catch(error){notify(error.message);}
  }),
  "delete-entry":value=>{
    const [type,id]=value.split(":");
    const key={role:"roles",achievement:"achievements",skill:"skills"}[type];
    confirmDelete("Delete "+type+"?",type==="role"?"Achievements attached to this role will become unassigned.":"This removes the entry from the portfolio.",async ()=>{
      try {
        const next={...state,[key]:state[key].filter(item=>item.id!==id)};
        if(type==="role") next.achievements=state.achievements.map(item=>item.role===id?{...item,role:""}:item);
        await commitWorkspace(next,"Portfolio entry deleted");
        dialog.close();
        if(type==="achievement" && view()==="achievement")leaveAchievementEditor();else render();
      } catch(error){notify(error.message);}
    });
  }
};
// The dropdown menu is fixed so it can escape the nav pill's horizontal scroll clipping.
function positionDropdownMenu(trigger){
  if(!trigger)return;
  const menu=trigger.closest('.nav-dropdown').querySelector('.nav-dropdown-menu');
  if(!menu||typeof getComputedStyle!=='function'||getComputedStyle(menu).position!=='fixed')return;
  const rect=trigger.getBoundingClientRect();
  const width=menu.offsetWidth;
  menu.style.left=Math.max(12,Math.min(rect.right-width,window.innerWidth-width-12))+'px';
  menu.style.top=(rect.bottom+8)+'px';
}
function refreshOpenDropdowns(){
  document.querySelectorAll('.nav-dropdown.open').forEach(d=>positionDropdownMenu(d.querySelector('.nav-dropdown-trigger')));
}
window.addEventListener('resize',refreshOpenDropdowns);
window.addEventListener('scroll',refreshOpenDropdowns,true);
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-action]");
  if (button) actions[button.dataset.action]?.(button.dataset.id);
  if (event.target===dialog) dialog.close();
  const dd=event.target.closest('.nav-dropdown-trigger');
  if(dd){event.preventDefault();const dropdown=dd.closest('.nav-dropdown');dropdown.classList.toggle('open');if(dropdown.classList.contains('open'))positionDropdownMenu(dd);return;}
  document.querySelectorAll('.nav-dropdown.open').forEach(d=>{if(!d.contains(event.target))d.classList.remove('open');});
  if(aiState.aiResumeMenuOpen && !event.target.closest('.ai-resume-dropdown'))aiState.aiResumeMenuOpen=false;
});
document.addEventListener("keydown",event=>{
  if ((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k") {
    event.preventDefault();actions.search();
  }
});
document.addEventListener("input",event=>{
  const target=event.target;
  if (target.id==="global-search") document.querySelector("#global-results").innerHTML=searchResults(target.value);
  if (target.id==="collection-search") {
    collectionFilter.query=target.value;
    document.querySelector("#collection-results").innerHTML=collectionResults(view());
  }
  if (target.id==="ai-prompt") aiState.prompt=target.value;
  if (target.closest('[data-form="achievement"]')) {
    const form = target.closest("form");
    updateAchievementPreview(form);
  }
  if (target.hasAttribute("data-draft")) {
    draft[target.name]=target.value;
    if (target.name==="target" || target.name==="summary") document.querySelector("#preview").innerHTML=resumePaper();
  }
});
document.addEventListener("change",event=>{
  const target=event.target;
  if (target.id==="collection-category") {
    collectionFilter.category=target.value;
    document.querySelector("#collection-results").innerHTML=collectionResults(view());
  }
  const key=target.dataset.choice;
  if (key) {
    if (key === "achievements" && !itemsFor("achievements").some(item =>
      item.id === target.value && eligibleAchievement(item))) {
      target.checked = false;
      return;
    }
    draft[key]=target.checked?[...new Set([...draft[key],target.value])]:draft[key].filter(id=>id!==target.value);
    if (key==="roles") {
      document.querySelector("#resume-options").innerHTML=resumeOptions();
      [...document.querySelectorAll('[data-choice="roles"]')].find(input=>input.value===target.value)?.focus();
    }
    document.querySelector("#preview").innerHTML=resumePaper();
  }
});
document.addEventListener("submit",async event=>{
  const form=event.target;
  const type=form.dataset.form;
  if (!type) return;
  event.preventDefault();
  const data=new FormData(form);
  if (type==="restore") {
    try {
      const backup=JSON.parse(await data.get("backup").text());
      if (!validData(backup)) throw new Error("Invalid backup");
      const base=workspaceRevision;
      confirmDelete("Restore portfolio backup?", "This replaces the local server workspace with "+workspaceCounts(backup)+". This does not merge with what is already on the server.",async ()=>{
        try {await commitWorkspace(backup,"Portfolio restored",base,true);draft=null;draftBaseRevision=null;dialog.close();render();}
        catch(error){notify(error.message);}
      });
    } catch {notify("Choose a valid Career Portfolio backup.");}
    return;
  }
  const values=Object.fromEntries([...data].map(([key,value])=>[key,String(value).trim()]));
  if ([...form.querySelectorAll('[required]')].some(input=>!input.value.trim())) return notify("Complete the required fields.");
  const next={...state};
  let updateDraft=null;
  if (type==="profile") {
    next.profile=values;
    updateDraft=snapshot=>{snapshot.profile=values;};
  }
  else {
    const key={role:"roles",achievement:"achievements",skill:"skills"}[type];
    const id=form.dataset.id || uid();
    const record={...values,id};
    if(type==='skill') {
      const previous=find('skills',id);
      Object.assign(record,previous ?? {},values,{id,updated_at:new Date().toISOString()});
      if(!previous)record.added_at=record.updated_at;
    }
    if (type==="role") {
      const previous=find("roles",id) ?? {};
      const current=data.has("current");
      const computed=resolveExperienceDates(values,previous,current,data.has("approximate"));
      if (computed.error) {
        const warning=form.querySelector("[data-experience-date-error]");
        warning.textContent=computed.error;
        warning.hidden=false;
        return;
      }
      for (const name of ["startYear","startMonth","endYear","endMonth","approximate"]) delete record[name];
      Object.assign(record,previous,{id,title:values.title,company:values.company,location:values.location,current},computed);
      if (computed.experienceDates && previous.dates && !previous.experienceDates && previous.dates!==computed.dates) {
        record.legacyDates=previous.legacyDates ?? previous.dates;
      }
    }
    if (type==="achievement") {
      if (!record.date || !validAchievementDate(record.date)) return notify("Enter a valid achievement date.");
      if (!state.roles.some(role=>role.id===record.role)) return notify("Choose a parent experience for this achievement.");
      record.source=values.source || "";
      if (!missingXYZ(record).length) record.detail=achievementBullet(record);
      record.metric=record.measurement || record.metric || "";
      if (achievementEditorSession?.values?.attachment) record.attachment = achievementEditorSession.values.attachment;
      updateDraft=snapshot=>{snapshot.achievements=snapshot.achievements.map(item=>item.id===id?structuredClone(record):item);};
    }
    if (find(key,id)) next[key]=state[key].map(item=>item.id===id?record:item);
    else next[key]=[record,...state[key]];
  }
  const workingDraft=draft, base=workspaceRevision;
  try {
    await commitWorkspace(next,type==="profile"?"Profile saved":"Portfolio entry saved",base);
    if(workingDraft===draft && updateDraft && draft?.snapshot)updateDraft(draft.snapshot);
    if(draft===workingDraft && draftBaseRevision===base) draftBaseRevision=workspaceRevision;
    if(!form.isConnected)return;
    if (type==="achievement" && view()==="achievement") leaveAchievementEditor();
    else {if(dialog.open)dialog.close();render();}
  } catch(error){notify(error.message);}
});
window.addEventListener("hashchange",()=>{
  document.body.classList.remove("nav-open");
  document.querySelector("#menu").setAttribute("aria-expanded","false");
  render();main.focus({preventScroll:true});window.scrollTo(0,0);
});
if(DEMO_MODE) {
  document.body.classList.add("demo-mode");
  document.body.insertAdjacentHTML("afterbegin",'<div class="demo-banner" role="region" aria-label="Demo mode">'+icon("eye")+
    '<span><strong>Demo mode</strong> · Sample profile built from public information about Elon Musk (not affiliated or endorsed). Changes are not saved.</span><a href="'+e(EXIT_DEMO_URL)+'">Click here to exit</a></div>');
  demoWorkspace();workspaceRevision=1;workspaceStatus="ready";
  render();
  if(location.protocol==="http:" || location.protocol==="https:")refreshCareerConnection();
} else {
legacyWorkspace=readLegacyWorkspace();
render();
if(browserWorkspaceReadable) {
  if(location.protocol==="http:" || location.protocol==="https:"){readServerWorkspace();refreshCareerConnection();}
  else {workspaceStatus="offline";if(legacyWorkspace)state=structuredClone(legacyWorkspace);render();}
}
}
// Résumé hover preview: hovering "Saved résumés" in the RÉSUMÉS menu shows a preview of the saved résumés.
(()=>{
  if(!document||typeof document.getElementById!=='function')return;
  const link=document.getElementById('nav-saved-resumes');
  const panel=document.getElementById('resume-preview-panel');
  if(!link||!panel)return;
  const dropdown=link.closest?link.closest('.nav-dropdown'):null;
  let hideTimer=null;
  function render(){
    const resumes=typeof sortedSavedResumes==='function'?sortedSavedResumes():(savedResumeRecords?savedResumeRecords():[]);
    panel.innerHTML=resumes.length?resumes.map(item=>
      '<div class="preview-item" data-id="'+e(item.id)+'"><strong>'+e(item.name)+'</strong>'+
      '<span class="preview-meta">'+e(item.target||'General résumé')+'</span>'+
      '<span class="preview-meta">'+(item.kind==='upload'&&item.attachment?e(item.attachment.name)+' · Uploaded file':'Editable builder draft')+'</span></div>').join('')
      :'<div class="preview-empty">No saved résumés yet</div>';
  }
  function place(){
    const rect=link.getBoundingClientRect();
    panel.style.left=Math.max(12,Math.min(rect.right+6,window.innerWidth-panel.offsetWidth-12))+'px';
    panel.style.top=Math.max(12,Math.min(rect.top,window.innerHeight-panel.offsetHeight-12))+'px';
  }
  function show(){
    clearTimeout(hideTimer);hideTimer=null;
    render();
    panel.style.display='block';
    place();
  }
  function hide(){clearTimeout(hideTimer);hideTimer=setTimeout(()=>{panel.style.display='none';},160);}
  function hideNow(){clearTimeout(hideTimer);hideTimer=null;panel.style.display='none';}
  link.addEventListener('mouseenter',show);
  link.addEventListener('mouseleave',hide);
  link.addEventListener('click',hideNow);
  panel.addEventListener('mouseenter',show);
  panel.addEventListener('mouseleave',hide);
  panel.addEventListener('click',event=>{
    const item=event.target.closest('[data-id]');
    if(item&&item.dataset.id){hideNow();openResume(item.dataset.id,false);}
  });
  if(typeof document.addEventListener==='function')document.addEventListener('click',event=>{
    if(!link.contains(event.target)&&!panel.contains(event.target))hideNow();
  });
  if(dropdown&&typeof MutationObserver==='function')new MutationObserver(()=>{if(!dropdown.classList.contains('open'))hideNow();}).observe(dropdown,{attributes:true,attributeFilter:['class']});
})();

async function loadPortfolio(){try{const res=await fetch("/api/portfolio");if(!res.ok)throw Error("Load failed");const data=await res.json();const src=data.state||data;if(src.resumes)state.resumes=src.resumes;if(src.experiences)state.experiences=src.experiences;if(src.achievements)state.achievements=src.achievements;if(src.roles)state.roles=src.roles;if(src.skills)state.skills=src.skills;}catch(err){console.error(err);}render();refreshCareerConnection();}
async function savePortfolio(){try{const res=await fetch("/api/portfolio",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({resumes:state.resumes,experiences:state.experiences,achievements:state.achievements,roles:state.roles,skills:state.skills})});if(!res.ok)throw Error("Save failed");}catch(err){console.error(err);}}
function initDashboard(){if(DEMO_MODE){render();refreshCareerConnection();return;}try{loadPortfolio();setInterval(savePortfolio,30000);}catch(e){console.error(e);render();refreshCareerConnection();}}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initDashboard);}else{initDashboard();}
window.addEventListener("beforeunload",()=>{if(!DEMO_MODE)savePortfolio();});
window.careerDashboardReady=true;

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

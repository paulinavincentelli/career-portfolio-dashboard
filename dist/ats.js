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

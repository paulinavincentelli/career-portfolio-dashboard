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

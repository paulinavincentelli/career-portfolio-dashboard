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

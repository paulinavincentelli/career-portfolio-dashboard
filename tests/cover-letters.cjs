const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=path.resolve(__dirname,'../dist');
const stamp='2026-01-01T00:00:00Z';
let server={revision:1,state:{profile:{name:'Fixture',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],interestedRoles:[],resumes:[
  {id:'resume',name:'Résumé fixture',target:'Engineer',description:'',summary:'',roles:[],skills:[],achievements:[],added:stamp,updated:stamp}
]}};
let offline=false;
async function fetch(url,request){
  assert.equal(url,'/api/portfolio');
  if(offline)throw Error('Offline');
  if(request.method==='POST'){
    const body=JSON.parse(request.body);
    if(body.base_revision!==server.revision)return {ok:false,status:409,json:async()=>({...structuredClone(server),error:'Conflict'})};
    server={state:body.state,revision:server.revision+1};
  }
  return {ok:true,status:200,json:async()=>structuredClone(server)};
}
class Reader{readAsDataURL(blob){blob.arrayBuffer().then(bytes=>{this.result='data:'+blob.type+';base64,'+Buffer.from(bytes).toString('base64');this.onload();});}}
class FormData{constructor(form){this.entries=form.entries;}[Symbol.iterator](){return this.entries[Symbol.iterator]();}}
async function client(){
  const nodes=new Map();
  const node=s=>{
    if(!nodes.has(s))nodes.set(s,{value:'',innerHTML:'',hidden:true,isConnected:true,open:false,elements:{jobId:{value:'',addEventListener(){}}},
      setAttribute(){},removeAttribute(){},close(){this.open=false;},showModal(){this.open=true;},addEventListener(event,fn){this[event]=fn;},querySelector:node,querySelectorAll(){return [];}});
    return nodes.get(s);
  };
  const env=vm.createContext({document:{querySelector:node,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},location:{hash:'#cover-letters'},
    fetch,localStorage:{getItem:()=>null,setItem(){throw Error('Unexpected browser write');}},structuredClone,FormData,URL,Blob,Uint8Array,FileReader:Reader,queueMicrotask,
    crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},console});
  for(const name of ['seed.js','search.js','ats.js','cover-letters.js','app.js'])vm.runInContext(fs.readFileSync(path.join(src,name),'utf8'),env);
  const run=s=>vm.runInContext(s,env);
  await run('readServerWorkspace()');return {run,node,env};
}
(async()=>{
  const a=await client();
  assert.equal(a.run('view()'),'cover-letters');
  assert.match(a.run('coverLettersPage()'),/No cover letters yet/);
  a.run('editCoverLetter()');
  const form=a.node('#cover-letter-form');
  form.entries=[['name','Fixture letter'],['target','Engineering Manager'],['company','Fixture Company'],['jobId',''],['resumeId','resume'],['content','Dear Hiring Team,\nEvidence-backed letter.\nSincerely, Fixture <script>alert(1)</script>']];
  await form.submit({preventDefault(){}});
  const first=a.run('coverLetterRecords()[0].id');
  assert.equal(a.run('coverLetterRecords().length'),1);
  assert.equal(a.run('validData(state)'),true);
  assert.equal(a.run('savedResumeRecords().length'),1);
  assert.equal(a.run('jobCandidates().length'),2,'Letter is excluded from résumé matching');
  assert.doesNotMatch(a.run('saved()'),/Fixture letter/,'Letter is excluded from Saved résumés');
  a.run(`openCoverLetter('${first}')`);
  assert.match(a.node('dialog').innerHTML,/&lt;script&gt;/,'Letter text is escaped in preview');
  assert.doesNotMatch(a.node('dialog').innerHTML,/<script>/);
  const originalAdded=a.run('coverLetterRecords()[0].added');
  a.run(`editCoverLetter('${first}')`);form.entries=form.entries.map(([key,value])=>[key,key==='name'?'Edited letter':value]);
  await form.submit({preventDefault(){}});
  assert.equal(a.run('coverLetterRecords()[0].added'),originalAdded,'Editing preserves addition date');
  assert.equal(a.run('coverLetterRecords()[0].name'),'Edited letter');
  await a.run(`duplicateCoverLetter('${first}')`);
  assert.equal(a.run('coverLetterRecords()[0].name'),'Edited letter (copy)');
  assert.equal(a.run('coverLetterRecords().length'),2);
  a.env.fixtureFile={name:'letter.txt',size:19,arrayBuffer:async()=>Buffer.from('Cover letter upload')};
  await a.run(`uploadCoverLetterFile(fixtureFile,'Uploaded letter','Manager','Fixture')`);
  assert.equal(a.run('coverLetterRecords()[0].attachment.data'),'data:text/plain;base64,'+Buffer.from('Cover letter upload').toString('base64'));
  const b=await client();
  assert.equal(b.run('coverLetterRecords().length'),3,'Second browser sees local server letters');
  assert.equal(b.run('savedResumeRecords().length'),1);
  assert.equal(b.run('validData(JSON.parse(JSON.stringify(state)))'),true,'Backup round trip retains letters');
  const html=b.run('coverLettersPage()');assert.match(html,/Cover letter 1 of 3/);assert.match(html,/<time class="saved-date"/);assert.match(html,/href="#saved"/);
  offline=true;const before=a.run('JSON.stringify(state)');
  await assert.rejects(()=>a.run(`uploadCoverLetterFile(fixtureFile,'Offline letter')`),/could not be reached/);
  assert.equal(a.run('JSON.stringify(state)'),before,'Failed save preserves confirmed state');offline=false;
  await a.run(`uploadCoverLetterFile(fixtureFile,'Newer letter')`);
  await assert.rejects(()=>b.run(`saveCoverLetterRecord({...coverLetterRecords()[0],name:'Stale edit'})`),/Another window/,'Stale editor cannot overwrite newer work');
  assert.equal(server.state.resumes.some(item=>item.name==='Stale edit'),false);
  const id=a.run('coverLetterRecords()[0].id');a.run(`deleteCoverLetter('${id}')`);await a.node('#confirm-delete').click();
  assert.equal(a.run('coverLetterRecords().length'),3);
  assert.equal(a.run('savedResumeRecords().length'),1,'Deleting letter preserves résumé');
  assert.equal(a.run(`validData({...state,resumes:[...state.resumes,{...coverLetterRecords()[0],id:'invalid',attachment:null,content:''}]})`),false,'Empty letter is rejected');
  console.log('Passed: cover-letter navigation, create/edit, escaped preview, stable dates, duplicate, upload, second-browser reload, backup, separate résumé counts/matching, offline rollback, stale-editor conflict, and deletion.');
})().catch(error=>{console.error(error);process.exitCode=1;});

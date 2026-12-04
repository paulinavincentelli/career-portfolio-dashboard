const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const blank={profile:{name:'Fixture Person',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[]};
const stamp='2025-01-01T00:00:00Z';
let server={revision:1,state:{...blank,resumes:[{id:'builder-resume',name:'Fixture draft',target:'Fixture role',description:'',summary:'Fixture summary',added:stamp,updated:stamp,roles:[],achievements:[],skills:[]}]}};
let failStorage=false;
const fetch=async (url,request)=>{
 assert.equal(url,'/api/portfolio');
 if(failStorage) return {ok:false,status:413,json:async()=>({error:'Workspace size limit'})};
 if(request.method==='POST'){
   const {state,base_revision}=JSON.parse(request.body);
   if(base_revision!==server.revision)return {ok:false,status:409,json:async()=>({...server,error:'Conflict'})};
   server={state,revision:server.revision+1};
 }
 return {ok:true,status:200,json:async()=>structuredClone(server)};
};
class Reader {readAsDataURL(blob){blob.arrayBuffer().then(bytes=>{this.result='data:'+blob.type+';base64,'+Buffer.from(bytes).toString('base64');this.onload();}).catch(()=>this.onerror());}}
async function context(){
 const nodes=new Map();
 const document={querySelector(s){if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',value:'',hidden:true,setAttribute(){},removeAttribute(){}});return nodes.get(s);},querySelectorAll(){return [];},addEventListener(){}};
 const c=vm.createContext({document,fetch,localStorage:{getItem:()=>null,setItem(){throw Error('Browser storage must not be written');}},structuredClone,location:{hash:'#saved'},window:{addEventListener(){}},URL,Blob,Uint8Array,queueMicrotask,FileReader:Reader,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},console});
 for(const f of ['seed.js','search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),c);
 vm.runInContext('openAtsReview=()=>{};atsScanPending=()=>{}',c);await vm.runInContext('readServerWorkspace()',c);return c;
}
const run=(c,s)=>vm.runInContext(s,c);
(async()=>{
 const c=await context();
 c.testFile={name:'test-resume.txt',size:20,arrayBuffer:async()=>Buffer.from('Resume test document')};
 await run(c,`uploadResumeFile(testFile,'Uploaded test','Engineering Manager')`);
 assert.equal(run(c,'state.resumes.at(-1).kind'),'upload');
 assert.equal(run(c,'validData(state)'),true);
 assert.equal(run(c,'validData(JSON.parse(JSON.stringify(state)))'),true);
 assert.equal(run(c,'sortedSavedResumes()[0].name'),'Uploaded test');
 assert.equal(run(c,'jobCandidates().some(item=>item.name==="Uploaded test")'),false);
 const reloaded=await context();
 assert.equal(run(reloaded,'state.resumes.some(item=>item.name==="Uploaded test")'),true);
 assert.equal(run(reloaded,'state.resumes.find(item=>item.kind==="upload").attachment.data'),'data:text/plain;base64,'+Buffer.from('Resume test document').toString('base64'));
 await run(c,`const testOld=structuredClone(state.resumes.find(item=>item.kind!=='upload'));testOld.added='2020-01-01T00:00:00Z';testOld.updated='2026-11-22T00:00:00Z';state.resumes=state.resumes.map(item=>item.id===testOld.id?testOld:item);draft=structuredClone(testOld);saveResume();`);
 assert.equal(run(c,'state.resumes.find(item=>item.id===testOld.id).added'),'2020-01-01T00:00:00Z');
 assert.equal(run(c,'sortedSavedResumes()[0].name'),'Uploaded test');
 await run(c,`openResume(state.resumes.find(item=>item.kind==='upload').id,true)`);
 assert.equal(run(c,'sortedSavedResumes()[0].name'),'Uploaded test (copy)');
 const before=run(c,'JSON.stringify(state.resumes)');failStorage=true;
 await assert.rejects(()=>run(c,`uploadResumeFile(testFile,'Cannot save','')`),/Could not save/);
 assert.equal(run(c,'JSON.stringify(state.resumes)'),before);failStorage=false;
 c.badFile={name:'bad.pdf',size:10,arrayBuffer:async()=>Buffer.from('not a pdf!')};
 await assert.rejects(()=>run(c,`uploadResumeFile(badFile,'','')`),/does not appear/);
 c.badFile={name:'bad.html',size:10};
 await assert.rejects(()=>run(c,`uploadResumeFile(badFile,'','')`),/PDF, DOCX, or TXT/);
 c.badFile={name:'large.pdf',size:3*1024*1024};
 await assert.rejects(()=>run(c,`uploadResumeFile(badFile,'','')`),/2 MB/);
 c.badFile={name:'empty.txt',size:0};
 await assert.rejects(()=>run(c,`uploadResumeFile(badFile,'','')`),/not empty/);
 const html=run(c,'saved()');assert.match(html,/saved-number/);assert.match(html,/<time class="saved-date"[^>]*>Added/);
 console.log('Passed: upload, original bytes and metadata, reload, backup validation, newest-first order, stable addition date after edit, duplicate order, quota rollback, bad type, bad signature, oversize and empty-file validation, numbering and date markup.');
})().catch(error=>{console.error(error);process.exitCode=1});

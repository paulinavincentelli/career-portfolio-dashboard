const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const css=fs.readFileSync(root+'style.css','utf8');
const app=fs.readFileSync(root+'app.js','utf8');

// ── The thinnest weight, everywhere ───────────────────────────────
assert.match(css,/--weight:100;/,'the thinnest weight is defined once');
const weights=[...css.matchAll(/font-weight:([^;}]+)/g)].map(match=>match[1].trim());
assert.ok(weights.length>=50,'the stylesheet declares font weights');
for(const weight of weights)
  assert.equal(weight,'var(--weight)','every font weight uses the thinnest setting, found: '+weight);
assert.match(css,/-webkit-font-smoothing:antialiased/,'text renders with lighter antialiasing');

// ── All caps, except for the words the user wrote ─────────────────
assert.match(css,/body\{[^}]*text-transform:uppercase/,'the dashboard is set in all caps');
const natural=/\.paper,\.cover-letter-preview,\.uploaded-resume-text,\.job-description-text,blockquote,\.interested-role-notes,\.achievement-original p,input,textarea\{text-transform:none/;
assert.match(css,natural,'documents and typed values keep the casing their author wrote');
assert.match(css,/\.paper section>h3\{[^}]*text-transform:uppercase/,'the résumé section headings stay in caps');

// ── The résumé paper must not crop its own white background ───────
const paper=css.match(/\.paper\{([^}]*)\}/)[1];
assert.match(paper,/aspect-ratio:8\.5\/11/,'the paper keeps the US Letter proportion');
assert.ok(!paper.includes('min-height:0'),'the paper grows to its content instead of cropping the background');

// ── The repeated overview buttons are gone ─────────────────────────
const pageHead=app.match(/const pageHead =[\s\S]*?;\n/)[0];
assert.match(pageHead,/Career Portfolio Dashboard/,'the overview keeps its title');
assert.ok(!pageHead.includes('Build a résumé'),'the repeated Build a résumé button is removed');
assert.ok(!pageHead.includes('Save a job'),'the repeated Save a job button is removed');
assert.match(app,/<section class="panel overview-path"><div><h2>Build a résumé<\/h2>/,'the Build a résumé card remains');
assert.match(app,/<section class="panel overview-path"><div><h2>Save a job<\/h2>/,'the Save a job card remains');

// ── Supporting documents: upload and view in the same place ───────
assert.match(app,/"upload-supporting-document":uploadSupportingDocument/,'the upload action is wired');
assert.match(app,/"view-supporting-document":id=>openSupportingDocument\(id\)/,'the view action is wired');
assert.match(app,/"remove-supporting-document":id=>removeSupportingDocument\(id\)/,'the remove action is wired');
assert.match(app,/function supportingDocumentsPanel\(\)/,'the builder renders a supporting documents panel');
assert.match(css,/\.supporting-item\{/,'supporting documents are styled');

const blank={profile:{name:'Fixture Person',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[]};
let server={revision:1,state:structuredClone(blank)};
const fetch=async (url,request)=>{
  assert.equal(url,'/api/portfolio');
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
  const context=vm.createContext({document,fetch,localStorage:{getItem:()=>null,setItem(){throw Error('Browser storage must not be written');}},structuredClone,location:{hash:'#builder'},window:{addEventListener(){}},URL,Blob,Uint8Array,queueMicrotask,FileReader:Reader,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},console});
  for(const file of ['seed.js','search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(root+file,'utf8'),context);
  vm.runInContext('openAtsReview=()=>{};atsScanPending=()=>{}',context);
  await vm.runInContext('readServerWorkspace()',context);
  return context;
}
const run=(context,source)=>vm.runInContext(source,context);


(async()=>{
  const ctx=await context();
  await run(ctx,'draft=newDraft();draft.name="Fixture draft";');
  ctx.testFile={name:'evidence.txt',size:20,arrayBuffer:async()=>Buffer.from('Supporting evidence')};
  await run(ctx,'uploadSupportingDocumentFile(testFile,"Portfolio link")');
  assert.equal(run(ctx,'draft.supporting.length'),1);
  assert.equal(run(ctx,'draft.supporting[0].name'),'evidence.txt');
  assert.equal(run(ctx,'draft.supporting[0].title'),'Portfolio link');
  assert.equal(run(ctx,'validResumeAttachment(draft.supporting[0])'),true);
  assert.equal(run(ctx,'validSupportingDocuments(draft.supporting)'),true);

  const panel=run(ctx,'supportingDocumentsPanel()');
  assert.match(panel,/Supporting documents/,'the panel is titled');
  assert.match(panel,/upload-supporting-document/,'the panel offers the upload option');
  assert.match(panel,/view-supporting-document/,'the panel offers a way to view the uploaded file');
  assert.match(panel,/evidence.txt/,'the uploaded file is listed');

  await run(ctx,'saveResume()');
  assert.equal(run(ctx,'state.resumes.at(-1).supporting.length'),1);
  assert.equal(run(ctx,'state.resumes.at(-1).supporting[0].name'),'evidence.txt');
  assert.equal(run(ctx,'validData(state)'),true);

  await run(ctx,'state.resumes.at(-1).supporting[0].data="data:text/plain;base64,zzz"');
  assert.equal(run(ctx,'validData(state)'),false);
  const good='data:text/plain;base64,'+Buffer.from('Supporting evidence').toString('base64');
  await run(ctx,'state.resumes.at(-1).supporting[0].data='+JSON.stringify(good));
  assert.equal(run(ctx,'validData(state)'),true);

  const reloaded=await context();
  assert.equal(run(reloaded,'state.resumes[0].supporting[0].title'),'Portfolio link');

  console.log('Passed: thinnest weight everywhere, all caps with user text left alone, the résumé paper keeps its full white background, the repeated overview buttons are gone, and supporting documents can be uploaded, listed and viewed.');
})().catch(error=>{console.error(error);process.exitCode=1});

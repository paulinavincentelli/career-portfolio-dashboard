const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const html=fs.readFileSync(root+'index.html','utf8');
const app=fs.readFileSync(root+'app.js','utf8');
const css=fs.readFileSync(root+'style.css','utf8');

// ── The dashboard offers the assistant ──────────────────────────────
assert.match(html,/<a href="#ai" data-view="ai">AI<\/a>/,'the navigation links to the AI assistant');
assert.match(app,/ai:"AI assistant"/,'the view is named in the page titles');
assert.match(app,/ai:aiPage/,'the view is registered with the router');
assert.match(app,/fetch\("\/api\/ai"/,'the prompt is posted to the local server');
assert.match(app,/"send-ai":sendAiPrompt/,'the send action is wired');
assert.match(app,/"copy-ai":/,'the copy action is wired');
assert.match(app,/"clear-ai":/,'the clear action is wired');
assert.match(css,/\.ai-reply\{[^}]*white-space:pre-wrap/,'the reply keeps the line breaks Ollama wrote');
assert.match(css,/\.ai-reply,code\{text-transform:none/,'the reply and the commands keep their own casing');

const blank={profile:{name:'',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[]};
let server={revision:1,state:structuredClone(blank)};
const calls=[];
const fetch=async (url,request)=>{
  calls.push({url,request});
  if(url==='/api/portfolio'){
    if(request?.method==='POST'){
      const {state,base_revision}=JSON.parse(request.body);
      server={state,revision:server.revision+1};
    }
    return {ok:true,status:200,json:async()=>structuredClone(server)};
  }
  if(url==='/api/ollama') return {ok:true,status:200,json:async()=>({available:true,model:'test-chat:latest'})};
  if(url==='/api/ai') return {ok:true,status:200,json:async()=>({model:'test-chat:latest',reply:'First line\nSecond line'})};
  return {ok:false,status:404,json:async()=>({error:'not found'})};
};
const nodes=new Map();
const makeNode=()=>({innerHTML:'',textContent:'',value:'',hidden:true,style:{},dataset:{},
  focus(){},setAttribute(){},removeAttribute(){},addEventListener(){},closest(){return null;},
  contains(){return false;},querySelector(){return makeNode();},querySelectorAll(){return [];}});
const document={body:{classList:{toggle(){},add(){},remove(){}}},
  querySelector(selector){if(!nodes.has(selector))nodes.set(selector,makeNode());return nodes.get(selector);},
  querySelectorAll(){return [];},addEventListener(){},createElement(){return makeNode();}};
class Reader {readAsDataURL(blob){blob.arrayBuffer().then(bytes=>{this.result='data:'+blob.type+';base64,'+Buffer.from(bytes).toString('base64');this.onload();}).catch(()=>this.onerror());}}

(async()=>{
  const context=vm.createContext({document,fetch,localStorage:{getItem:()=>null,setItem(){throw Error('Browser storage must not be written');}},
    structuredClone,location:{hash:'#ai'},window:{addEventListener(){}},navigator:{clipboard:{writeText:async()=>{}}},
    URL,Blob,Uint8Array,queueMicrotask,FileReader:Reader,crypto:require('node:crypto').webcrypto,
    setTimeout:()=>0,clearTimeout(){},console});
  for(const file of ['seed.js','search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(root+file,'utf8'),context);
  vm.runInContext('openAtsReview=()=>{};atsScanPending=()=>{}',context);
  await vm.runInContext('readServerWorkspace()',context);
  const run=source=>vm.runInContext(source,context);

  // ── The view offers a prompt and explains who answers it ──────────
  const page=run('aiPage()');
  assert.match(page,/id="ai-prompt"/,'the assistant offers a prompt box');
  assert.match(page,/data-action="send-ai"/,'the assistant can send the prompt');
  assert.match(page,/Ollama/,'the assistant names the local service that answers');

  // ── The answer is shown with its own line breaks, escaped ─────────
  run('aiState.reply="Line one\\n<b>bold</b>";aiState.model="test-chat:latest";');
  const answered=run('aiPage()');
  assert.match(answered,/class="ai-reply"/,'the response is displayed');
  const shown=run('e("Line one\\n<b>bold</b>")');
  assert.ok(answered.includes(shown),'the response keeps its line breaks and is escaped');
  assert.ok(!answered.includes('<b>bold</b>'),'the reply is never injected as raw markup');
  assert.match(answered,/test-chat:latest/,'the response names the model that answered');

  // ── Sending posts the prompt to the local endpoint ────────────────
  run('document.querySelector("#ai-prompt").value="Summarise my experience";');
  await run('sendAiPrompt()');
  const aiCall=calls.find(call=>call.url==='/api/ai');
  assert.ok(aiCall,'the prompt is sent to /api/ai');
  assert.equal(aiCall.request.method,'POST');
  assert.deepEqual(JSON.parse(aiCall.request.body),{prompt:'Summarise my experience'});
  assert.equal(run('aiState.reply'),'First line\nSecond line');
  assert.equal(run('aiState.model'),'test-chat:latest');
  assert.equal(run('aiState.error'),'');

  // ── Clearing empties the panel ───────────────────────────────────
  run('actions["clear-ai"]()');
  assert.equal(run('aiState.reply'),'');
  assert.equal(run('aiState.prompt'),'');

  console.log('Passed: the dashboard sends a prompt to the local AI endpoint, shows the reply with its own line breaks, and can clear it again.');
})().catch(error=>{console.error(error);process.exitCode=1});

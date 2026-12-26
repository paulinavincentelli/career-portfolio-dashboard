const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const blank={profile:{name:'Fixture Person',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[]};
const stamp='2025-01-01T00:00:00Z';
let server={revision:1,state:{...blank,resumes:[
  {id:'builder-resume',name:'Fixture draft',target:'Fixture role',description:'',summary:'',added:stamp,updated:stamp,roles:[],achievements:[],skills:[]},
  {id:'upload-resume',name:'Uploaded résumé',target:'',kind:'upload',added:'2025-02-02T00:00:00Z',updated:'2025-02-02T00:00:00Z',
    description:'',summary:'',roles:[],achievements:[],skills:[],
    attachment:{name:'resume.pdf',type:'text/plain',size:10,data:'data:text/plain;base64,'+Buffer.from('0123456789').toString('base64')}}
]}};
const fetch=async (url,request)=>{
  assert.equal(url,'/api/portfolio');
  if(request.method==='POST'){
    const {state,base_revision}=JSON.parse(request.body);
    if(base_revision!==server.revision)return {ok:false,status:409,json:async()=>({...server,error:'Conflict'})};
    server={state,base_revision:server.revision+1};
  }
  return {ok:true,status:200,json:async()=>structuredClone(server)};
};
function element(overrides={}){
  const listeners={};
  return {
    innerHTML:'',textContent:'',value:'',hidden:true,style:{},dataset:{},offsetWidth:240,offsetHeight:120,
    addEventListener(type,fn){(listeners[type]||(listeners[type]=[])).push(fn);},
    removeEventListener(){},
    fire(type,event){(listeners[type]||[]).forEach(fn=>fn(event));},
    getBoundingClientRect(){return {left:100,right:300,top:80,bottom:110,width:200,height:30};},
    contains(node){return node===this;},
    closest(){return null;},
    querySelector(){return null;},querySelectorAll(){return [];},
    setAttribute(){},removeAttribute(){},
    classList:{add(){},remove(){},toggle(){},contains(){return false;}},
    ...overrides
  };
}
async function context(){
  const timers=new Set();
  const link=element(),panel=element(),dropdown=element({classList:{add(){},remove(){},toggle(){},contains(){return true;}}});
  link.closest=selector=>selector==='.nav-dropdown'?dropdown:null;
  const nodes={'nav-saved-resumes':link,'resume-preview-panel':panel};
  const document={querySelector(s){return element();},querySelectorAll(){return [];},addEventListener(){},
    getElementById(id){return nodes[id]||element();}};
  const c=vm.createContext({document,fetch,localStorage:{getItem:()=>null,setItem(){throw Error('Browser storage must not be written');}},
    structuredClone,location:{hash:'#saved'},window:{addEventListener(){},innerWidth:1440,innerHeight:900},URL,Blob,Uint8Array,
    queueMicrotask,FileReader:class {},crypto:require('node:crypto').webcrypto,console,
    MutationObserver:class {constructor(fn){this.fn=fn;}observe(){this.fn();}disconnect(){}},
    setTimeout(fn){timers.add(fn);return fn;},clearTimeout(fn){timers.delete(fn);}});
  for(const f of ['seed.js','search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),c);
  vm.runInContext('openAtsReview=()=>{};atsScanPending=()=>{}',c);
  await vm.runInContext('readServerWorkspace()',c);
  return {c,timers,link,panel};
}
const run=(c,s)=>vm.runInContext(s,c);
(async()=>{
  // The RÉSUMÉS menu must escape the nav pill's horizontal scroll container, otherwise the
  // "Resume" item is clipped away and the hover preview can never be reached.
  const css=fs.readFileSync(root+'style.css','utf8');
  assert.match(css,/\.top-pill-nav \.nav-dropdown-menu\{position:fixed;/,'The dropdown menu is fixed so it is not clipped by the nav overflow');

  const {c,timers,link,panel}=await context();

  // Hovering the "Saved résumés" dropdown item opens the floating preview panel.
  link.fire('mouseenter',{});
  assert.equal(panel.style.display,'block','Hovering Saved résumés shows the preview panel');
  assert.match(panel.innerHTML,/Fixture draft/,'Preview lists the saved builder résumé');
  assert.match(panel.innerHTML,/Uploaded résumé/,'Preview lists the uploaded résumé');
  assert.match(panel.innerHTML,/resume\.pdf · Uploaded file/,'Preview labels the uploaded source');
  assert.match(panel.innerHTML,/Editable builder draft/,'Preview labels the builder draft');
  assert.match(panel.innerHTML,/data-id="upload-resume"/,'Preview items carry their résumé id');

  // The panel stays reachable across the gap between the link and the panel.
  link.fire('mouseleave',{});
  panel.fire('mouseenter',{});
  for(const timer of [...timers]){timers.delete(timer);timer();}
  assert.equal(panel.style.display,'block','Panel stays open while the pointer is over it');

  // Leaving both the link and the panel closes it.
  panel.fire('mouseleave',{});
  for(const timer of [...timers]){timers.delete(timer);timer();}
  assert.equal(panel.style.display,'none','Panel closes after the pointer leaves it');

  // Clicking a preview entry opens that résumé.
  let opened=null;
  run(c,'globalThis.opened=null;openResume=(id,duplicate)=>{globalThis.opened=[id,duplicate];};');
  link.fire('mouseenter',{});
  const target={closest:selector=>selector==='[data-id]'?{dataset:{id:'upload-resume'}}:null};
  panel.fire('click',{target});
  const result=run(c,'globalThis.opened');
  assert.equal(result[0],'upload-resume','Clicking an entry opens that résumé');
  assert.equal(result[1],false,'Opening from the preview never duplicates the résumé');
  assert.equal(panel.style.display,'none','Panel closes after choosing a résumé');

  // Résumé names are escaped before they reach the panel.
  run(c,'state.resumes.push({id:"unsafe",name:"<script>alert(1)</script>",target:"<b>x</b>",description:"",summary:"",added:"2025-01-01T00:00:00Z",updated:"2025-01-01T00:00:00Z",roles:[],achievements:[],skills:[]});');
  link.fire('mouseenter',{});
  assert.doesNotMatch(panel.innerHTML,/<script>/,'Résumé names are escaped in the preview');
  assert.match(panel.innerHTML,/alert\(1\)/,'Escaped résumé name is still readable');

  // With no saved résumés the panel explains the empty state.
  run(c,'state.resumes=[];');
  link.fire('mouseenter',{});
  assert.match(panel.innerHTML,/No saved résumés yet/,'Empty state is explained');

  console.log('Passed: Saved résumés hover preview lists saved résumés, escapes names, survives the pointer gap, closes on leave, and opens the chosen résumé.');
})();

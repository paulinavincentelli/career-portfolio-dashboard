const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const src=path.resolve(__dirname,'../dist');
const stamp='2026-01-01T00:00:00.000Z';
const makeJob=(id,title)=>({id,title,company:'Fixture employer',location:'',url:'https://example.com/'+id,description:'',notes:'',status:'To review',added_at:stamp,updated_at:stamp});
const legacy={profile:{name:'Fixture',contact:'',summary:'',education:''},roles:[],skills:[],achievements:[],resumes:[],interestedRoles:[makeJob('initial','Initial listing')]};
let server={state:null,revision:0},writes=0,offline=false,old=false,hold=null;
const response=(status,body)=>({status,ok:status<400,json:async()=>structuredClone(body)});
async function fetch(url,options){
 assert.equal(url,'/api/portfolio');
 if(offline)throw Error('offline');
 if(old)return response(404,{});
 if(options.method==='GET')return response(200,server);
 const payload=JSON.parse(options.body);
 if(hold)await hold;
 if(payload.base_revision!==server.revision)return response(409,{...server,error:'Conflict'});
 server={state:payload.state,revision:server.revision+1};writes++;
 return response(200,server);
}
function client(copy){
 const nodeMap=new Map(), events={}, local=copy?JSON.stringify(copy):null;
 class FormData {constructor(form){this.entries=form.entries;}[Symbol.iterator](){return this.entries[Symbol.iterator]();}get(k){return this.entries.find(e=>e[0]===k)?.[1];}has(k){return this.get(k)!==undefined;}getAll(k){return this.entries.filter(e=>e[0]===k).map(e=>e[1]);}}
 const env=vm.createContext({
  URL,AbortController,structuredClone,FormData,fetch,Blob,queueMicrotask,crypto:require('node:crypto').webcrypto,
  setTimeout:()=>0,clearTimeout(){},window:{addEventListener(){},scrollTo(){}},location:{hash:'#overview'},
  localStorage:{getItem:()=>local,setItem(){throw Error('Unexpected browser storage write');}},
  document:{addEventListener(name,fn){(events[name]??=[]).push(fn);},querySelector(sel){
   if(!nodeMap.has(sel))nodeMap.set(sel,{value:'',innerHTML:'',hidden:true,open:false,isConnected:true,elements:{},setAttribute(){},removeAttribute(){},close(){this.open=false;},showModal(){this.open=true;},querySelector(s){return env.document.querySelector(s);},querySelectorAll(){return [];},addEventListener(name,fn){this[name]=fn;}});
   return nodeMap.get(sel);
  },querySelectorAll(){return [];}}
 });
 for(const file of ['search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(path.join(src,file),'utf8'),env);
 const run=s=>vm.runInContext(s,env);
 return {run,node:s=>env.document.querySelector(s),events,env,raw:local};
}
const event=(target)=>({target,preventDefault(){}});
(async()=>{
 const a=client(legacy), b=client({...legacy,interestedRoles:[makeJob('old','Browser-only job')]});
 await a.run('readServerWorkspace()');await b.run('readServerWorkspace()');
 assert.equal(writes,0);
 assert.match(a.run('newWorkspaceIntro()'),/Review browser import/);
 await assert.rejects(()=>a.run('commitWorkspace(emptyWorkspace())'),/initialize/);
 assert.equal(writes,0);
 a.run('setupWorkspace(true)');await a.node('#confirm-delete').click();
 assert.equal(writes,1);assert.equal(server.state.interestedRoles[0].id,'initial');
 b.run('setupWorkspace(true)');await b.node('#confirm-delete').click();
 assert.equal(writes,1);assert.equal(b.run('workspaceStatus'),'conflict');
 assert.equal(b.run('legacyRaw'),b.raw);
 await b.run('readServerWorkspace()');
 assert.equal(b.run('state.interestedRoles[0].id'),'initial');
 b.run('compareBrowserWorkspace()');
 assert.match(b.node('dialog').innerHTML,/Browser-only job/);
 b.node('#import-browser-jobs').entries=[['job','old']];await b.node('#import-browser-jobs').submit(event());
 assert.deepEqual(server.state.interestedRoles.map(x=>x.id),['initial','old']);
 await a.run('readServerWorkspace()');
 a.run('editInterestedRole()');
 const form=a.node('#interested-role-form');
 form.entries=[['title','Added fixture listing'],['company','Fixture Company'],['location',''],['url','https://example.com/new'],['description',''],['notes',''],['status','To review']];
 let release;hold=new Promise(resolve=>release=resolve);const pending=form.submit(event());
 assert.equal(a.run('state.interestedRoles.length'),2);
 release();hold=null;await pending;
 assert.equal(server.state.interestedRoles.length,3);
 const added=server.state.interestedRoles[0];
 a.run('editInterestedRole(state.interestedRoles[0].id)');
 form.entries=form.entries.map(pair=>pair[0]==='notes'?['notes','Edited fixture notes']:pair);
 await form.submit(event());
 assert.equal(server.state.interestedRoles[0].notes,'Edited fixture notes');
 const target={dataset:{roleStatus:added.id},value:'Applied'};
 await a.events.change[0](event(target));assert.equal(server.state.interestedRoles[0].status,'Applied');
 target.value='Interviewing';offline=true;
 await a.events.change[0](event(target));assert.equal(target.value,'Applied');assert.equal(server.state.interestedRoles[0].status,'Applied');
 offline=false;
 const profileForm={dataset:{form:'profile'},entries:[['name','Fixture adjusted'],['summary',''],['education',''],['contact','']],querySelectorAll:()=>[],isConnected:true};
 await a.events.submit.at(-1)(event(profileForm));assert.equal(server.state.profile.name,'Fixture adjusted');
 await b.events.submit.at(-1)(event({...profileForm,entries:[['name','Lost change'],...profileForm.entries.slice(1)]}));
 assert.equal(server.state.profile.name,'Fixture adjusted');assert.equal(b.run('workspaceStatus'),'conflict');
 await a.run('commitWorkspace({...state,roles:[{id:"fixture-role",title:"Engineer",company:"Fixture",dates:"2020",location:""}]})');
 a.run('actions["delete-entry"]("role:fixture-role")');await a.node('#confirm-delete').click();assert.deepEqual(server.state.roles,[]);
 await a.events.submit.at(-1)(event({dataset:{form:'restore'},entries:[['backup',{text:async()=>JSON.stringify(legacy)}]]}));
 assert.equal(server.state.profile.name,'Fixture adjusted');
 await a.node('#confirm-delete').click();assert.equal(server.state.profile.name,'Fixture');assert.equal(server.state.interestedRoles.length,1);
 const originalChoice={value:'To review',checked:false},nextChoice={value:'Interested',checked:true};
 const menu={open:true,querySelectorAll:()=>[originalChoice,nextChoice],querySelector:()=>({focus(){}})};
 const radio={type:'radio',dataset:{roleStatus:'initial'},value:'Interested',closest:()=>menu};
 offline=true;
 await a.events.change[0](event(radio));
 assert.equal(radio.value,'Interested','Failed save must not rewrite the radio option value');
 assert.equal(originalChoice.checked,true);assert.equal(nextChoice.checked,false);assert.equal(menu.open,false);
 assert.equal(server.state.interestedRoles[0].status,'To review','Failed radio change preserves the server status');
 offline=false;nextChoice.checked=true;originalChoice.checked=false;
 await a.events.change[0](event(radio));assert.equal(server.state.interestedRoles[0].status,'Interested','Colored menu uses the same server-backed save path');
 await a.run(`commitWorkspace({...state,skills:[{id:'wireless',name:'Wireless fixture',category:'Wireless'},
   {id:'zeta',name:'Zeta fixture',category:'Automation'},{id:'alpha',name:'Alpha fixture',category:'Automation'}]})`);
 assert.deepEqual(JSON.parse(a.run('JSON.stringify(sortedSkills().map(item=>item.id))')),['alpha','zeta','wireless'],'Skills sort by category and then name');
 assert.match(a.run('collection("skills")'),/3 skills · 2 categories/);
 assert.match(a.run('collectionResults("skills")'),/Added date not recorded/,'Legacy skills get no fabricated date');
 a.run(`collectionFilter.query='Zeta'`);
 assert.match(a.run('collectionResults("skills")'),/Skill 2 of 3/,'Filtering retains the skill number from the full sorted list');
 assert.doesNotMatch(a.run('collectionResults("skills")'),/Wireless fixture/);
 a.run(`collectionFilter.query=''`);
 const skillForm={dataset:{form:'skill'},entries:[['name','New skill fixture'],['category','Quality']],querySelectorAll:()=>[],isConnected:true};
 await a.events.submit.at(-1)(event(skillForm));
 const skill=server.state.skills[0];assert(Number.isFinite(Date.parse(skill.added_at)),'New skills get an added timestamp');
 await b.run('readServerWorkspace()');assert.equal(b.run(`state.skills.find(item=>item.id==='${skill.id}').added_at`),skill.added_at,'Added date survives a second client read');
 skillForm.dataset.id=skill.id;skillForm.entries=[['name','Edited skill fixture'],['category','Leadership']];
 await a.events.submit.at(-1)(event(skillForm));
 assert.equal(server.state.skills.find(item=>item.id===skill.id).added_at,skill.added_at,'Editing preserves the original addition date');
 assert.equal(server.state.skills.find(item=>item.id===skill.id).name,'Edited skill fixture');
 skillForm.dataset.id='wireless';skillForm.entries=[['name','Edited legacy fixture'],['category','Wireless']];
 await a.events.submit.at(-1)(event(skillForm));
 assert.equal(server.state.skills.find(item=>item.id==='wireless').added_at,undefined,'Editing a legacy skill does not invent its original date');
 offline=true;skillForm.entries=[['name','Failed edit'],['category','Wireless']];
 await a.events.submit.at(-1)(event(skillForm));
 assert.equal(server.state.skills.find(item=>item.id==='wireless').name,'Edited legacy fixture');offline=false;
 const c=client(legacy);old=true;await c.run('readServerWorkspace()');assert.equal(c.run('workspaceStatus'),'offline');assert.equal(c.run('state.interestedRoles.length'),1);
 await assert.rejects(()=>c.run('commitWorkspace(emptyWorkspace())'),/initialize/);
 assert.equal(c.run('legacyRaw'),c.raw);
 console.log('Passed: explicit first-run setup, 2-client conflict and refresh, source-preserving selected job import, role add/edit/status and pending ACK, offline rollback, guarded profile edits, deletion, confirmed restore, and old-backend read-only preview.');
 console.log('Passed: alphabetical skill categories and names, total counts, stable filtered numbering, honest legacy dates, durable new timestamps, edit preservation, second-client reads, and failed-save rollback.');
})().catch(error=>{console.error(error);process.exitCode=1;});

const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../dist');
function startup(outcomes){
  const scripts=[],events={},timers=new Set(),panel={};
  const title={textContent:'Loading dashboard…',isConnected:true,closest:()=>panel};
  const status={textContent:'Loading',setAttribute(key,value){this[key]=value;}};
  const main={replaceChildren(value){assert.equal(value,panel);title.isConnected=true;}};
  const window={addEventListener:(name,fn)=>events[name]=fn};
  const context={window,document:{getElementById:id=>({'startup-title':title,'startup-status':status,main}[id]),createElement:()=>({remove(){this.removed=true;}}),head:{appendChild(script){
    scripts.push(script);
    const outcome=outcomes[scripts.length-1];
    if(outcome==='network-error')script.onerror();
    if(outcome==='loaded'){window.careerDashboardReady=true;script.onload();}
    if(outcome==='runtime-error'){title.isConnected=false;events.error({filename:'http://127.0.0.1:58325/dashboard.js'});script.onload();}
  }}},setTimeout(fn){timers.add(fn);return fn;},clearTimeout(fn){timers.delete(fn);}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'startup.js'),'utf8'),context);
  return {scripts,events,title,status,window,timers};
}
let s=startup(['loaded']);assert.equal(s.scripts.length,1);assert.equal(s.window.careerDashboardReady,true);assert.equal(s.timers.size,0);
s=startup(['network-error','network-error','loaded']);assert.equal(s.scripts.length,3);assert.equal(s.window.careerDashboardReady,true);assert.equal(s.timers.size,0);
assert(s.scripts[0].removed && s.scripts[1].removed);assert.equal(new Set(s.scripts.map(script=>script.src)).size,3,'Retries use distinct request URLs');
s=startup(['network-error','network-error','network-error']);assert.equal(s.scripts.length,3,'Failed loads are bounded');assert.equal(s.title.textContent,'Dashboard could not start');assert.match(s.status.textContent,/saved portfolio has not been changed/);assert.equal(s.status.role,'alert');
s=startup(['runtime-error']);assert.equal(s.title.isConnected,true,'Runtime failure restores a visible recovery panel');assert.equal(s.scripts.length,1,'Runtime errors do not re-execute partially initialized scripts');assert.equal(s.title.textContent,'Dashboard could not start');
s=startup(['pending']);[...s.timers][0]();assert.match(s.status.textContent,/taking too long/);assert.equal(s.scripts.length,1,'Timeout does not start duplicate application instances');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/Reload dashboard/);assert.match(html,/noscript/);assert.doesNotMatch(html,/<script defer src="(?:app|search)\.js"/);
const bundle=fs.readFileSync(path.join(root,'dashboard.js'),'utf8');new vm.Script(bundle);assert(bundle.indexOf('const jobSearch =')<bundle.indexOf('const paths ='),'Dependent modules precede app startup');
console.log('Passed: atomic application loading, bounded network retries, recovery after repeated failure, runtime-error recovery, timeout without duplicate execution, and static loading/reload fallback.');

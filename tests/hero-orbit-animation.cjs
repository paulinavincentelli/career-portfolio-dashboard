const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const css=fs.readFileSync(root+'style.css','utf8');
const app=fs.readFileSync(root+'app.js','utf8');

// Every layer of the black wireframe (dot grid, wireframe grid, orbit rings, satellites)
// must animate, and it must animate slowly.
const slow=(selector,animation,minSeconds)=>{
  const rule=css.match(new RegExp(selector+'\\{([^}]*)\\}'));
  assert.ok(rule,selector+' is styled');
  const found=rule[1].match(new RegExp('animation:'+animation+'\\s+(\\d+(?:\\.\\d+)?)s'));
  assert.ok(found,selector+' animates with '+animation);
  assert.ok(Number(found[1])>=minSeconds,selector+' animates slowly ('+found[1]+'s >= '+minSeconds+'s)');
  assert.match(rule[1],/infinite/,'the animation loops forever');
};
slow('\\.hero','hero-dots',40);
slow('\\.hero-art','hero-grid',40);
slow('\\.orbit','orbit-1',40);
slow('\\.orbit-track','track-1',40);

for(const name of ['hero-dots','hero-grid','orbit-1','orbit-2','orbit-3','orbit-4','track-1','track-2','sweep-1','sweep-2'])
  assert.match(css,new RegExp('@keyframes '+name+'\\{'),name+' has keyframes');

// The satellites are decorative, so honour the OS "reduce motion" setting.
assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{[^}]*\.hero[^}]*animation:none/,
  'reduced motion disables the hero animation');
assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{[^}]*\.orbit-point\{animation:none/,
  'reduced motion freezes the satellites');

// The hero art renders one track per satellite, each carrying a glowing point.
assert.match(app,/<span class="orbit-track"><span class="orbit-point"><\/span><\/span>/,
  'the hero art renders an orbit track with a satellite');
assert.match(app,/<span class="orbit-track tilted"><span class="orbit-point"><\/span><\/span>/,
  'the hero art renders a tilted orbit track with a satellite');
assert.doesNotMatch(app,/orbit-point (first|last)/,'the old fixed satellite positions are gone');

// A satellite must ride exactly on its host orbit, otherwise it drifts off the ring.
// Ring 1 is a 254x204 ellipse inside the 340x340 art, so its vertical scale is 204/254.
const artSize=Number(css.match(/\.hero-art\{[^}]*width:(\d+)px;height:(\d+)px/)[1]);
const inset=css.match(/\.orbit\{[^}]*inset:(\d+)px (\d+)px/);
const ringWidth=artSize-2*Number(inset[2]);
const ringHeight=artSize-2*Number(inset[1]);
const ratio=ringHeight/ringWidth;
const trackScale=name=>{
  const found=css.match(new RegExp('@keyframes '+name+'\\{from\\{transform:rotate\\(-?[\\d.]+deg\\) scale\\(([\\d.]+),([\\d.]+)\\)'));
  assert.ok(found,name+' scales its path');
  return {x:Number(found[1]),y:Number(found[2])};
};
const trackAngle=name=>Number(css.match(new RegExp('@keyframes '+name+'\\{from\\{transform:rotate\\((-?[\\d.]+)deg\\)'))[1]);
const ringScaleX=n=>Number(css.match(new RegExp('\\.orbit:nth-child\\('+n+'\\)\\{transform:rotate\\(-?[\\d.]+deg\\) scaleX\\(([\\d.]+)\\)'))[1]);
const flat=trackScale('track-1');
assert.equal(flat.x,1,'the flat track keeps the ring width');
assert.ok(Math.abs(flat.y-ratio)<0.005,'the flat track matches the ring aspect ratio ('+flat.y+' ~ '+ratio.toFixed(3)+')');
const tilted=trackScale('track-2');
assert.ok(Math.abs(tilted.x-ringScaleX(2))<0.005,'the tilted track matches its ring width scale');
assert.ok(Math.abs(tilted.y-ratio)<0.005,'the tilted track matches the ring aspect ratio');

// A track must turn by exactly the same angles as the ring it shadows, otherwise the
// satellite slides off the ring over time.
assert.equal(trackAngle('track-1'),0,'the flat track starts level with its ring');
assert.equal(trackAngle('track-2'),Number(css.match(/\.orbit:nth-child\(2\)\{transform:rotate\((-?[\d.]+)deg\)/)[1]),
  'the tilted track starts at its ring angle');
assert.match(css,/@keyframes track-2\{from\{transform:rotate\(35deg\) scale\(\.72,\.803\)\}to\{transform:rotate\(395deg\)/,
  'the tilted track turns with its ring');
assert.match(css,/@keyframes track-1\{from\{transform:rotate\(0deg\) scale\(1,\.803\)\}to\{transform:rotate\(360deg\)/,
  'the flat track turns with its ring');

// The satellite sweeps around its ring on its own slower orbit.
assert.match(css,/\.orbit-point\{[^}]*animation:sweep-1 (\d+)s/,'the satellite sweeps its ring');
assert.ok(Number(css.match(/\.orbit-point\{[^}]*animation:sweep-1 (\d+)s/)[1])>=20,'the sweep is slow');
assert.match(css,/\.orbit-track\.tilted \.orbit-point\{[^}]*animation:sweep-2 (\d+)s/,'the tilted satellite sweeps its ring');
assert.match(css,/@keyframes sweep-1\{from\{transform:rotate\(0deg\) translateX\(127px\)\}/,'the sweep traces the ring');
// With motion switched off the satellites must still rest on their orbits, not stack in the middle.
assert.match(css,/\.orbit-point\{[^}]*transform:translateX\(127px\)/,'the satellite rests on its orbit');
assert.match(css,/\.orbit-track\.tilted \.orbit-point\{transform:rotate\(35deg\) translateX\(91\.44px\)/,
  'the tilted satellite rests on its orbit');

// Both tracks and their host rings must share a duration and direction so they stay locked.
const duration=css.match(/\.orbit\{[^}]*animation:orbit-1 (\d+)s/)[1];
assert.equal(css.match(/\.orbit-track\{[^}]*animation:track-1 (\d+)s/)[1],duration,'the flat satellite shares its ring period');
const tiltedDuration=css.match(/\.orbit:nth-child\(2\)\{[^}]*animation:orbit-2 (\d+)s/)[1];
assert.equal(css.match(/\.orbit-track\.tilted\{animation:track-2 (\d+)s/)[1],tiltedDuration,'the tilted satellite shares its ring period');

// Render the overview for a person with a current role and confirm the art ships.
const element=()=>({innerHTML:'',textContent:'',value:'',hidden:true,style:{},dataset:{},offsetWidth:240,offsetHeight:120,
  addEventListener(){},removeEventListener(){},getBoundingClientRect(){return {left:0,right:0,top:0,bottom:0,width:0,height:0};},
  contains(){return false;},closest(){return null;},querySelector(){return null;},querySelectorAll(){return [];},
  setAttribute(){},removeAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false;}}});
const c=vm.createContext({document:{querySelector(){return element();},querySelectorAll(){return [];},addEventListener(){},
  getElementById(){return element();}},fetch:async()=>({ok:true,status:200,json:async()=>({revision:1,state:{}})}),
  localStorage:{getItem:()=>null,setItem(){}},structuredClone,location:{hash:'',search:''},
  window:{addEventListener(){},innerWidth:1440,innerHeight:900},URL,Blob,Uint8Array,queueMicrotask,
  FileReader:class {},crypto:require('node:crypto').webcrypto,console,MutationObserver:class {observe(){}disconnect(){}},
  setTimeout(){},clearTimeout(){},Intl,Date,Math,JSON});
for(const f of ['seed.js','search.js','ats.js','app.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),c);
vm.runInContext(`state.roles=[{id:'r1',title:'Founder',company:'Studio',dates:'2020 – Present',location:'Remote',current:true}];
  state.skills=[];state.achievements=[];state.resumes=[];`,c);
const html=vm.runInContext('overview()',c);
assert.match(html,/class="hero-art"/,'the overview renders the hero art');
assert.match(html,/class="orbit-track"/,'the rendered hero art carries an orbit track');
assert.match(html,/class="orbit-point"/,'the rendered hero art carries a satellite');

console.log('Passed: the black wireframe, its dot grid, orbit rings and satellites all animate in slow motion, stay locked to their orbits, and respect reduced motion.');

const fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../dist')+'/';
const css=fs.readFileSync(root+'style.css','utf8');

// The top bar menu stack is the app's one typeface.
const TOP_BAR='ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace';
assert.match(css,/--mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;/,
  'the app defines the top bar font stack once');
assert.match(css,/:root\{[^}]*font-family:var\(--mono\);/,'the whole app inherits the top bar font');
assert.match(css,/\.top-pill-nav \.nav-center>a[^}]*font-family:var\(--mono\);/,
  'the top bar menu uses the shared font');
assert.match(css,/\.top-pill-nav \.nav-dropdown-menu a[^}]*font-family:var\(--mono\);/,
  'the dropdown menu uses the shared font');

// No rule may reintroduce a different typeface.
const families=[...css.matchAll(/font-family:([^;}]+)/g)].map(m=>m[1].trim());
assert.ok(families.length>=9,'the stylesheet declares its fonts');
for(const family of families)
  assert.equal(family,'var(--mono)','every font-family uses the shared font, found: '+family);
// Elements the browser defaults to monospace must not fall back to the platform mono.
assert.match(css,/kbd,code,pre,samp\{font-family:var\(--mono\)\}/,
  'keyboard hints and code blocks use the shared font');

// The size hierarchy must survive the typeface swap.
const rules=[...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m=>({selectors:m[1].trim().split(',').map(s=>s.trim()),body:m[2]}));
const ruleFor=selector=>rules.find(r=>r.selectors.includes(selector));
const sizes=[
  ['.top-pill-nav .nav-center>a','font-size:11px'],
  ['.top-pill-nav .brand-title','font-size:11px'],
  ['.top-pill-nav .nav-cta','font-size:10px'],
  ['.kicker','font-size:11px'],
  ['.top-pill-nav .nav-dropdown-menu a','font-size:13px'],
  ['.workspace-intro h1','font-size:1.4rem'],
  ['.hero h2','font-size:clamp(1.7rem,3vw,2.6rem)'],
  ['.button','font-size:.875rem'],
  ['.metric strong','font-size:2rem'],
  ['.paper','font-size:clamp(.75rem,1.02vw,.94rem)'],
];
for(const [selector,size] of sizes){
  const rule=ruleFor(selector);
  assert.ok(rule,selector+' is styled');
  assert.ok(rule.body.includes(size),selector+' keeps its size ('+size+')');
}

console.log('Passed: every font in the app uses the top bar menu typeface, while the size hierarchy is unchanged.');

const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const events=new Map(), effects=[];
const ctx=vm.createContext({
  URL,structuredClone,AbortController,clearTimeout(){},setTimeout(){throw Error("Unexpected search timer")},fetch(){throw Error("Unexpected network while navigating")},
  window:{scrollY:465,scrollTo(x,y){effects.push(["scroll",y]);}},
  document:{addEventListener(name,fn){events.set(name,fn);},querySelector(s){return {focus(){effects.push(["focus",s]);},scrollIntoView(){}};},querySelectorAll(){return [];}},
  head:(a,b,c)=>[a,b,c].join(" "),sectionTitle:(a,b,c)=>[a,b,c].join(" "),btn:(a,b)=>a+" "+b,
  empty:(a,b)=>a+" "+b,icon:()=>"",badge:x=>x,tag:x=>x,dateDisplay:x=>x,e:x=>String(x??""),eligibleAchievement:()=>false,achievementBullet:x=>x,
  view:()=>"roles",render:()=>{},
  state:{profile:{summary:"Wireless"},roles:[],skills:[],achievements:[],
    resumes:[{id:"structured",name:"Fixture",roles:[],skills:[],achievements:[]},{id:"upload",kind:"upload",name:"Hidden"}],
    interestedRoles:[{id:"saved",title:"Saved fixture",company:"Demo Inc.",description:"Wireless",url:"https://example.com/saved",status:"To review"}]}
});
vm.runInContext(fs.readFileSync(require("node:path").resolve(__dirname,"../dist/search.js"),"utf8"),ctx);
const run=s=>vm.runInContext(s,ctx);
const click=action=>events.get("click")({target:{closest:()=>({dataset:{action,id:"saved"}})}});
assert.match(run("searchPage()"),/Saved jobs/);
assert.match(run("searchPage()"),/Paste job link/);
assert.doesNotMatch(run("searchPage()"),/Search results|Interested roles|Hidden/);
click("paste-job-link");
assert.equal(effects.at(-1)[1],"#job-posting");
assert.doesNotMatch(run("searchPage()"),/Saved fixture/);
run(`Object.assign(jobSearch,{query:"wireless engineer", posting:"https://example.com/input", source:"structured",
  jobs:[{title:"Original selected", company:"Other", source:"Careers",url:"https://example.com/fixture",description:"Python"}],
  selected:0,report:{method:"AI analysis",matches:[]},busy:false,matching:false,error:"",note:"Original notice",careerUrl:"https://example.com/careers",connected:true});
  interestedRoleFilter.query="Saved";interestedRoleFilter.status="To review";`);
const original=run("JSON.stringify(jobSearch)");
const filters=run("JSON.stringify(interestedRoleFilter)");
click("show-saved-jobs");click("review-interested-role");
assert.match(run("searchPage()"),/Saved fixture/);
assert.match(run("searchPage()"),/Basic \/ minimum qualifications/);
assert.match(run("searchPage()"),/Preferred qualifications/);
assert.match(run("searchPage()"),/Not captured yet/);
assert.doesNotMatch(run("searchPage()"),/Original selected|Hidden|Résumé strength|Skill coverage|Eligible achievements|Run AI analysis/);
assert.equal((run('interestedRoleCards()').match(/class="role-status-control"/g)||[]).length,1,'Only one status picker per saved job');
for(const status of ['to-review','interested','applied','interviewing','archived'])assert.match(run('interestedRoleCards()'),new RegExp('status-'+status),'Each status has a distinct color class');
assert.match(run('jobCompensation({compensation:"$100,000–$150,000 USD / year · base salary"})'),/base salary/);
assert.equal(run('jobCompensation({})'),'Pay range not provided');
assert.deepEqual(JSON.parse(run(`JSON.stringify(jobQualifications({description:'Basic Qualifications\\n- Network experience\\nPreferred Qualifications\\n- Python\\nBenefits\\nInsurance'}))`)),{basic:['Network experience'],preferred:['Python']});
assert.deepEqual(JSON.parse(run(`JSON.stringify(jobQualifications({requirements:['Uncategorized skill']}))`)),{basic:[],preferred:[]},'Uncategorized skills are never labeled minimum requirements');
assert.deepEqual(JSON.parse(run(`JSON.stringify(jobQualifications({description:'Position Requirements: Technical degree and eight years of relevant work.\\nThree years managing managers.\\nSalary Range $100000 to $200000\\nPreferred Qualifications\\nSee the position requirements above.'}))`)),{basic:['Technical degree and eight years of relevant work.','Three years managing managers.'],preferred:['See the position requirements above.']},'Position Requirements is recognized, salary is excluded, and the preferred cross-reference is preserved');
assert.match(run(`savedRoleQualifications({title:'Fixture',company:'Employer',preferred_qualifications_note:'Employer refers back to the minimum requirements.'})`),/Employer refers back to the minimum requirements/);
events.get("change")({target:{dataset:{},id:"saved-job-profile",value:"portfolio"}});
assert.equal(run("savedJobReview.source"),"portfolio");
assert.equal(run("JSON.stringify(jobSearch)"),original);
click("return-to-job-results");
assert.equal(run("JSON.stringify(jobSearch)"),original);
assert.equal(run("JSON.stringify(interestedRoleFilter)"),filters);
assert.equal(run("savedJobReview"),null);
assert.match(run("searchPage()"),/Original selected/);
assert.match(run("searchPage()"),/AI analysis/);
assert(effects.some(([kind,value])=>kind==="scroll"&&value===465));
click("show-saved-jobs");click("review-interested-role");click("close-saved-job-review");
assert.equal(run("savedJobReview"),null);
assert.match(run("searchPage()"),/Saved fixture/);
assert.equal(run("JSON.stringify(jobSearch)"),original);
run(`state.interestedRoles[0].basic_qualifications=['FIRST_ROLE_REQUIREMENT'];
 state.interestedRoles.push({...state.interestedRoles[0],id:'second',title:'Saved second fixture',basic_qualifications:['SECOND_ROLE_REQUIREMENT']});
 reviewInterestedRole('saved');`);
const inline=run('interestedRoleCards()');
assert(inline.indexOf('FIRST_ROLE_REQUIREMENT')>inline.indexOf('</article>'),'Review follows its own job card');
assert(inline.indexOf('FIRST_ROLE_REQUIREMENT')<inline.indexOf('Saved second fixture'),'First review appears before the next posting');
assert.equal((inline.match(/id="job-details"/g)||[]).length,1,'Only one review is rendered');
run("reviewInterestedRole('second')");
assert.equal(run('savedJobReview.id'),'second');
assert.doesNotMatch(run('interestedRoleCards()'),/FIRST_ROLE_REQUIREMENT/,'Opening the next job closes the old review');
assert.match(run('interestedRoleCards()'),/SECOND_ROLE_REQUIREMENT/);
run("reviewInterestedRole('second')");
assert.equal(run('savedJobReview'),null,'Clicking the open job again collapses its review');
assert.doesNotMatch(run('interestedRoleCards()'),/id="job-details"/);
assert.deepEqual(JSON.parse(run(`JSON.stringify(roleAnalysis(roleAnalysisText({fit:'Wireless leadership',tradeoff:'',interview_angle:'Customer escalation example',notes:'Keep this additional note'})))`)),{fit:'Wireless leadership',tradeoff:'',interview_angle:'Customer escalation example',notes:'Keep this additional note'},'Structured analysis survives editing without dropping extra notes');
assert.doesNotMatch(run(`interestedRoleNotes('Fit: Wireless leadership\\nInterview angle: Customer escalation example')`),/Tradeoff:/,'Tradeoff stays optional');
assert.equal(run(`roleAnalysis('Legacy paragraph with useful context').notes`),'Legacy paragraph with useful context','Legacy notes are preserved without inventing fit or tradeoff');
run(`interestedRoleFilter.query='';interestedRoleFilter.status='';
 state.interestedRoles[0].added_at='2026-11-21';
 state.interestedRoles[1].added_at='2026-11-20';
 state.interestedRoles.push({...state.interestedRoles[0],id:'archived',title:'Archived fixture',status:'Archived',added_at:'2026-11-22'});`);
assert.doesNotMatch(run('interestedRoleCards()'),/Archived fixture/,'Archived jobs are excluded from active cards');
assert.match(run('interestedRoleCards()'),/aria-label="Role 1 of 2"/,'Active numbering excludes the archive');
assert.match(run('interestedRoleCards(true)'),/Archived fixture/);
assert.doesNotMatch(run('interestedRoleCards(true)'),/Saved second fixture/,'Archive contains only archived jobs');
assert.match(run('interestedRolesSection()'),/2 saved · 2 to review/,'Saved total excludes archived jobs');
assert.match(run('archivedRolesSection()'),/id="archived-roles"><summary>/,'Archive starts collapsed');
assert.match(run('archivedRolesSection()'),/archived-role-count">1</);
const sections=run('interestedRolesSection()');
assert(sections.indexOf('Archived jobs')>sections.indexOf('Saved second fixture'),'Archive is below the active list');
events.get('toggle')({target:{id:'archived-roles',isConnected:true,open:true}});
assert.match(run('archivedRolesSection()'),/id="archived-roles" open/,'Archive expansion survives rendering');
run(`reviewInterestedRole('archived')`);
assert.match(run('interestedRoleCards(true)'),/FIRST_ROLE_REQUIREMENT/,'Archived roles can still be reviewed inline');
run(`interestedRoleFilter.query='no-match'`);
assert.match(run('interestedRoleCards(true)'),/No matching archived jobs/,'Text search applies to the archive');
run(`interestedRoleFilter.query='';state.interestedRoles.find(item=>item.id==='archived').status='Interested'`);
assert.match(run('interestedRoleCards()'),/Archived fixture/,'Changing an archived job to an active status restores it');
assert.match(run('interestedRolesSection()'),/3 saved · 2 to review/);
assert.doesNotMatch(run('interestedRoleCards(true)'),/Archived fixture/);
run(`state.interestedRoles.forEach(item=>item.status='Archived')`);
assert.match(run('interestedRolesSection()'),/0 saved · 0 to review/,'All-archived workspace has zero active jobs');
assert.match(run('interestedRoleCards()'),/Your next opportunity starts here/);
assert.match(run('archivedRolesSection()'),/archived-role-count">3</);
console.log("Passed: separation, quick paste focus, connected review without network, independent profile/report, unchanged search fields/results/filters, scroll restoration, returning to saved queue.");
console.log('Passed: review immediately below the selected card, one open review, switching jobs, and repeated-click collapse.');
console.log('Passed: archive separation, collapsed default, active counts and numbering, search, review, restoration, and all-archived state.');

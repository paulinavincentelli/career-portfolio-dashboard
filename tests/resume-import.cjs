const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'..','dist','resume-import.js'),'utf8'),ctx);
const text=`Jordan Lee
Engineering Manager, Quality & Automation
jordan.lee@example.com | (555) 010-0199 | Portland, OR | linkedin.com/in/jordanlee
SUMMARY
Engineering manager focused on software quality and test automation.
EXPERIENCE
Engineering Manager | Brightline Networks | Portland, OR | Jan 2021 – Present
• Cut escaped defects by 35% year over year by adding risk-based test
planning to every release.
• Hired and mentored a 9-person team.
Senior QA Engineer, Brightline Networks
2017 - 2021
- Designed a contract-testing framework adopted by 4 teams.
EDUCATION
B.S., Computer Science — State University, 2014
SKILLS
Languages: Python, TypeScript
CI/CD, Jenkins; GitHub Actions`;
const r=ctx.parseResumeText(text);
assert.equal(r.profile.name,'Jordan Lee');
assert.match(r.profile.contact,/jordan\.lee@example\.com/);assert.match(r.profile.contact,/555/);assert.match(r.profile.contact,/Portland, OR/);
assert.match(r.profile.summary,/software quality/);
assert.match(r.profile.education,/State University/);
assert.equal(r.roles.length,2);
assert.equal(r.roles[0].title,'Engineering Manager');assert.equal(r.roles[0].company,'Brightline Networks');
assert.equal(r.roles[0].location,'Portland, OR');assert.equal(r.roles[0].dates,'Jan 2021 – Present');assert.equal(r.roles[0].current,true);
assert.equal(r.roles[1].title,'Senior QA Engineer');assert.equal(r.roles[1].dates,'2017 – 2021');
assert.equal(r.achievements.length,3);
assert.match(r.achievements[0].detail,/planning to every release\.$/);assert.equal(r.achievements[0].metric,'35%');
assert.equal(r.achievements[2].role,r.roles[1].id);
assert.equal(JSON.stringify(r.skills.map(s=>s.name)),JSON.stringify(['Python','TypeScript','CI/CD','Jenkins','GitHub Actions']));
assert.equal(r.skills[0].category,'Languages');
const two=ctx.parseResumeText('EXPERIENCE\nProduct Manager, Globex\n2016 – 2020\n• Led a team of 6 engineers.\nDirector | Initech | Remote | 2014 - 2016\n• Shipped v2.');
assert.equal(two.roles[0].title,'Product Manager');assert.equal(two.roles[0].company,'Globex');assert.equal(two.roles[0].location,'');
assert.equal(two.roles[1].location,'Remote');assert.equal(two.roles[1].company,'Initech');
const empty=ctx.parseResumeText('');assert.equal(empty.roles.length,0);assert.equal(empty.profile.name,'');
console.log('Passed: résumé import parsing (header, contact, sections, roles, wrapped bullets, skills).');

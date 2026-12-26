// Turns the text of an existing résumé into starter portfolio entries.
// Runs entirely in the browser; nothing is sent anywhere. Results are a best-effort
// starting point that the user reviews before the portfolio is created.
const resumeImportHeadings = {
  summary: /^(professional |career |executive )?(summary|profile|objective|about( me)?)$/i,
  experience: /^(professional |work |relevant |career )?(experience|employment( history)?|work history|career history)$/i,
  education: /^(education|education (and|&) (training|certifications?)|academic background)$/i,
  skills: /^((core|technical|key|professional) )?(skills|competencies|expertise|technologies)( (and|&) (tools|expertise|technologies))?$/i,
  other: /^(certifications?|licenses?( (and|&) certifications?)?|projects|awards|honors|publications|patents|volunteer(ing)?( experience)?|languages|interests|recognition|activities|references)$/i
};
const resumeImportMonth = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const resumeImportDatePart = "(?:" + resumeImportMonth + "\\s+\\d{4}|\\d{1,2}/\\d{4}|\\d{4})";
const resumeImportDateRange = new RegExp("(" + resumeImportDatePart + ")\\s*(?:–|—|-|to)\\s*(" + resumeImportDatePart + "|present|current|now)", "i");
const resumeImportBullet = /^\s*(?:[•●▪◦‣∙·*–—-]|\d+[.)])\s+/;
const resumeImportEmail = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const resumeImportPhone = /(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const resumeImportUrl = /\b(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com)\/[^\s|,·]+/i;
const resumeImportLocation = /^(?:[A-Z][A-Za-z.'-]*\s?){1,3},\s*[A-Z]{2}$|^(?:[Rr]emote|REMOTE)(?:\s*\(.*\))?$/;

function resumeImportHeading(line) {
  const clean = line.replace(/[:\s]+$/, "").trim();
  if (!clean || clean.length > 45) return "";
  for (const [key, pattern] of Object.entries(resumeImportHeadings)) if (pattern.test(clean)) return key;
  return "";
}
function resumeImportId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function resumeImportTitle(text) {
  const words = text.replace(/[.;:,]+$/, "").split(/\s+/);
  return words.slice(0, 8).join(" ") + (words.length > 8 ? "…" : "");
}
function resumeImportMetric(text) {
  const match = text.match(/\$\d[\d,.]*\s?(?:k|m|b|million|billion)?|\d[\d,.]*\s?(?:%|x\b|\+)|\d[\d,.]*\s(?:million|billion)/i);
  return match ? match[0].trim() : "";
}
function resumeImportRole(lines) {
  const joined = lines.join(" | ");
  const range = joined.match(resumeImportDateRange);
  const rest = range ? joined.replace(range[0], " | ") : joined;
  const parts = rest.split(/\s+[|•·–—]\s+|\s*\|\s*|\t|\s{2,}|,\s+(?=[A-Z][a-z]+,\s*[A-Z]{2}\b)/)
    .map(part => part.replace(/^[,\s(]+|[,\s)]+$/g, "").trim()).filter(Boolean);
  const location = parts.find(part => resumeImportLocation.test(part)) || "";
  let named = parts.filter(part => part !== location);
  if (named.length === 1) {                        // "Title, Company" or "Title at Company"
    const split = named[0].match(/^(.+?)(?:,\s+|\s+at\s+|\s+@\s+)(.+)$/);
    if (split) named = [split[1].trim(), split[2].trim()];
  }
  const cap = value => value.charAt(0).toUpperCase() + value.slice(1);
  return {
    id: resumeImportId(),
    title: named[0] || "Role",
    company: named[1] || "",
    dates: range ? cap(range[1]) + " – " + cap(range[2].toLowerCase() === "present" ? "Present" : range[2]) : "",
    location,
    ...(range && /present|current|now/i.test(range[2]) ? {current: true} : {})
  };
}

function parseResumeText(text) {
  const lines = String(text || "").replace(/\r/g, "").split("\n").map(line => line.replace(/\s+/g, " ").trim()).filter(Boolean);
  const result = {profile: {name: "", contact: "", summary: "", education: ""}, roles: [], achievements: [], skills: []};
  const sections = {header: [], summary: [], experience: [], education: [], skills: [], other: []};
  let current = "header";
  for (const line of lines) {
    const heading = resumeImportHeading(line);
    if (heading) { current = heading; continue; }
    sections[current].push(line);
  }

  // Header: name, contact details and an optional headline.
  const header = sections.header.slice(0, 8);
  const nameLine = header.find(line => !/[@\d/]|https?:/i.test(line) && line.split(/\s+/).length <= 5 && line.length <= 40);
  result.profile.name = nameLine || "";
  const contact = [];
  let headline = "";
  for (const line of header) {
    if (line === nameLine) continue;
    const pieces = line.split(/\s*[|•·]\s*|\s{2,}/).map(piece => piece.trim()).filter(Boolean);
    const found = pieces.filter(piece => resumeImportEmail.test(piece) || resumeImportPhone.test(piece) || resumeImportUrl.test(piece) || resumeImportLocation.test(piece));
    if (found.length) contact.push(...found);
    else if (!headline && line.length > 3) headline = line;
  }
  result.profile.contact = [...new Set(contact)].join(" · ");

  result.profile.summary = sections.summary.map(line => line.replace(resumeImportBullet, "")).join(" ").trim() || headline;
  result.profile.education = sections.education.map(line => line.replace(resumeImportBullet, "")).join("\n").trim();

  // Skills: "Category: a, b, c" lines keep their category; other lines are split on separators.
  const seenSkills = new Set();
  for (const raw of sections.skills) {
    const line = raw.replace(resumeImportBullet, "");
    const labelled = line.match(/^([^:]{2,30}):\s*(.+)$/);
    const category = labelled ? labelled[1].trim() : "Skills";
    for (const item of (labelled ? labelled[2] : line).split(/\s*[,;|•·]\s*/)) {
      const name = item.replace(/[.\s]+$/, "").trim();
      if (!name || name.length > 40 || seenSkills.has(name.toLowerCase())) continue;
      seenSkills.add(name.toLowerCase());
      result.skills.push({id: resumeImportId(), name, category});
    }
  }

  // Experience: non-bullet lines form a role header; bullets become achievements.
  let role = null, pending = [], lastAchievement = null;
  const startRole = () => {
    if (!pending.length) return;
    const longLines = pending.filter((line, index) => index >= 2 && line.length > 70);
    role = resumeImportRole(pending.filter(line => !longLines.includes(line)).slice(0, 3));
    result.roles.push(role);
    pending = [];
    lastAchievement = null;
    for (const line of longLines) addAchievement(line);
  };
  const addAchievement = detail => {
    if (!role) { role = resumeImportRole(["Role"]); result.roles.push(role); }
    lastAchievement = {id: resumeImportId(), role: role.id, title: resumeImportTitle(detail), category: "Imported",
      metric: resumeImportMetric(detail), detail, source: "Imported résumé"};
    result.achievements.push(lastAchievement);
  };
  for (const line of sections.experience) {
    if (resumeImportBullet.test(line)) {
      startRole();
      addAchievement(line.replace(resumeImportBullet, ""));
    } else if (lastAchievement && !pending.length && /^[a-z0-9(&,]/.test(line)) {
      lastAchievement.detail += " " + line;          // a bullet that wrapped onto the next line
      lastAchievement.title = resumeImportTitle(lastAchievement.detail);
      lastAchievement.metric ||= resumeImportMetric(line);
    } else {
      pending.push(line);
      lastAchievement = null;
    }
  }
  startRole();
  return result;
}

// Word stores list bullets as paragraph formatting, not characters, so plain text
// extraction loses them. For imports, read document.xml directly and mark list
// paragraphs with "• " so they become achievements. Uses the DOCX helpers in resume-inspection.js.
async function resumeImportDocxText(attachment) {
  const bytes = Uint8Array.from(atob(attachment.data.split(",")[1]), char => char.charCodeAt(0));
  const body = resumeXml(await resumeZipText(bytes, "word/document.xml"));
  if (!body) return "";
  return wordNodes(body, "p").map(paragraph => {
    let text = "";
    for (const node of paragraph.getElementsByTagNameNS(wordNS, "*")) {
      if (node.localName === "t") text += node.textContent;
      else if (node.localName === "tab") text += "\t";
      else if (node.localName === "br" || node.localName === "cr") text += "\n";
    }
    const style = wordValue(wordNodes(paragraph, "pStyle")[0]);
    const listed = wordNodes(paragraph, "numPr").length > 0 || /list|bullet/i.test(style);
    return listed && text.trim() && !resumeImportBullet.test(text) ? "• " + text.trim() : text;
  }).join("\n");
}
async function resumeImportText(attachment) {
  if (attachment.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    try { const text = await resumeImportDocxText(attachment); if (text.trim()) return text; } catch { /* fall back to the standard reader */ }
  }
  return (await readResumeAttachment(attachment))?.text || "";
}

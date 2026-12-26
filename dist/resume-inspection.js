"use strict";

// Document metadata and geometry supply evidence; ambiguous cases stay unresolved.
function resumeMedian(values) {
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  return sorted.length?sorted[Math.floor(sorted.length/2)]:null;
}
function resumeHasContact(text) {
  return typeof atsContactPresent==="function"?atsContactPresent(text):/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text);
}
function resumeSectionAbove(lines,y) {
  const candidates=lines.filter(line=>line.y>y+2).sort((a,b)=>a.y-b.y);
  for(const line of candidates){
    const text=line.items.slice().sort((a,b)=>a.x-b.x).map(item=>item.str).join(' ').replace(/\s+/g,' ').trim();
    if(text.length>110)continue;
    if(typeof atsSectionLabels==='function'?atsSectionLabels(text).length:
      /^(?:professional summary|(?:professional |work )?experience|education|(?:technical |core )?(?:skills|competencies)(?: and technical domain expertise)?|projects)$/i.test(text))return text;
  }
  return '';
}
function inspectPdfPages(pages) {
  const evidence={},warnings=[];
  const segments=pages.flatMap(page=>page.segments);
  const fonts=segments.filter(item=>item.str.trim().length>=5).map(item=>item.fontSize).filter(size=>size>0);
  const median=resumeMedian(fonts);
  const gaps=[];
  let taggedTable=false,rotated=false,largeImage=false,missingText=false;
  for(const page of pages){
    taggedTable ||= page.table;
    rotated ||= Boolean(page.rotation);
    largeImage ||= page.largeImage;
    missingText ||= !page.text.trim() || page.inspectionFailed;
    const lines=[];
    for(const segment of [...page.segments].sort((a,b)=>b.y-a.y || a.x-b.x)){
      let line=lines.find(row=>Math.abs(row.y-segment.y)<Math.max(2,segment.fontSize*.3));
      if(!line){line={y:segment.y,items:[]};lines.push(line);}line.items.push(segment);
    }
    for(const line of lines){
      const items=line.items.sort((a,b)=>a.x-b.x);
      for(let index=0;index<items.length-1;index++){
        const left=items.slice(0,index+1),right=items.slice(index+1);
        const end=Math.max(...left.map(item=>item.x+item.width));
        if(right[0].x-end>=30 && left.map(item=>item.str).join('').length>=5 && right.map(item=>item.str).join('').length>=18)
          gaps.push({x:right[0].x,page:page.number,y:line.y,section:resumeSectionAbove(lines,line.y),
            left:left.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim().slice(0,100),
            right:right.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim().slice(0,180)});
      }
    }
  }
  const aligned=gaps.find(gap=>gaps.filter(other=>other.page===gap.page && Math.abs(other.x-gap.x)<16 && Math.abs(other.y-gap.y)>3).length>=2);
  let simple="",layoutIssue=null;
  if(taggedTable || aligned){simple="no";evidence.simple=taggedTable?"A table is explicitly tagged in the PDF structure.":"Repeated aligned text blocks indicate a table or multiple columns; parsing risk detected.";}
  else if(median!==null && median<8){simple="no";evidence.simple="Typical text size is approximately "+median.toFixed(1)+" pt, which may be difficult to read.";}
  else if(!rotated && median!==null && median>=9){simple="yes";evidence.simple="Page text positions show no repeated column/table pattern; typical text size is about "+median.toFixed(1)+" pt. This is a geometry-based estimate.";}
  else evidence.simple=rotated?"Rotated page text makes reading order uncertain.":"Font size or reading order could not be assessed confidently from the PDF metadata.";
  if(simple==='no'){
    if(taggedTable || aligned){
      const page=taggedTable?pages.find(page=>page.table)?.number:aligned.page;
      const rows=aligned && aligned.page===page?gaps.filter(gap=>gap.page===page && Math.abs(gap.x-aligned.x)<16).sort((a,b)=>b.y-a.y):[];
      const examples=[...new Map(rows.map(row=>[row.y.toFixed(1),{left:row.left,right:row.right}])).values()].slice(0,2);
      layoutIssue={kind:taggedTable?'table':'possible-columns',page,section:rows.find(row=>row.section)?.section || '',examples};
    }else layoutIssue={kind:'small-text',fontSize:Number(median.toFixed(1)),page:null,section:'',examples:[]};
  }
  const contactPages=pages.filter(page=>resumeHasContact(page.text));
  let contact=resumeHasContact(pages.map(page=>page.text).join('\n'))?"yes":"no";
  if(contactPages.length>1 && contactPages.every(page=>page.segments.filter(item=>resumeHasContact(item.str)).every(item=>item.y<page.height*.08 || item.y>page.height*.92))){
    contact="";evidence.contact="Contact text repeats near page margins; it may be in a running header or footer.";
  }else evidence.contact=contact==="yes"?"Contact information is present as extractable page text, without a detected repeated header/footer pattern. PDFs do not expose Word-style header semantics.":"No readable email address or phone number was detected.";
  const complete=!largeImage && !missingText;
  evidence.textLayer="Text was extracted from "+pages.filter(page=>page.text.trim()).length+" of "+pages.length+" pages.";
  evidence.textConfirmed=complete?"No image-only pages or large image regions were detected.":"An image-heavy, empty, or uninspected page needs a text-completeness check.";
  if(largeImage)warnings.push("A large image region may contain résumé details that text extraction missed.");
  if(missingText)warnings.push("At least one page has no readable text or could not be fully inspected.");
  return {simple,contact,textLayer:"yes",textConfirmed:complete,evidence,warnings,layoutIssue};
}
function pdfHasLargeImage(operatorList,OPS,pageArea) {
  let matrix=[1,0,0,1,0,0];const stack=[];
  const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
  for(let index=0;index<operatorList.fnArray.length;index++){
    const op=operatorList.fnArray[index],args=operatorList.argsArray[index];
    if(op===OPS.save)stack.push([...matrix]);
    else if(op===OPS.restore)matrix=stack.pop() || [1,0,0,1,0,0];
    else if(op===OPS.transform && args?.length===6)matrix=multiply(matrix,args);
    else if([OPS.paintImageXObject,OPS.paintInlineImageXObject,OPS.paintImageXObjectRepeat].includes(op)){
      if(Math.abs(matrix[0]*matrix[3]-matrix[1]*matrix[2])>pageArea*.2)return true;
    }
  }
  return false;
}
function pdfTreeHasTable(node) {
  return Boolean(node && (/^(Table|TR|TD|TH)$/.test(node.role || "") || node.children?.some(pdfTreeHasTable)));
}
async function resumeZipText(bytes,name) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
  for(let position=bytes.length-22;position>=Math.max(0,bytes.length-65557);position--){if(view.getUint32(position,true)===0x06054b50){end=position;break;}}
  if(end<0)throw Error("The DOCX archive could not be inspected.");
  let position=view.getUint32(end+16,true);const count=view.getUint16(end+10,true);
  for(let index=0;index<count;index++){
    if(position+46>bytes.length || view.getUint32(position,true)!==0x02014b50)throw Error("The DOCX archive is damaged.");
    const length=view.getUint16(position+28,true),filename=new TextDecoder().decode(bytes.slice(position+46,position+46+length));
    if(filename===name){
      const method=view.getUint16(position+10,true),size=view.getUint32(position+20,true),expanded=view.getUint32(position+24,true),offset=view.getUint32(position+42,true);
      if(expanded>8000000 || offset+30>bytes.length)throw Error("The DOCX part exceeds the inspection limit.");
      const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
      if(start+size>bytes.length)throw Error("The DOCX archive is damaged.");
      const data=bytes.slice(start,start+size);let unpacked;
      if(method===0)unpacked=data;
      else if(method===8)unpacked=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      else throw Error("This DOCX compression method cannot be inspected.");
      if(unpacked.length!==expanded)throw Error("The DOCX part has an inconsistent size.");
      return new TextDecoder("utf-8",{fatal:true}).decode(unpacked);
    }
    position+=46+length+view.getUint16(position+30,true)+view.getUint16(position+32,true);
  }
  return null;
}
function resumeXml(xml) {
  if(!xml)return null;
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error("Unsupported XML declarations in the DOCX.");
  const parsed=new DOMParser().parseFromString(xml,"application/xml");
  if(parsed.getElementsByTagName("parsererror").length)throw Error("A DOCX XML part is malformed.");
  return parsed;
}
const wordNS="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const wordNodes=(node,name)=>node?Array.from(node.getElementsByTagNameNS(wordNS,name)):[];
const wordValue=node=>node?.getAttributeNS(wordNS,"val") || "";
function wordText(node) {
  return wordNodes(node,"p").map(paragraph=>wordNodes(paragraph,"t").map(t=>t.textContent).join('')).join('\n');
}
async function inspectDocx(bytes,text) {
  const body=resumeXml(await resumeZipText(bytes,"word/document.xml"));
  if(!body)throw Error("The DOCX document body is missing.");
  const styles=resumeXml(await resumeZipText(bytes,"word/styles.xml"));
  const styleMap=new Map(wordNodes(styles,"style").map(style=>[style.getAttributeNS(wordNS,"styleId"),style]));
  const resolveSize=(id,seen=new Set())=>{
    if(!id || seen.has(id))return null;seen.add(id);const style=styleMap.get(id);
    const size=Number(wordValue(wordNodes(style,"sz")[0]));
    return size?size/2:resolveSize(wordValue(wordNodes(style,"basedOn")[0]),seen);
  };
  const defaults=wordNodes(styles,"docDefaults")[0];
  const defaultSize=Number(wordValue(wordNodes(defaults,"sz")[0]))/2 || null;
  const sizes=[];
  for(const paragraph of wordNodes(body,"p")){
    const paragraphSize=resolveSize(wordValue(wordNodes(paragraph,"pStyle")[0])) || defaultSize;
    for(const run of wordNodes(paragraph,"r"))if(wordNodes(run,"t").some(t=>t.textContent.trim().length>=5)){
      const direct=Number(wordValue(wordNodes(run,"sz")[0]))/2;
      sizes.push(direct || resolveSize(wordValue(wordNodes(run,"rStyle")[0])) || paragraphSize);
    }
  }
  const hasTable=wordNodes(body,"tbl").length>0,hasBox=wordNodes(body,"txbxContent").length>0;
  const hasColumns=wordNodes(body,"cols").some(node=>Number(node.getAttributeNS(wordNS,"num") || 1)>1);
  const known=sizes.filter(value=>value!==null),median=resumeMedian(known),fontCoverage=sizes.length?known.length/sizes.length:0;
  let simple=hasTable || hasBox || hasColumns?"no":fontCoverage>=.8 && median>=9?"yes":fontCoverage>=.8 && median<8?"no":"";
  const evidence={simple:hasTable?"A table exists in the DOCX body.":hasBox?"Text boxes exist in the DOCX body.":hasColumns?"The DOCX defines multiple text columns.":median!==null?"Typical text size is approximately "+median.toFixed(1)+" pt; no table, column, or text-box structure was detected.":"The DOCX does not provide enough font-size metadata to assess typography confidently."};
  let layoutIssue=null;
  if(simple==='no'){
    const table=wordNodes(body,'tbl')[0];let section='';
    for(let node=table?.previousElementSibling;node;node=node.previousElementSibling){
      const value=wordNodes(node,'t').map(t=>t.textContent).join(' ').trim();
      if(value && value.length<=110 && (typeof atsSectionLabels!=='function' || atsSectionLabels(value).length)){section=value;break;}
    }
    const examples=table?wordNodes(table,'tr').slice(0,2).map(row=>{
      const cells=wordNodes(row,'tc');return {left:wordText(cells[0]).replace(/\s+/g,' ').slice(0,100),right:wordText(cells[1]).replace(/\s+/g,' ').slice(0,180)};
    }).filter(row=>row.left && row.right):[];
    layoutIssue={kind:hasTable?'table':hasBox?'text-box':hasColumns?'columns':'small-text',page:null,section,examples,fontSize:median};
  }
  const bodyText=wordText(body),extra=[];
  // Relationship targets enumerate real headers/footers rather than guessed filenames.
  const relationships=resumeXml(await resumeZipText(bytes,"word/_rels/document.xml.rels"));
  if(relationships)for(const relation of Array.from(relationships.documentElement.children)){
    if(/\/(header|footer)$/.test(relation.getAttribute("Type") || "") && relation.getAttribute("TargetMode")!=="External"){
      const target=relation.getAttribute("Target") || "";
      if(!target.includes("..") && !target.startsWith("/")){
        const xml=resumeXml(await resumeZipText(bytes,"word/"+target));if(xml)extra.push(wordText(xml));
      }
    }
  }
  const contact=resumeHasContact(bodyText)?"yes":"no";
  evidence.contact=contact==="yes"?"Email or phone was found inside word/document.xml, the document body.":extra.some(resumeHasContact)?"Contact details were found only in a header/footer, outside the document body.":"No readable contact details were found in the document body.";
  const largeImage=Array.from(body.getElementsByTagNameNS("http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing","extent"))
    .some(node=>Number(node.getAttribute("cx"))*Number(node.getAttribute("cy"))>1.4e13);
  const textConfirmed=!hasBox && !largeImage;
  evidence.textLayer="Readable text nodes were extracted from the DOCX document.";
  evidence.textConfirmed=textConfirmed?"No text-box or large-image content was detected outside the normal text flow.":"A text box or large embedded image may need an extraction-completeness check.";
  const sectionStyle=wordNodes(body,"pStyle").some(node=>/^heading[1-6]$/i.test(wordValue(node)));
  return {text:[text,...extra].filter(Boolean).join('\n'),analysis:{simple,contact,textLayer:"yes",textConfirmed,sections:sectionStyle?"yes":"",evidence,layoutIssue,
    warnings:textConfirmed?[]:["An image or text box may contain content outside the normal text flow."]}};
}

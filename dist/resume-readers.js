"use strict";

// Vendored parsers run locally. No résumé content is sent to an external service.
const resumeParserUrls = new Map();
let resumePdfModule;
let resumeDocxModule;
function resumeParserUrl(name) {
  if(resumeParserUrls.has(name))return resumeParserUrls.get(name);
  const embedded=window.careerParserSources?.[name];
  const url=embedded?URL.createObjectURL(new Blob([Uint8Array.from(atob(embedded),char=>char.charCodeAt(0))],{type:"text/javascript"})):
    new URL("vendor/"+name,location.href).href;
  resumeParserUrls.set(name,url);return url;
}
function readableResumeText(text) {
  if(typeof text!=="string" || text.length>200000 || !/\p{L}/u.test(text) || text.includes("\0"))
    throw Error("The file did not provide enough complete, readable résumé text. Upload a text-based file or paste the full text for review.");
  return text.trim();
}
function checkResumeZip(bytes) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let end=-1;
  for(let position=bytes.length-22;position>=Math.max(0,bytes.length-65557);position--){
    if(view.getUint32(position,true)===0x06054b50){end=position;break;}
  }
  if(end<0)throw Error("This DOCX archive could not be read. Save a fresh copy and try again.");
  const count=view.getUint16(end+10,true);let position=view.getUint32(end+16,true),size=0;
  if(!count || count>500)throw Error("This DOCX is too complex to review. Save a simpler copy.");
  for(let index=0;index<count;index++){
    if(position+46>bytes.length || view.getUint32(position,true)!==0x02014b50)throw Error("This DOCX archive is damaged.");
    size+=view.getUint32(position+24,true);
    if(size>20*1024*1024)throw Error("This DOCX expands beyond the review limit. Save a simpler copy.");
    position+=46+view.getUint16(position+28,true)+view.getUint16(position+30,true)+view.getUint16(position+32,true);
  }
}
async function readResumeAttachment(attachment) {
  const bytes=Uint8Array.from(atob(attachment.data.split(',')[1]),char=>char.charCodeAt(0));
  if(attachment.type==="text/plain"){
    const text=readableResumeText(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    const columns=text.split('\n').filter(line=>/\S.{4,} {4,}\S.{10,}/.test(line)).length>=3;
    return {text,method:"Automatic plain-text scan",warnings:[],analysis:{textLayer:"yes",simple:columns?"no":"yes",contact:resumeHasContact(text)?"yes":"no",textConfirmed:true,
      evidence:{textLayer:"The complete file decoded as readable UTF-8 text.",simple:columns?"Repeated aligned blocks suggest a column layout.":"Plain text contains no embedded fonts, tables, headers, or text boxes.",contact:"Contact details are assessed directly in the plain-text document.",textConfirmed:"The entire file was decoded; there are no embedded image regions."}}};
  }
  if(attachment.type==="application/pdf"){
    resumePdfModule ??= import(resumeParserUrl("pdf.mjs")).catch(error=>{resumePdfModule=null;throw error;});
    const pdf=await resumePdfModule;
    pdf.GlobalWorkerOptions.workerSrc=resumeParserUrl("pdf.worker.mjs");
    const loading=pdf.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,useWasm:false});
    let document;const deadline=setTimeout(()=>loading.destroy(),20000);
    try{
      document=await loading.promise;
      if(document.numPages>20)throw Error("This document exceeds 20 pages. Upload only the résumé pages.");
      const pages=[],warnings=[],pageInfo=[];
      for(let number=1;number<=document.numPages;number++){
        const page=await document.getPage(number),viewport=page.getViewport({scale:1});
        const content=await page.getTextContent();
        let text="",lastY=null;const segments=[];
        for(const item of content.items){
          if(typeof item.str!=="string")continue;
          const y=item.transform?.[5];
          if(lastY!==null && y!==undefined && Math.abs(y-lastY)>3 && !text.endsWith("\n"))text+="\n";
          text+=item.str+(item.hasEOL?"\n":" ");lastY=y ?? lastY;
          if(item.str.trim())segments.push({str:item.str,x:item.transform?.[4] || 0,y:y || 0,width:item.width || 0,
            fontSize:Math.hypot(item.transform?.[2] || 0,item.transform?.[3] || 0) || item.height || 0});
        }
        const info={number,text,segments,width:viewport.width,height:viewport.height,rotation:page.rotate || 0,table:false,largeImage:false,inspectionFailed:false};
        try{
          const tree=await page.getStructTree();info.table=pdfTreeHasTable(tree);
          info.largeImage=pdfHasLargeImage(await page.getOperatorList(),pdf.OPS,viewport.width*viewport.height);
        }catch{info.inspectionFailed=true;}
        pageInfo.push(info);
        pages.push(text);
      }
      const analysis=inspectPdfPages(pageInfo);warnings.push(...analysis.warnings);
      return {text:readableResumeText(pages.join("\n\n")),method:"Automatic PDF text, font, and position scan",warnings,analysis};
    } finally {clearTimeout(deadline);await loading.destroy();}
  }
  if(attachment.type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"){
    checkResumeZip(bytes);
    resumeDocxModule ??= new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src=resumeParserUrl("mammoth.browser.min.js");
      script.onload=()=>resolve(window.mammoth);script.onerror=()=>{resumeDocxModule=null;reject(Error("The DOCX reader could not load. Paste the full résumé text instead."));};
      document.head.append(script);
    });
    const reader=await resumeDocxModule;
    const result=await reader.extractRawText({arrayBuffer:bytes.buffer});
    let inspected;
    try{inspected=await inspectDocx(bytes,result.value);}
    catch(error){inspected={text:result.value,analysis:{textLayer:"yes",simple:"",contact:"",textConfirmed:false,
      evidence:{simple:error.message,contact:"Header/footer structure could not be inspected.",textConfirmed:"Only raw text extraction succeeded; document structure is unresolved."},warnings:[error.message]}};}
    return {text:readableResumeText(inspected.text),method:"Automatic DOCX text and structure scan",analysis:inspected.analysis,
      warnings:[...(inspected.analysis.warnings || []),...(result.messages || []).map(message=>message.message)]};
  }
  throw Error("Upload a PDF, DOCX, or TXT résumé.");
}

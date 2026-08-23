import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs";
pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";

const $=id=>document.getElementById(id);
let pdf=null,pageNum=1,scale=1.15,renderTask=null,cropMode=false,cropStart=null,cropRect=null,lastCropBlob=null;

$("date").textContent=new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"});

async function loadPDF(src){
  $("fileStatus").textContent="PDF loading…";
  pdf=await pdfjsLib.getDocument(src).promise;
  pageNum=1;
  $("pageNo").textContent=1;
  $("currentBadge").textContent=1;
  await buildThumbs();
  await renderPage();
  $("fileStatus").textContent=`${pdf.numPages} page(s) loaded`;
}

async function buildThumbs(){
  const box=$("thumbs"); box.innerHTML="";
  for(let i=1;i<=pdf.numPages;i++){
    const div=document.createElement("div"); div.className="thumb"+(i===pageNum?" active":"");
    const c=document.createElement("canvas"); const sm=document.createElement("small"); sm.textContent="PAGE "+i;
    div.append(c,sm); div.onclick=()=>{pageNum=i;renderPage()};
    box.appendChild(div);
    const p=await pdf.getPage(i); const v=p.getViewport({scale:.18});
    c.width=v.width;c.height=v.height; await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise;
  }
}
async function renderPage(){
  if(!pdf)return;
  if(renderTask)try{renderTask.cancel()}catch{}
  const p=await pdf.getPage(pageNum); const v=p.getViewport({scale});
  const c=$("pdfCanvas"); c.width=v.width;c.height=v.height;
  $("cropBox").style.display="none";
  renderTask=p.render({canvasContext:c.getContext("2d"),viewport:v}); await renderTask.promise;
  $("pageNo").textContent=pageNum;$("currentBadge").textContent=pageNum;
  [...document.querySelectorAll(".thumb")].forEach((x,i)=>x.classList.toggle("active",i===pageNum-1));
}
function go(n){if(!pdf)return;pageNum=Math.max(1,Math.min(pdf.numPages,n));renderPage()}
$("first").onclick=()=>go(1);$("prev").onclick=()=>go(pageNum-1);$("next").onclick=()=>go(pageNum+1);$("last").onclick=()=>go(pdf?.numPages||1);
$("zoomIn").onclick=()=>{scale=Math.min(3,scale+.2);renderPage()};$("zoomOut").onclick=()=>{scale=Math.max(.5,scale-.2);renderPage()};

$("pdfFile").onchange=async e=>{
 const f=e.target.files[0]; if(!f)return;
 const buf=await f.arrayBuffer(); await loadPDF({data:buf});
};

$("crop").onclick=()=>{
 cropMode=!cropMode;
 $("stage").classList.toggle("crop-active",cropMode);
 $("hint").textContent=cropMode?"PDF పేజీలో mouseతో drag చేసి news area select చేయండి.":"Crop mode off.";
};
const stage=$("stage"), box=$("cropBox");
stage.addEventListener("mousedown",e=>{
 if(!cropMode)return;
 const r=$("pdfCanvas").getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
 cropStart={x:e.clientX-r.left,y:e.clientY-r.top};
 box.style.display="block";box.style.left=cropStart.x+"px";box.style.top=cropStart.y+"px";box.style.width="0px";box.style.height="0px";
});
stage.addEventListener("mousemove",e=>{
 if(!cropStart)return;
 const r=$("pdfCanvas").getBoundingClientRect(),x=Math.max(0,Math.min(r.width,e.clientX-r.left)),y=Math.max(0,Math.min(r.height,e.clientY-r.top));
 const x0=Math.min(cropStart.x,x),y0=Math.min(cropStart.y,y),w=Math.abs(x-cropStart.x),h=Math.abs(y-cropStart.y);
 box.style.left=x0+"px";box.style.top=y0+"px";box.style.width=w+"px";box.style.height=h+"px";cropRect={x:x0,y:y0,w,h};
});
window.addEventListener("mouseup",()=>{if(cropStart){cropStart=null;$("hint").textContent=cropRect?"Cut selected. Now Download Cut or Share.":"Select an area."}});

async function makeCrop(){
 if(!cropRect)return null;
 const src=$("pdfCanvas"), ratio=src.width/src.getBoundingClientRect().width;
 const out=document.createElement("canvas"); out.width=Math.max(1,Math.round(cropRect.w*ratio));out.height=Math.max(1,Math.round(cropRect.h*ratio));
 out.getContext("2d").drawImage(src,cropRect.x*ratio,cropRect.y*ratio,cropRect.w*ratio,cropRect.h*ratio,0,0,out.width,out.height);
 return await new Promise(r=>out.toBlob(r,"image/png"));
}
$("downloadCrop").onclick=async()=>{const b=await makeCrop();if(!b){alert("ముందుగా News Cut చేసి area select చేయండి.");return} lastCropBlob=b;const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`aryadvi-page-${pageNum}-news-cut.png`;a.click()};
$("shareCrop").onclick=async()=>{const b=await makeCrop();if(!b){alert("ముందుగా News Cut చేసి area select చేయండి.");return} lastCropBlob=b;
 const file=new File([b],`aryadvi-page-${pageNum}-news-cut.png`,{type:"image/png"});
 if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({title:"ARYADVI News",text:"ARYADVI News Cut",files:[file]});}
 else {const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=file.name;a.click();alert("మీ deviceలో image download అవుతుంది. WhatsApp/Social Mediaలో share చేయండి.");}
};

loadPDF("epaper.pdf").catch(()=>{$("fileStatus").textContent="PDF not found — upload your E-Paper PDF above.";});

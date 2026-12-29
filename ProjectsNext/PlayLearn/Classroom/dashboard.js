let SEMESTER_NUMBER=1;
let CLASSROOM_BRANCH_ID="pg-mtech-cse";
function escapeHTML(value){return PLClassroom.esc(value);}
(() => {
"use strict";
const A=PLClassroom,$=id=>document.getElementById(id);
const user=getUser(),q=new URLSearchParams(location.search);
const views=["overview","notes","ebooks","pyqs","syllabus"];
const view=views.includes(q.get("view"))?q.get("view"):"overview";
document.body.classList.add("view-"+view);
const info={notes:["Study Material","Notes","syllabus-container","category-header","syllabus-list","syllabus-card","syllabus-info","fa-file-invoice"],ebooks:["E-BOOKS","eBooks","ebook-container","semester-header","note-list","note-card","",""],pyqs:["Previous Year Question Papers","PYQs","pyq-container","semester-header","pyq-list","paper-card","paper-info","fa-file-alt"],syllabus:["Course Syllabus","Syllabus","syllabus-container","category-header","syllabus-list","syllabus-card","syllabus-info","fa-file-invoice"]};
let branches=[A.DEFAULT],links={},subjects=[],seq=0,loaded=false;
const prefKey="PlayLearn_classroom_view:"+String(user?.email||"").toLowerCase();
let pref={};try{pref=JSON.parse(localStorage.getItem(prefKey)||"{}");}catch{}
const desired=q.get("branch")||pref.branchId||user?.branchId||A.CSE;
const initialSemester=q.get("semester")||pref.semester||user?.semester||1;
const elProgram=$("classroom-programme"),elBranch=$("classroom-branch"),elSemester=$("classroom-semester");
function setContext(programme,branchId,sem){
  elProgram.value=programme;
  const options=branches.filter(b=>b.programme===programme);
  A.fill(elBranch,options.map(b=>[b.id,b.name]),branchId);
  elBranch.disabled=!options.length;
  if(!options.length){elBranch.replaceChildren(new Option("No branches available",""));elBranch.value="";}
  const chosen=options.find(b=>b.id===elBranch.value);
  A.fill(elSemester,A.terms(chosen),String(Math.min(Math.max(1,Number(sem)||1),chosen?.semesters||1)));
  elSemester.disabled=!chosen;
  CLASSROOM_BRANCH_ID=chosen?.id||"";
  SEMESTER_NUMBER=Number(elSemester.value)||1;
}
function saveContext(){
  if(CLASSROOM_BRANCH_ID)try{localStorage.setItem(prefKey,JSON.stringify({branchId:CLASSROOM_BRANCH_ID,semester:SEMESTER_NUMBER}));}catch{}
  const u=new URL(location.href);u.searchParams.set("branch",CLASSROOM_BRANCH_ID);u.searchParams.set("semester",SEMESTER_NUMBER);if(view!=="overview")u.searchParams.set("view",view);history.replaceState(null,"",u);
  document.querySelectorAll('a[href^="index.html"]').forEach(link=>{
    const target=new URL(link.href);target.searchParams.set("branch",CLASSROOM_BRANCH_ID);target.searchParams.set("semester",SEMESTER_NUMBER);link.href="index.html?"+target.searchParams.toString();
  });
}
function linkFor(s,type){const row=A.entry(links,CLASSROOM_BRANCH_ID,SEMESTER_NUMBER,s.code,type);return A.safeUrl(row?.url);}
function download(s,type,url,icon=true){
  return url?'<a href="'+A.esc(url)+'" target="_blank" rel="noopener noreferrer" class="download-btn" data-material="'+A.esc(s.code+" — "+s.name+" ("+type+")")+'">'+(icon?'<i class="fas fa-download"></i> ':'')+'Download</a>':'<span class="download-btn" style="opacity:.5;cursor:not-allowed;">Not uploaded yet</span>';
}
function render(){
  const branch=branches.find(b=>b.id===CLASSROOM_BRANCH_ID);
  const search=$("searchBox")?.value.trim().toLowerCase()||"";
  const list=subjects.filter(s=>!search||(s.name+" "+s.code).toLowerCase().includes(search));
  const empty=loaded?"No subjects added for this semester yet.":"Loading…";
  if(view==="overview"){
    $("classnotes-list").innerHTML=list.length?list.map(s=>{
      const url=linkFor(s,"Notes");
      return '<div class="material-card"><div class="mat-icon purple"><i class="fas fa-code"></i></div><div class="mat-details"><h4>'+A.esc(s.name)+'</h4><p>PDF • '+A.esc(s.code)+'</p></div>'+(url?'<a class="dl-btn" href="'+A.esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="Download '+A.esc(s.name)+'" data-material="'+A.esc(s.code+" — Notes")+'"><i class="fas fa-download"></i></a>':'<button class="dl-btn" disabled style="opacity:.4;cursor:not-allowed;"><i class="fas fa-download"></i></button>')+'</div>';
    }).join(""):'<p style="font-size:13px;color:var(--text-light);">'+(search?"No matching subjects.":empty)+'</p>';
    return;
  }
  const [title,type,container,header,listClass,card,details,icon]=info[view];
  let rows="";
  if(view==="syllabus"){
    const url=A.safeUrl(A.entry(links,CLASSROOM_BRANCH_ID,SEMESTER_NUMBER,"SYLLABUS","Syllabus")?.url)||(CLASSROOM_BRANCH_ID===A.CSE&&SEMESTER_NUMBER<=4?"syllabi/semester-"+SEMESTER_NUMBER+".pdf":"");
    rows='<div class="syllabus-card"><div class="syllabus-info"><i class="fas fa-file-invoice"></i><span>Semester '+SEMESTER_NUMBER+' Syllabus</span></div>'+download({code:"Syllabus",name:"Semester "+SEMESTER_NUMBER},type,url)+'</div>';
    if(!branch)rows='<p>No branch selected.</p>';
  }else rows=list.length?list.map(s=>'<div class="'+card+'">'+(details?'<div class="'+details+'"><i class="fas '+icon+'"></i><span>'+A.esc(s.name)+'</span></div>':'<span>'+A.esc(s.name)+'</span>')+download(s,type,linkFor(s,type),view!=="ebooks")+'</div>').join(""):'<p style="font-size:13px;color:var(--text-light);">'+empty+'</p>';
  $("resource-view").innerHTML='<h1 class="resource-heading">'+title+'</h1><div class="'+container+'"><div class="'+header+'">'+(view==="ebooks"?"":'<i class="fas '+(view==="syllabus"?"fa-university":"fa-layer-group")+'"></i> ')+A.esc(branch?.name||"Select branch")+' • Semester '+SEMESTER_NUMBER+'</div><div class="'+listClass+'">'+rows+'</div></div><div style="height:40px"></div>';
}
async function loadContext(){
  const id=++seq;loaded=false;subjects=[];render();saveContext();
  document.dispatchEvent(new Event("classroom:changed"));
  if(!CLASSROOM_BRANCH_ID){loaded=true;render();return;}
  const bid=CLASSROOM_BRANCH_ID,sem=SEMESTER_NUMBER;
  let map={};try{map=await A.read("links");}catch{}
  if(id!==seq)return;links=map;
  try{const data=await A.subjects(bid,sem,links);if(id!==seq)return;subjects=data;}catch{if(id!==seq)return;subjects=bid===A.CSE?(A.seeds[sem]||[]):[];}
  if(id!==seq)return;loaded=true;render();
}
function updateNavigation(){
  $("overview-view").hidden=view!=="overview";$("resource-view").hidden=view==="overview";
  // Match original sidebar and bottom active states without reloading semester pages.
  document.querySelectorAll(".nav-links a").forEach(a=>{const linkView=new URL(a.href).searchParams.get("view")||"overview";a.querySelector("li")?.classList.toggle("active",a.getAttribute("href").startsWith("index.html")&&linkView===view);});
  document.querySelectorAll(".bottom-nav a.nav-link").forEach(a=>{const isClassroom=a.getAttribute("href").startsWith("index.html");a.classList.toggle("active",isClassroom&&(new URL(a.href).searchParams.get("view")||"overview")===view);});
  $("academicsTrigger").classList.toggle("active",["ebooks","pyqs","syllabus"].includes(view));
}
const toggle=$("profileToggle"),menu=$("branchMenu");toggle.addEventListener("click",e=>{if(menu.contains(e.target))return;e.stopPropagation();menu.classList.toggle("show");});
const utility=$("utilityMenu"),trigger=$("academicsTrigger");trigger.addEventListener("click",e=>{if(e.target.closest("a"))return;e.stopPropagation();utility.classList.toggle("show");});
document.addEventListener("click",()=>{menu.classList.remove("show");utility.classList.remove("show");});
$("searchBox").addEventListener("input",render);$("searchBtn").onclick=()=>{render();$("classnotes-list").scrollIntoView({behavior:"smooth",block:"nearest"});};
elProgram.onchange=()=>{setContext(elProgram.value,"",1);loadContext();};
elBranch.onchange=()=>{setContext(elProgram.value,elBranch.value,1);loadContext();};
elSemester.onchange=()=>{SEMESTER_NUMBER=Number(elSemester.value)||1;loadContext();};
function banner(value){
  const source=value?.imageData,valid=typeof source==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(source);
  $("classroom-ad").hidden=!valid;
  if(valid){$("classroom-ad-image").src=source;$("classroom-ad-image").alt=value.alt||"PlayLearn banner";}
}
if(db)db.ref("classroomBanner").on("value",snap=>banner(snap.val()),()=>{});
updateNavigation();
async function start(){
  try{branches=await A.branches();}catch{}
  const b=branches.find(b=>b.id===desired)||A.DEFAULT;
  setContext(b.programme,b.id,initialSemester);await loadContext();
}
start();
})();

/* Added controls use the original admin gate, styling and RTDB instance. */
function initClassroomAdmin(){
"use strict";
const A=PLClassroom,$=id=>document.getElementById(id);
if($("classroom-branch-form").dataset.ready)return;$("classroom-branch-form").dataset.ready="true";
let catalog=[A.DEFAULT],editing="",subjectSequence=0;
const button=(label,fn)=>{const b=document.createElement("button");b.className="btn btn-small";b.type="button";b.textContent=label;b.onclick=fn;return b;};
function cell(tr,text){const td=document.createElement("td");td.textContent=text;tr.append(td);return td;}
function empty(tbody,cols,msg){tbody.innerHTML='<tr><td colspan="'+cols+'" class="admin-empty">'+A.esc(msg)+'</td></tr>';}
async function reload(){
 try{catalog=await A.branches();}catch(error){console.error(error);showToast("Could not read branches from Realtime Database");}
 const body=$("admin-branch-list");body.replaceChildren();
 for(const branch of catalog){const tr=document.createElement("tr");cell(tr,branch.programme);cell(tr,branch.name);cell(tr,branch.semesters);cell(tr,"").append(button("Edit",()=>{editing=branch.id;$("admin-branch-programme").value=branch.programme;$("admin-branch-name").value=branch.name;$("admin-branch-semesters").value=branch.semesters;}));body.append(tr);}
 const selected=$("admin-subject-branch").value;
 A.fill($("admin-subject-branch"),catalog.map(b=>[b.id,b.programme+" — "+b.name]),selected||A.CSE);
 await syncSubjectSemester();
}
async function syncSubjectSemester(){
 const branch=catalog.find(b=>b.id===$("admin-subject-branch").value);A.fill($("admin-subject-semester"),A.terms(branch),$("admin-subject-semester").value||"1");await loadSubjects();
}
async function loadSubjects(){
 const run=++subjectSequence,bid=$("admin-subject-branch").value,sem=Number($("admin-subject-semester").value),body=$("admin-subject-list");
 empty(body,3,"Loading…");
 if(!bid||!sem){empty(body,3,"Select a branch and semester.");return;}
 try{
  const subjects=await A.subjects(bid,sem,await A.read("links"));if(run!==subjectSequence)return;body.replaceChildren();
  for(const s of subjects){const tr=document.createElement("tr");cell(tr,s.code);cell(tr,s.name);cell(tr,"").append(button("Edit",()=>{$("admin-subject-code").value=s.code;$("admin-subject-name").value=s.name;}));body.append(tr);}
  if(!subjects.length)empty(body,3,"No subjects added.");
 }catch(error){if(run===subjectSequence)empty(body,3,"Could not load subjects.");}
}
function bindForm(id,fn){const f=$(id);f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button[type=submit]");b.disabled=true;try{await fn(f);}catch(error){console.error(error);showToast("Couldn't save — check Realtime Database permissions");}finally{b.disabled=false;}};}
bindForm("classroom-branch-form",async f=>{
 const programme=$("admin-branch-programme").value,name=$("admin-branch-name").value.trim(),semesters=Number($("admin-branch-semesters").value),slug=A.safeKey(name).toLowerCase(),id=editing||programme.toLowerCase()+"-"+slug;
 if(!["UG","PG"].includes(programme)||!slug||!Number.isInteger(semesters)||semesters<1||semesters>12){showToast("Enter a valid branch name and semester count");return;}
 if(!editing&&catalog.some(b=>b.id===id)){showToast("Branch already exists — use Edit");return;}
 // A stable branch ID stays the same when a display name changes.
 if(editing===A.CSE&&programme!=="PG"){showToast("MTech CSE must remain in PG");return;}
 await db.ref("classroomBranches/"+id).set({programme,name,semesters,updatedAt:Date.now()});
 editing="";f.reset();await reload();showToast("Branch saved");
});
$("admin-branch-reset").onclick=()=>{editing="";$("classroom-branch-form").reset();};
$("admin-subject-branch").onchange=syncSubjectSemester;$("admin-subject-semester").onchange=loadSubjects;
bindForm("classroom-subject-form",async f=>{
 const bid=$("admin-subject-branch").value,sem=Number($("admin-subject-semester").value),code=$("admin-subject-code").value.trim().toUpperCase(),name=$("admin-subject-name").value.trim();
 if(!bid||!sem||!code||!name||A.safeKey(code)!==code){showToast("Enter a valid subject code and name");return;}
 await db.ref("classroomSubjects/"+bid+"/"+sem+"/"+code).set({name});$("admin-subject-code").value="";$("admin-subject-name").value="";await loadSubjects();showToast("Subject saved");
});
function preview(value){
 const node=$("admin-banner-preview");node.replaceChildren();
 if(typeof value?.imageData==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value.imageData)){
 const img=document.createElement("img");img.src=value.imageData;img.alt=value.alt||"Classroom banner";img.style.cssText="display:block;width:100%;max-height:300px;object-fit:contain;border-radius:8px;";node.append(img);
 }else node.textContent="No banner uploaded.";
}
bindForm("classroom-banner-form",async f=>{
 const file=$("admin-banner-file").files[0];if(!file||file.size>5*1024*1024){showToast("Select a PNG up to 5 MiB");return;}
 const bytes=new Uint8Array(await file.slice(0,8).arrayBuffer());if([137,80,78,71,13,10,26,10].some((v,i)=>bytes[i]!==v)){showToast("Select a valid PNG");return;}
 const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve("data:image/png;base64,"+String(r.result).split(",")[1]);r.onerror=reject;r.readAsDataURL(file);});
 await new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=()=>reject(Error("Invalid PNG"));image.src=data;});
 await db.ref("classroomBanner").set({imageData:data,alt:$("admin-banner-alt").value.trim()||"PlayLearn banner",updatedAt:Date.now()});
 f.reset();showToast("Banner published for all classrooms");
});
$("admin-banner-remove").onclick=async()=>{if(!confirm("Remove the shared classroom banner?"))return;try{await db.ref("classroomBanner").remove();showToast("Banner removed");}catch(error){showToast("Couldn't remove banner");}};
if(db)db.ref("classroomBanner").on("value",snap=>preview(snap.val()),()=>preview(null));
reload();
}

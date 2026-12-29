/* Shared programme/branch/semester catalogue using the existing Realtime Database. */
(() => {
  "use strict";
  const CSE="pg-mtech-cse",DEFAULT={id:CSE,programme:"PG",name:"MTech CSE",semesters:4};
  const TYPES=["Notes","PYQs","eBooks","Syllabus"];
  const seeds=window.PL_CLASSROOM_SEED||{};
  const safeKey=s=>String(s||"").trim().replace(/[^A-Za-z0-9_-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
  const safeUrl=value=>{try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:"";}catch{return "";}};
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function read(path){if(typeof db==="undefined"||!db)throw Error("Database not connected");const snap=await db.ref(path).once("value");return snap.val()||{};}
  async function branches(){
    const raw=await read("classroomBranches");const map=new Map([[CSE,DEFAULT]]);
    Object.entries(raw).forEach(([id,b])=>{if(b&&["UG","PG"].includes(b.programme)&&b.name&&Number(b.semesters)>=1&&Number(b.semesters)<=12)map.set(id,{...b,id,semesters:Number(b.semesters)});});
    return [...map.values()].sort((a,b)=>a.programme.localeCompare(b.programme)||a.name.localeCompare(b.name));
  }
  async function subjects(branchId,semester,links={}){
    const map=new Map((branchId===CSE?seeds[semester]||[]:[]).map(s=>[s.code,s]));
    const raw=await read("classroomSubjects/"+branchId+"/"+semester);
    Object.entries(raw).forEach(([code,v])=>{if(v?.name)map.set(code,{code,name:v.name});});
    // A subject recorded by a prior executive upload is also shown even if a
    // separate catalog entry wasn't created.
    Object.values(links).forEach(row=>{if(row?.branchId===branchId&&Number(row.semester)===Number(semester)&&row.subjectCode&&row.subjectName&&row.type!=="Syllabus"&&!map.has(row.subjectCode))map.set(row.subjectCode,{code:row.subjectCode,name:row.subjectName});});
    return [...map.values()];
  }
  function key(branchId,semester,code,type){
    if(branchId===CSE&&type!=="Syllabus"&&(seeds[semester]||[]).some(s=>s.code===code))return code+"-"+type;
    return branchId+"--"+semester+"--"+code+"-"+type;
  }
  function entry(links,branchId,semester,code,type){return links[key(branchId,semester,code,type)]||null;}
  function identify(id,row){
    if(row.branchId&&row.semester&&row.type)return {branchId:row.branchId,semester:Number(row.semester),code:row.subjectCode||"",name:row.subjectName||"",type:row.type};
    for(const [semester,items] of Object.entries(seeds))for(const s of items)for(const type of TYPES.slice(0,3))if(id===s.code+"-"+type)return {branchId:CSE,semester:Number(semester),code:s.code,name:s.name,type};
    return null;
  }
  function fill(select,items,chosen="",placeholder=""){select.replaceChildren(...(placeholder?[new Option(placeholder,"")]:[]),...items.map(([v,l])=>new Option(l,v)));if(items.some(([v])=>String(v)===String(chosen)))select.value=String(chosen);else if(!placeholder&&items.length)select.value=String(items[0][0]);}
  function terms(branch){return Array.from({length:branch?.semesters||0},(_,i)=>[String(i+1),"Semester "+(i+1)]);}
  window.PLClassroom={CSE,DEFAULT,TYPES,seeds,safeKey,safeUrl,esc,read,branches,subjects,key,entry,identify,fill,terms};
})();

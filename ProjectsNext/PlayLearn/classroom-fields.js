/* Adds dependent programme / branch / semester choices to the existing account forms. */
(() => {
"use strict";
const A=PLClassroom,$=id=>document.getElementById(id);
const prefixes=["signup","gc","pi"].filter(p=>$(p+"-branch"));
let branches=[A.DEFAULT],pending={};
function configure(p,branchId,semester,programme){
 const branch=branches.find(b=>b.id===branchId);
 const level=$(p+"-programme");level.value=programme||branch?.programme||"PG";
 const options=branches.filter(b=>b.programme===level.value);
 A.fill($(p+"-branch"),options.map(b=>[b.id,b.name]),branchId);
 const selected=options.find(b=>b.id===$(p+"-branch").value);
 if(!selected){$(p+"-branch").replaceChildren(new Option("No branches available",""));$(p+"-semester").replaceChildren(new Option("Select branch first",""));return;}
 A.fill($(p+"-semester"),A.terms(selected),String(Math.min(Math.max(1,Number(semester)||1),selected.semesters)));
}
function select(p,branchId,semester,programme){pending[p]={branchId,semester,programme};configure(p,branchId,semester,programme);}
prefixes.forEach(p=>{
 configure(p,A.CSE,1,"PG");
 $(p+"-programme").onchange=()=>select(p,"",1,$(p+"-programme").value);
 $(p+"-branch").onchange=()=>select(p,$(p+"-branch").value,1,$(p+"-programme").value);
 $(p+"-semester").onchange=()=>{pending[p]={branchId:$(p+"-branch").value,semester:$(p+"-semester").value,programme:$(p+"-programme").value};};
});
A.branches().then(b=>{branches=b;for(const p of prefixes){const s=pending[p]||{branchId:$(p+"-branch").value||A.CSE,semester:$(p+"-semester").value||1,programme:$(p+"-programme").value};configure(p,s.branchId,s.semester,s.programme);}}).catch(()=>{});
function savePreference(email,branchId,semester){try{localStorage.setItem("PlayLearn_classroom_view:"+String(email).toLowerCase(),JSON.stringify({branchId,semester:Number(semester)}));}catch{}}
window.PLClassroomFields={select,savePreference};
})();

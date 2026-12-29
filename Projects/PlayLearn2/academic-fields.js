/* Dynamic branch/semester fields for student registration and profile. */
(() => {
const A=window.PLAcademic, $=id=>document.getElementById(id);
let catalog={branches:[A.seedBranch]}, pending={};
const prefixes=['signup','gc','pi'].filter(p=>$(p+'-branch'));
function fill(node,items,value){node.replaceChildren(...items.map(([v,l])=>new Option(l,v)));node.value=items.some(x=>String(x[0])===String(value))?String(value):String(items[0]?.[0]||'');}
function configure(p,branchId,semester,level){
 const levelSelect=$(p+'-level'),branchSelect=$(p+'-branch'),semSelect=$(p+'-semester');
 const branch=catalog.branches.find(b=>b.id===branchId);
 if(level)levelSelect.value=level;else if(branch)levelSelect.value=branch.level;
 fill(branchSelect,catalog.branches.filter(b=>b.level===levelSelect.value).map(b=>[b.id,b.name]),branchId);
 const current=catalog.branches.find(b=>b.id===branchSelect.value);
 fill(semSelect,Array.from({length:Math.min(12,Number(current?.semesters)||0)},(_,i)=>[i+1,'Semester '+(i+1)]),semester);
 if(!current){branchSelect.add(new Option('No branches available',''));branchSelect.value='';semSelect.add(new Option('Select branch first',''));semSelect.value='';}
}
function select(p,branchId,semester){pending[p]={branchId,semester};configure(p,branchId,semester);}
for(const p of prefixes){
 configure(p,A.CSE,1);
 $(p+'-level').onchange=()=>{pending[p]={branchId:'',semester:1};configure(p,'',1,$(p+'-level').value);};
 $(p+'-branch').onchange=()=>{pending[p]={branchId:$(p+'-branch').value,semester:1};configure(p,$(p+'-branch').value,1);};
 $(p+'-semester').onchange=()=>{pending[p]={branchId:$(p+'-branch').value,semester:$(p+'-semester').value};};
}
A.catalog().then(v=>{catalog=v;for(const p of prefixes){const s=pending[p]||{branchId:$(p+'-branch').value||A.CSE,semester:$(p+'-semester').value||1};configure(p,s.branchId,s.semester,s.branchId?undefined:$(p+'-level').value);}});
async function savePreference(email,branchId,semester){
 const branch=catalog.branches.find(b=>b.id===branchId);if(!branch)return;
 const pref={branchId,semester:Number(semester),level:branch.level};
 try{localStorage.setItem('PlayLearn_academic_view:'+String(email).toLowerCase(),JSON.stringify(pref));}catch{}
 const u=auth?.currentUser;if(u?.email?.toLowerCase()===String(email).toLowerCase())try{await A.write('pl_student_preferences',u.uid,pref);}catch{}
}
async function legacyLinksSnapshot(){
 const rows=await Promise.all([1,2,3,4].map(sem=>A.materials(A.CSE,sem)));
 const links=await A.legacyRoot("links").catch(()=>({}));for(const result of rows)for(const row of result.items)if(A.TYPES.includes(row.type))links[row.code+'-'+row.type]={...row,url:row.url};
 return {exists:()=>Object.keys(links).length>0,val:()=>links};
}
window.PLAcademicFields={select,savePreference,legacyLinksSnapshot};
})();

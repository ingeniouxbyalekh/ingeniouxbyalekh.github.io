/* Admin/editor academic console. Firebase custom claims enforced by Firestore rules. */
(() => {
'use strict';
const A=window.PLAcademic;
const el=(tag,props={},children=[])=>{const n=document.createElement(tag);Object.entries(props).forEach(([k,v])=>{if(k==='text')n.textContent=v;else if(k==='className')n.className=v;else n.setAttribute(k,v);});for(const c of children)n.append(c);return n;};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(v,l)=>new Option(l,v);
const safeId=s=>String(s).trim().replace(/[^a-zA-Z0-9_.-]/g,'-').toLowerCase().replace(/-+/g,'-').replace(/^-|-$/g,'');
const titleCase=s=>String(s||'').trim();
const template=admin=>`
<div class="academic-heading"><div><div class="academic-eyebrow">PLAYLEARN ADMINISTRATION</div><h1>Classroom management</h1><p>Manage every programme, semester and the shared classroom experience.</p></div><span class="academic-status" id="academic-role-status">Firebase verification required</span></div>
<div id="academic-auth-gate" class="academic-panel academic-auth-gate"><div><h2>Authorize Firestore access</h2><p>Connect your authorized Firebase Google account to write academic data securely. Your existing PlayLearn admin or executive login is retained.</p></div><button type="button" id="academic-connect" class="campus-btn primary">Connect Firebase account</button></div>
<div id="academic-console" hidden>
<div class="academic-toolbar"><div class="academic-tabs" role="navigation" aria-label="Academic management">
<button type="button" data-tab="branches" class="selected">Branches</button><button type="button" data-tab="subjects">Subjects</button><button type="button" data-tab="materials">Resources</button><button type="button" data-tab="announcements">Announcements</button>${admin?'<button type="button" data-tab="banner">Banner</button><button type="button" data-tab="migration">Database migration</button>':''}
</div><button type="button" id="academic-reload" class="campus-btn secondary">Refresh</button></div>
<div class="academic-message" id="academic-message" role="status" hidden></div>
<section class="academic-panel" data-panel="branches">
<div class="academic-panel-head"><div><h2>Programmes & branches</h2><p>Organize undergraduate and postgraduate branches. Each branch defines its own semester count.</p></div></div>
${admin?'<form id="academic-branch-form" class="academic-form"><input id="branch-edit-id" type="hidden"><label>Programme<select id="branch-level"><option value="UG">Undergraduate (UG)</option><option value="PG">Postgraduate (PG)</option></select></label><label>Branch name<input id="branch-name" required maxlength="100" placeholder="e.g. BTech Computer Science"></label><label>Number of semesters<input id="branch-terms" type="number" min="1" max="12" required value="8"></label><button class="campus-btn primary" type="submit">Save branch</button><button type="button" id="branch-reset" class="campus-btn secondary">Reset</button></form>':''}
<div id="academic-branch-list" class="academic-table"></div></section>
<section class="academic-panel" data-panel="subjects" hidden><div class="academic-panel-head"><div><h2>Subjects</h2><p>Add or update subjects for any branch and semester.</p></div></div>
<div class="academic-form"><label>Branch<select id="subject-branch"></select></label><label>Semester<select id="subject-sem"></select></label></div>
<form id="academic-subject-form" class="academic-form"><label>Subject code<input id="subject-code" required maxlength="60" placeholder="e.g. CS6101"></label><label>Subject name<input id="subject-name" required maxlength="180" placeholder="e.g. Data Structures"></label><button class="campus-btn primary" type="submit">Save subject</button></form>
<div id="academic-subject-list" class="academic-table"></div></section>
<section class="academic-panel" data-panel="materials" hidden><div class="academic-panel-head"><div><h2>Study resources</h2><p>Manage Notes, PYQs, eBooks and semester syllabus links. A saved Firestore entry overrides the matching legacy link.</p></div></div>
<div class="academic-form"><label>Branch<select id="material-branch"></select></label><label>Semester<select id="material-sem"></select></label></div>
<form id="academic-material-form" class="academic-form"><label>Resource type<select id="material-type"><option>Notes</option><option>PYQs</option><option>eBooks</option><option>Syllabus</option></select></label><label id="material-subject-wrap">Subject<select id="material-subject" required></select></label><label class="wide-label">Download URL<input id="material-url" type="url" placeholder="https://…" required></label><button class="campus-btn primary" type="submit">Save resource</button></form>
<div id="academic-material-list" class="academic-table"></div></section>
<section class="academic-panel" data-panel="announcements" hidden><div class="academic-panel-head"><div><h2>Announcements</h2><p>Publish an update for all students or a particular branch and semester.</p></div></div><form id="academic-notice-form" class="academic-form"><label>Branch<select id="notice-branch"></select></label><label>Semester<select id="notice-sem"></select></label><label class="wide-label">Message<textarea id="notice-message" required maxlength="3000" placeholder="Write your announcement"></textarea></label><label class="wide-label">Optional link<input id="notice-link" type="url" placeholder="https://…"></label><button class="campus-btn primary" type="submit">Publish announcement</button></form><div id="academic-notice-list" class="academic-table"></div></section>
${admin?`<section class="academic-panel" data-panel="banner" hidden><div class="academic-panel-head"><div><h2>Shared dashboard banner</h2><p>Upload one PNG for all UG and PG dashboards. Recommended 1600 × 420 px; maximum source file 5 MiB.</p></div></div><div id="academic-banner-preview" class="academic-banner-preview">No banner uploaded</div><form id="academic-banner-form" class="academic-form"><label class="wide-label">PNG file<input id="academic-banner-file" type="file" accept="image/png,.png" required></label><label class="wide-label">Alternative text<input id="academic-banner-alt" maxlength="180" placeholder="Describe the banner"></label><button class="campus-btn primary" type="submit">Publish banner</button><button id="academic-banner-remove" type="button" class="campus-btn danger">Remove banner</button></form></section>
<section class="academic-panel" data-panel="migration" hidden><div class="academic-panel-head"><div><h2>Realtime Database → Firestore</h2><p>Copy all Realtime Database data into a private, verified Firestore backup. Legacy resource links are imported into the live academic collections.</p></div></div><div class="migration-flow"><div><strong>Realtime Database</strong><span>Existing records remain untouched</span></div><span>→</span><div><strong>Firestore</strong><span>Verified copy + academic link import</span></div></div><div class="migration-warning">This copy includes sensitive legacy records, including account data. Only a Firebase administrator with the <code>playlearnAdmin</code> custom claim can access it. Do not use public Firestore rules. Pause old-site edits while copying. Existing legacy account, checkout and other operational records continue to use Realtime Database until their authentication and workflows are migrated.</div><label class="confirm-line"><input type="checkbox" id="migration-confirm"> I understand and want to create a complete private backup.</label><button id="academic-migrate" type="button" class="campus-btn primary" disabled>Copy Realtime Database to Firestore</button><p id="migration-progress" class="academic-progress" aria-live="polite"></p><div id="migration-last" class="academic-table"></div></section>`:''}
</div>`;
function mount(host,admin=true){
 if(!host||host.dataset.mounted)return;host.dataset.mounted='true';host.classList.add('admin-academics');host.innerHTML=template(admin);
 const $=id=>host.querySelector('#'+id);
 let catalog={branches:[],subjects:[]},active='branches',role='',rows=[],materialRun=0;
 const message=(text,error=false)=>{const n=$('academic-message');n.hidden=!text;n.textContent=text;n.classList.toggle('error',error);};
 const gateMessage=text=>{$('academic-role-status').textContent=text;};
 const report=e=>message(e?.message||String(e),true);
 function changeTab(t){active=t;host.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('selected',x.dataset.tab===t));host.querySelectorAll('[data-panel]').forEach(x=>x.hidden=x.dataset.panel!==t);message('');if(t==='materials')loadMaterials().catch(report);if(t==='announcements')loadNotices().catch(report);if(t==='banner')loadBanner().catch(report);if(t==='migration')loadMigration().catch(report);}
 function setOptions(node,items,fallback=''){const current=node.value;node.replaceChildren(...items.map(x=>option(x[0],x[1])));node.value=items.some(x=>x[0]===current)?current:items.some(x=>x[0]===fallback)?fallback:items[0]?.[0]||'';}
 function branch(id){return catalog.branches.find(x=>x.id===id);}
 function branchOptions(all=false){return [...(all?[['all','All branches']]:[]),...catalog.branches.map(x=>[x.id,x.level+' · '+x.name])];}
 function semesterOptions(id,all=false){const n=Math.max(0,Math.min(12,Number(branch(id)?.semesters)||0));return [...(all?[['all','All semesters']]:[]),...Array.from({length:n},(_,i)=>[String(i+1),'Semester '+(i+1)])];}
 function table(node,headers,data,render){
  node.replaceChildren();if(!data.length){node.append(el('div',{className:'academic-empty',text:'No records yet.'}));return;}
  const wrap=el('div',{className:'academic-table-scroll'}),table=el('table'),head=el('thead'),tr=el('tr');
  headers.forEach(h=>tr.append(el('th',{text:h})));head.append(tr);table.append(head);const body=el('tbody');
  data.forEach(row=>{const line=el('tr');for(const val of render(row)){const td=el('td');if(val instanceof Node)td.append(val);else td.textContent=val??'—';line.append(td);}body.append(line);});table.append(body);wrap.append(table);node.append(wrap);
 }
 function action(label,handler,danger=false){const b=el('button',{type:'button',className:'campus-btn '+(danger?'danger':'secondary'),text:label});b.onclick=async()=>{b.disabled=true;try{await handler();}catch(e){report(e);}finally{b.disabled=false;}};return b;}
 function pair(...buttons){return el('div',{className:'academic-row-actions'},buttons);}
 async function guard(){const r=await A.requireRole(admin);if(admin&&r!=='admin')throw Error('Admin role required.');}
 async function reload(){
  const result=await A.catalog();if(!result.online)throw Error('Could not read Firestore catalogue. Check the published rules and connection.');
  catalog=result;
  for(const id of ['subject-branch','material-branch','notice-branch'])setOptions($(id),branchOptions(id==='notice-branch'),A.CSE);
  syncSubjects();syncMaterials();syncNoticeSem();
  renderBranches();renderSubjects();
  if(active==='materials')await loadMaterials();
 }
 function renderBranches(){
  table($('academic-branch-list'),admin?['Programme','Branch','Semesters','Actions']:['Programme','Branch','Semesters'],catalog.branches,b=>[b.level,b.name,String(b.semesters),...(admin?[pair(action('Edit',()=>{$('branch-edit-id').value=b.id;$('branch-level').value=b.level;$('branch-name').value=b.name;$('branch-terms').value=b.semesters;}),action('Archive',async()=>{if(!confirm('Archive '+b.name+'? Its data will be kept but hidden from the dashboard.'))return;await guard();await A.write('pl_branches',b.id,{...b,active:false});await reload();message('Branch archived.');},true))]:[])]);
 }
 function syncSubjects(){setOptions($('subject-sem'),semesterOptions($('subject-branch').value));renderSubjects();}
 function renderSubjects(){
  const bid=$('subject-branch').value,sem=Number($('subject-sem').value);
  table($('academic-subject-list'),['Code','Subject','Actions'],catalog.subjects.filter(s=>s.branchId===bid&&Number(s.semester)===sem),s=>[s.code,s.name,pair(action('Edit',()=>{$('subject-code').value=s.code;$('subject-name').value=s.name;}),action('Archive',async()=>{if(!confirm('Archive this subject? Its resource records will be retained.'))return;await guard();await A.write('pl_subjects',s.id,{...s,active:false});await reload();message('Subject archived.');},true))]);
 }
 function syncMaterials(){
  setOptions($('material-sem'),semesterOptions($('material-branch').value));const bid=$('material-branch').value,sem=Number($('material-sem').value);
  setOptions($('material-subject'),catalog.subjects.filter(s=>s.branchId===bid&&Number(s.semester)===sem).map(s=>[s.code,s.code+' — '+s.name]));
  const syllabus=$('material-type').value==='Syllabus';$('material-subject-wrap').hidden=syllabus;$('material-subject').required=!syllabus;
 }
 async function loadMaterials(){
  const run=++materialRun,bid=$('material-branch').value,sem=Number($('material-sem').value);if(!bid||!sem){$('academic-material-list').textContent='Select a branch.';return;}
  $('academic-material-list').textContent='Loading resources…';const result=await A.materials(bid,sem);if(run!==materialRun)return;if(!result.online)throw Error('Unable to load Firestore resources.');rows=result.items;
  table($('academic-material-list'),['Subject','Type','URL','Actions'],rows,r=>{const link=el('a',{href:A.safeUrl(r.url)||'#',target:'_blank',rel:'noopener noreferrer',text:A.safeUrl(r.url)?'Open link':'Unavailable'});return [r.code||'Semester syllabus',r.type,link,pair(action('Edit',()=>{$('material-type').value=r.type;syncMaterials();$('material-subject').value=r.code||'';$('material-url').value=r.url;}),action('Remove',async()=>{if(!confirm('Remove this resource from the dashboard?'))return;await guard();await A.write('pl_materials',r.id,{branchId:r.branchId,semester:r.semester,code:r.code||'',type:r.type,deleted:true,url:''});await loadMaterials();message('Resource removed.');},true))]});
 }
 function syncNoticeSem(){setOptions($('notice-sem'),semesterOptions($('notice-branch').value,true));}
 async function loadNotices(){const data=(await A.list('pl_announcements')).filter(n=>!n.deleted).sort((a,b)=>b.createdAt-a.createdAt);table($('academic-notice-list'),['Audience','Message','Published','Actions'],data,n=>[(n.branchId==='all'?'All branches':branch(n.branchId)?.name||n.branchId)+' · '+(n.semester==='all'?'All semesters':'Semester '+n.semester),n.message,new Date(n.createdAt||0).toLocaleDateString('en-IN'),pair(action('Remove',async()=>{if(!confirm('Remove this announcement?'))return;await guard();await A.write('pl_announcements',n.id,{deleted:true});await loadNotices();message('Announcement removed.');},true))]);}
 async function loadBanner(){
  if(!admin)return;const record=await A.getBanner(),node=$('academic-banner-preview');node.replaceChildren();
  if(record?.active!==false&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(record?.imageData||'')){node.append(el('img',{src:record.imageData,alt:record.alt||'Shared banner'}));$('academic-banner-alt').value=record.alt||'';}else{node.textContent='No banner uploaded';}
 }
 async function loadMigration(){
  if(!admin)return;const data=(await A.list('pl_migrations')).sort((a,b)=>b.createdAt-a.createdAt);
  table($('migration-last'),['Date','Status','Size','Reference'],data.slice(0,10),r=>[new Date(r.createdAt||0).toLocaleString('en-IN'),r.status,Math.round((r.bytes||0)/1024)+' KiB',r.id]);
 }
 function bindForm(id,handler){const form=$(id);if(!form)return;form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button[type="submit"]');b.disabled=true;message('Saving…');try{await guard();await handler(form);}catch(e){report(e);}finally{b.disabled=false;}};}
 host.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
 $('academic-reload').onclick=()=>reload().then(()=>message('Catalogue refreshed.')).catch(report);
 $('subject-branch').onchange=syncSubjects;$('subject-sem').onchange=renderSubjects;
 $('material-branch').onchange=()=>{syncMaterials();loadMaterials().catch(report);};$('material-sem').onchange=()=>{syncMaterials();loadMaterials().catch(report);};$('material-type').onchange=syncMaterials;
 $('notice-branch').onchange=syncNoticeSem;
 if(admin){
  $('branch-reset').onclick=()=>{$('academic-branch-form').reset();$('branch-edit-id').value='';};
  bindForm('academic-branch-form',async form=>{const level=$('branch-level').value,name=titleCase($('branch-name').value),semesters=Number($('branch-terms').value),id=$('branch-edit-id').value||level.toLowerCase()+'-'+safeId(name);if(!name||!safeId(name)||!Number.isInteger(semesters)||semesters<1||semesters>12)throw Error('Enter a valid branch name and semester count.');if(!$('branch-edit-id').value&&catalog.branches.some(b=>b.id===id))throw Error('A branch with this name already exists. Use Edit.');await A.write('pl_branches',id,{level,name,semesters,active:true});form.reset();$('branch-edit-id').value='';await reload();message('Branch saved to Firestore.');});
  bindForm('academic-banner-form',async form=>{const file=$('academic-banner-file').files[0];if(!file||file.size>5*1024*1024)throw Error('Choose a PNG of up to 5 MiB.');const header=new Uint8Array(await file.slice(0,8).arrayBuffer());if([137,80,78,71,13,10,26,10].some((v,i)=>header[i]!==v))throw Error('The selected file is not a valid PNG.');const imageData=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve('data:image/png;base64,'+String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(file);});await new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=()=>reject(Error('PNG could not be decoded.'));img.src=imageData;});await A.publishBanner(file,$('academic-banner-alt').value.trim()||'PlayLearn campus banner');form.reset();await loadBanner();message('Shared banner published.');});
  $('academic-banner-remove').onclick=async()=>{if(!confirm('Remove the shared banner?'))return;try{await guard();await A.write('pl_settings','banner',{active:false,imageData:'',assetId:'',chunks:0});await loadBanner();message('Banner removed.');}catch(e){report(e);}};
  $('migration-confirm').onchange=()=>{$('academic-migrate').disabled=!$('migration-confirm').checked;};
  $('academic-migrate').onclick=async()=>{if(!$('migration-confirm').checked)return;const b=$('academic-migrate');b.disabled=true;$('migration-confirm').disabled=true;try{await guard();const result=await A.migrate(t=>$('migration-progress').textContent=t);$('migration-progress').textContent='Migration complete. Reference: '+result.id+'. Original database was not changed.';await loadMigration();$('migration-confirm').checked=false;message('Verified copy completed.');}catch(e){$('migration-progress').textContent='Migration stopped: '+e.message+' Original data remains untouched. A partial backup may exist.';report(e);}finally{$('migration-confirm').disabled=false;b.disabled=!$('migration-confirm').checked;}};
 }
 bindForm('academic-subject-form',async form=>{const branchId=$('subject-branch').value,semester=Number($('subject-sem').value),code=$('subject-code').value.trim().toUpperCase(),name=$('subject-name').value.trim();if(!branchId||!semester||!code||!name||/[\/~]/.test(code))throw Error('Choose a branch and semester, and enter a code without / or ~.');await A.write('pl_subjects',A.subjectId(branchId,semester,code),{branchId,semester,code,name,active:true});form.reset();await reload();message('Subject saved.');});
 bindForm('academic-material-form',async form=>{const branchId=$('material-branch').value,semester=Number($('material-sem').value),type=$('material-type').value,code=type==='Syllabus'?'':$('material-subject').value,url=A.safeUrl($('material-url').value);if(!branchId||!semester||!url||(!code&&type!=='Syllabus'))throw Error('Select a valid subject and enter an HTTP(S) URL.');const id=type==='Syllabus'?A.syllabusId(branchId,semester):A.materialId(branchId,semester,code,type);await A.write('pl_materials',id,{branchId,semester,code,type,url,deleted:false});$('material-url').value='';await loadMaterials();message('Resource saved to Firestore.');});
 bindForm('academic-notice-form',async form=>{const branchId=$('notice-branch').value,semester=$('notice-sem').value||'all',messageText=$('notice-message').value.trim(),link=$('notice-link').value.trim();if(!messageText||link&&!A.safeUrl(link))throw Error('Enter a message and a valid optional link.');await A.fs().collection('pl_announcements').add({branchId,semester,message:messageText,link,createdAt:Date.now(),deleted:false});form.reset();syncNoticeSem();await loadNotices();message('Announcement published.');});
 async function authorize(){
  try{
   role=await A.role();if(role!=='admin'&&(admin||role!=='editor')){ $('academic-console').hidden=true;$('academic-auth-gate').hidden=false;gateMessage(role?'Administrator role required':'Firebase verification required');return; }
   await reload();$('academic-console').hidden=false;$('academic-auth-gate').hidden=true;gateMessage(role==='admin'?'Verified Firebase admin':'Verified Firebase editor');
  }catch(e){gateMessage('Firestore unavailable');$('academic-auth-gate').hidden=false;$('academic-console').hidden=true;$('academic-auth-gate').querySelector('p').textContent=e.message;}
 }
 $('academic-connect').onclick=async()=>{const b=$('academic-connect');b.disabled=true;try{await signInWithGoogle();await authorize();if(!role||admin&&role!=='admin')gateMessage('Account has no required custom claim');}catch(e){gateMessage('Firebase sign-in failed');$('academic-auth-gate').querySelector('p').textContent=e.message;}finally{b.disabled=false;}};
 if(auth)auth.onAuthStateChanged(()=>authorize());else gateMessage('Firebase Auth SDK unavailable');
}
window.mountAcademicManager=mount;
})();

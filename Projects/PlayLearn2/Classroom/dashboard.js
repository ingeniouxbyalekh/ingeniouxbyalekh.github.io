(() => {
  'use strict';
  const A=window.PLAcademic,$=id=>document.getElementById(id);
  const views={overview:'Overview',notes:'Notes',pyqs:'Previous papers',ebooks:'eBooks',syllabus:'Syllabus',announcements:'Announcements'};
  const types={notes:'Notes',pyqs:'PYQs',ebooks:'eBooks'};
  const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const fmtName=s=>String(s||'').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bIpr\b/g,'IPR').replace(/\bIot\b/g,'IoT').replace(/\bIi\b/g,'II');
  const user=getUser();
  const state={catalog:{branches:[A.seedBranch],subjects:A.seeds},branch:A.CSE,sem:1,level:'PG',view:'overview',items:[],notices:[],purchases:new Set(),token:0};
  const q=new URLSearchParams(location.search);
  const prefKey='PlayLearn_academic_view:'+String(user?.email||'').toLowerCase();
  let pref={};try{pref=JSON.parse(localStorage.getItem(prefKey)||'{}');}catch{}
  function status(s){$('status-message').textContent=s;$('status-message').hidden=!s;}
  function setView(v){state.view=views[v]?v:'overview';$('page-title').textContent=views[state.view];document.querySelectorAll('.campus-sidebar [data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);if(b.dataset.view===state.view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});$('subject-search').value='';document.querySelector('.campus-sidebar').classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false');render();saveURL();}
  function saveURL(){const u=new URL(location.href);u.searchParams.set('branch',state.branch);u.searchParams.set('semester',state.sem);u.searchParams.set('view',state.view);history.replaceState(null,'',u);}
  function options(el,rows){el.replaceChildren(...rows.map(([id,label])=>{const o=document.createElement('option');o.value=id;o.textContent=label;return o;}));}
  function currentBranch(){return state.catalog.branches.find(b=>b.id===state.branch);}
  function updateSelectors(wantedBranch=state.branch,wantedSem=state.sem){
    const rows=state.catalog.branches.filter(b=>b.level===state.level);options($('branch-select'),rows.map(b=>[b.id,b.name]));
    state.branch=rows.find(b=>b.id===wantedBranch)?.id||rows[0]?.id||'';
    $('branch-select').value=state.branch;$('branch-select').disabled=!rows.length;
    const branch=currentBranch(),count=Math.max(0,Math.min(12,Number(branch?.semesters)||0));
    options($('semester-select'),Array.from({length:count},(_,i)=>[i+1,'Semester '+(i+1)]));
    state.sem=Math.min(Math.max(1,Number(wantedSem)||1),count||1);$('semester-select').value=String(state.sem);$('semester-select').disabled=!count;
    $('level-select').value=state.level;
  }
  function savePref(){
    const value={branchId:state.branch,semester:state.sem,level:state.level};
    if(!state.branch)return;
    try{localStorage.setItem(prefKey,JSON.stringify(value));}catch{}
    // Firebase Auth profiles get cloud preference; legacy sign-ins retain device-local preference.
    const u=auth?.currentUser;
    if(u?.email?.toLowerCase()===String(user.email).toLowerCase()) A.write('pl_student_preferences',u.uid,value).catch(()=>{});
  }
  const typeLabel=t=>t==='PYQs'?'PYQs':t;
  function allowed(type){
    if(state.branch!==A.CSE)return true;
    // Current legacy products are free. Preserve the original purchase check if any is priced later.
    const product=PlayLearn_PRODUCTS.find(p=>p.id==='cse-sem'+state.sem);
    return !product||Number(product.price)===0||state.purchases.has(product.id)||state.purchases.has((type==='PYQs'?'pyq':type==='eBooks'?'ebook':'cse')+'-sem'+state.sem);
  }
  function linkFor(s,type,large=false){
    const row=state.items.find(x=>x.code===s.code&&x.type===type);
    const url=A.safeUrl(row?.url);
    const icon=type==='Notes'?'fa-folder-open':type==='PYQs'?'fa-file-lines':'fa-book';
    if(!allowed(type))return '<a class="resource-link" href="../store.html"><i class="fa-solid fa-lock"></i> Unlock '+typeLabel(type)+'</a>';
    if(!url)return '<span class="resource-link unavailable'+(large?' download':'')+'" title="Not uploaded yet"><i class="fa-regular fa-clock"></i> '+(large?'Not uploaded':typeLabel(type))+'</span>';
    return '<a class="resource-link'+(large?' download':'')+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" data-material="'+esc(s.code+' '+type)+'"><i class="fa-solid '+icon+'"></i> '+(large?'Open '+typeLabel(type):typeLabel(type))+' <i class="fa-solid fa-arrow-up-right-from-square"></i></a>';
  }
  function noticeHTML(n,full=false){
    const date=n.createdAt?new Date(n.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
    const url=A.safeUrl(n.link),image=A.safeUrl(n.imageUrl);
    return '<article class="notice-item"><p>' + esc(full?n.message:String(n.message||'').slice(0,100)+(String(n.message||'').length>100?'…':'')) + '</p>'+(full&&image?'<img src="'+esc(image)+'" alt="Announcement image">':'')+(full&&url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open link ↗</a>':'')+'<time>'+esc(date)+'</time>'+(full?'<button class="text-button dismiss-notice" data-id="'+esc(n.id)+'" style="margin-left:12px">Dismiss</button>':'')+'</article>';
  }
  function showNotices(){const msg=state.notices.length?state.notices.slice(0,3).map(n=>noticeHTML(n)).join(''):'<p class="muted">No announcements yet.</p>';$('notice-preview').innerHTML=msg;$('nav-count').textContent=state.notices.length;$('nav-count').hidden=!state.notices.length;$('bell-dot').hidden=!state.notices.length;}
  function render(){
    const branch=currentBranch(),v=state.view,all=v==='overview',type=types[v];
    const special=v==='syllabus'||v==='announcements';
    $('overview-metrics').hidden=!all;$('shared-banner').hidden=!all;$('resource-layout').hidden=special;$('workspace-side').hidden=!all;$('resource-layout').style.gridTemplateColumns=all?'':'minmax(0,1fr)';
    $('special-view').hidden=!special;
    $('section-title').textContent=all?'Your subjects':views[v];$('section-sub').textContent=branch?branch.name+' · Semester '+state.sem:'Select a programme with a branch.';
    for(const [t,id] of [['Notes','notes-count'],['PYQs','pyqs-count'],['eBooks','ebooks-count']])$(id).textContent=state.items.filter(x=>x.type===t&&A.safeUrl(x.url)&&allowed(t)).length;
    let subjects=state.catalog.subjects.filter(s=>s.branchId===state.branch&&Number(s.semester)===state.sem);
    const search=$('subject-search').value.toLowerCase().trim();
    const filtered=subjects.filter(s=>(s.code+' '+s.name).toLowerCase().includes(search));
    $('subject-count').textContent=filtered.length+' subject'+(filtered.length===1?'':'s');
    $('subject-grid').innerHTML=filtered.length?filtered.map(s=>'<article class="subject-card surface"><div class="subject-top"><span class="subject-code">'+esc(s.code)+'</span><i class="fa-solid fa-book-open" style="color:#9baab7"></i></div><h3>'+esc(fmtName(s.name))+'</h3><div class="subject-resources">'+(type?linkFor(s,type,true):A.TYPES.map(t=>linkFor(s,t)).join(''))+'</div></article>').join(''):'<div class="surface empty-panel"><i class="fa-regular fa-folder-open"></i><h3>'+(search?'No matching subjects':branch?'No subjects yet':'No branches available')+'</h3><p>'+(search?'Try another search.':'Resources will appear when the administrator adds them.')+'</p></div>';
    showNotices();
    if(v==='announcements')$('special-view').innerHTML='<div class="special-card surface"><h2>Announcements</h2><p class="muted">Updates for your selected classroom.</p>'+(state.notices.length?state.notices.map(n=>noticeHTML(n,true)).join(''):'<p class="muted">You are all caught up.</p>')+'</div>';
    if(v==='syllabus'){
      const local=state.branch===A.CSE?'Semester'+state.sem+'/syllabus.pdf':'';
      const doc=state.items.find(x=>x.type==='Syllabus');
      const url=A.safeUrl(doc?.url)||local;
      $('special-view').innerHTML='<div class="special-card surface"><span class="metric-icon blue"><i class="fa-solid fa-list-check"></i></span><h2>'+esc(branch?.name||'Course')+' syllabus</h2><p class="muted">Semester '+state.sem+'</p>'+(url?'<a class="campus-btn primary" href="'+esc(url)+'" target="_blank" rel="noopener">Open syllabus PDF <i class="fa-solid fa-arrow-up-right-from-square"></i></a>':'<p class="muted">The syllabus has not been uploaded yet.</p>')+'</div>';
    }
  }
  async function loadContext(){
    const token=++state.token;state.items=[];state.notices=[];render();$('sync-text').textContent='Loading…';status('');
    if(!state.branch){$('sync-text').textContent='No branch';return;}
    try{
      const [m,n]=await Promise.all([A.materials(state.branch,state.sem),A.announcements(state.branch,state.sem,user)]);
      if(token!==state.token)return;
      state.items=m.items;let dismissed=[];try{dismissed=JSON.parse(localStorage.getItem(prefKey+':dismissed')||'[]');}catch{}
      state.notices=n.filter(x=>!dismissed.includes(x.id));
      $('sync-text').textContent=state.catalog.online&&m.online?'Firestore connected':state.catalog.online?'Resources syncing':'Legacy mode';
      if(!state.catalog.online||!m.online)status('Firestore is unavailable. Existing MTech CSE resources are loaded from Realtime Database where available.');
      render();
    }catch(err){if(token===state.token){$('sync-text').textContent='Unavailable';status('Could not load classroom resources. Refresh to try again.');}}
  }
  async function loadBanner(){
    try{const b=await A.getBanner();const uri=b?.imageData;if(b?.active!==false&&typeof uri==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(uri)){const img=$('banner-image');img.src=uri;img.alt=b.alt||'PlayLearn campus banner';img.hidden=false;$('banner-default').hidden=true;}else{$('banner-image').hidden=true;$('banner-default').hidden=false;}}catch{}
  }
  async function initialize(){
    if(!getUser()){location.reload();return;}
    state.catalog=await A.catalog();
    const u=auth?.currentUser;let cloudPref=null;
    if(u?.email?.toLowerCase()===String(user.email).toLowerCase())try{cloudPref=await A.get('pl_student_preferences',u.uid);}catch{}
    const desired=q.get('branch')||pref.branchId||cloudPref?.branchId||user.branchId||A.CSE;
    state.level=state.catalog.branches.find(b=>b.id===desired)?.level||'PG';
    updateSelectors(desired,q.get('semester')||pref.semester||cloudPref?.semester||user.semester||1);
    state.view=views[q.get('view')]?q.get('view'):'overview';
    if(!getUser()){location.reload();return;}
    setView(state.view);savePref();loadBanner();await loadContext();
  }
  $('menu-toggle').onclick=()=>{const open=document.querySelector('.campus-sidebar').classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open));};
  if(!user?.email){$('guest').hidden=false;$('profile-link').href='../login.html';$('account-name').textContent='Sign in';$('logout-btn').hidden=true;$('announcement-btn').hidden=true;return;}
  $('student-content').hidden=false;$('greeting').textContent='Welcome, '+String(user.name||'student').split(' ')[0];$('account-name').textContent=String(user.name||'Student').split(' ')[0];$('avatar').textContent=String(user.name||'P').slice(0,1).toUpperCase();
  if(A.safeUrl(user.photoUrl)){const img=document.createElement('img');img.src=A.safeUrl(user.photoUrl);img.alt='';$('avatar').replaceChildren(img);}
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));$('announcement-btn').onclick=()=>setView('announcements');
  $('logout-btn').onclick=()=>{logoutUser();auth?.signOut().catch(()=>{});location.href='../login.html';};
  $('subject-search').oninput=render;
  $('level-select').onchange=()=>{state.level=$('level-select').value;updateSelectors('',1);savePref();saveURL();loadContext();};
  $('branch-select').onchange=()=>{updateSelectors($('branch-select').value,1);savePref();saveURL();loadContext();};
  $('semester-select').onchange=()=>{state.sem=Number($('semester-select').value);savePref();saveURL();loadContext();};
  $('refresh-btn').onclick=async()=>{state.catalog=await A.catalog();updateSelectors();saveURL();await Promise.all([loadBanner(),loadContext()]);};
  $('special-view').addEventListener('click',async e=>{const b=e.target.closest('.dismiss-notice');if(!b)return;const id=b.dataset.id;let list=[];try{list=JSON.parse(localStorage.getItem(prefKey+':dismissed')||'[]');}catch{}list.push(id);localStorage.setItem(prefKey+':dismissed',JSON.stringify(list));state.notices=state.notices.filter(n=>n.id!==id);if(id.startsWith('legacy:'))try{await A.rtdb().ref('notifications/'+id.slice(7)+'/dismissedBy/'+emailToKey(user.email)).set(true);}catch{}render();});
  // Legacy paid entitlements are retained; currently all four course products are free.
  A.legacyRoot('purchases/'+emailToKey(user.email)).then(rows=>{Object.values(rows).forEach(r=>(r.items||[]).forEach(i=>state.purchases.add(i.id)));render();}).catch(()=>{});
  initialize().catch(()=>status('Unable to initialize the dashboard. Please refresh.'));
  setInterval(()=>{if(!getUser())location.reload();},1500);
})();

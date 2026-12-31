import {queueImage} from '../images.js';
import {config} from '../config.js';
import {verifiedEmail} from '../profile-manager.js';
import {doc,loadPeople,loadPhotos,loadDevice,deletePhoto,deleteAccount,loadEmails,setBlocked,unblock,validEmail,refEmail,safeURL} from './data.js';
import {matchDevices} from './device-match.js';
import {deviceRecord} from './record-details.js';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(label,fn,cls='outline')=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const views=['people','photos','match','blocked','admins','profile','photo'];
let backend,user=null,email='',root=false,blockedSet=new Set(),epoch=0,serial=0,route={view:'people'},trail=[],stop=[],people=[],catalog=null,catalogTask=null,selectedKey='',operation=false;
function status(msg='',error=false,id='status'){const e=$(id);e.textContent=msg;e.classList.toggle('error',error);}
function message(e){return e?.code==='permission-denied'?'Access denied.':e?.message||'Operation failed.';}
function show(name){for(const id of ['loading','login','panel'])$(id).hidden=id!==name;$('signout').hidden=!backend?.auth.currentUser;}
function current(s=serial,e=epoch){return s===serial&&e===epoch&&!!user;}
const empty=(p,msg)=>p.replaceChildren(el('p',msg,'status'));
function clear(){
 epoch++;serial++;stop.forEach(f=>f());stop=[];
 user=null;email='';root=false;people=[];blockedSet=new Set();catalog=null;catalogTask=null;trail=[];selectedKey='';operation=false;
 for(const id of ['people','all-photos','blocked','admins','profile-contact','profile-photos','photo-detail','related-photos','picker-list','picker-btn','match-source','matches'])$(id).replaceChildren();
 for(const id of ['search','photo-search','admin-email','block-email'])$(id).value='';
 if($('ask').open)$('ask').close();status();
}
function denied(msg){clear();show('login');status(msg,true,'auth-status');}
async function permission(role){await backend.fs.getDocFromServer(doc(backend,'adminAccess',role));}
async function openAccount(u){
 clear();const e=epoch;show('loading');status('',false,'auth-status');
 if(!u){show('login');return;}
 try{
  if(!u.providerData.some(p=>p.providerId==='google.com'))throw new Error('Google sign-in required.');
  const verified=await verifiedEmail(u);await permission('panel');
  let owner=false;try{await permission('owner');owner=true;}catch(e){if(e.code!=='permission-denied')throw e;}
  if(e!==epoch||backend.auth.currentUser?.uid!==u.uid)return;
  user=u;email=verified;root=owner;$('admins-tab').hidden=!root;show('panel');
  if(!root){
   stop.push(backend.fs.onSnapshot(doc(backend,'adminEmails',email),s=>{if(!s.metadata.fromCache&&!s.exists())denied('Access denied.');},()=>denied('Access denied.')));
   stop.push(backend.fs.onSnapshot(doc(backend,'blockedEmails',email),s=>{if(s.exists())denied('Access denied.');},()=>denied('Access denied.')));
  }
  navigate({view:'people'},'reset');
 }catch(err){if(e===epoch)denied(message(err));}
}
async function google(){
 $('google').disabled=true;status('Connecting…',false,'auth-status');
 try{const p=new backend.au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await backend.au.signInWithPopup(backend.auth,p);}
 catch(e){status(e?.code==='auth/popup-blocked'?'Allow pop-ups and try again.':message(e),true,'auth-status');}
 finally{$('google').disabled=false;}
}
function tabFor(r){return r.view==='profile'?'people':r.view==='photo'?'photos':r.view;}
function navigate(next,mode='push'){
 if(next.view==='admins'&&!root)return;
 if(mode==='reset')trail=[];else if(mode==='push')trail.push(route);
 route=next;serial++;renderRoute();window.scrollTo({top:0,behavior:'instant'});
}
function back(){
 const target=trail.pop()||{view:'people'};navigate(target,'replace');
}
function openProfile(person){navigate({view:'profile',person});}
function openPhoto(item){navigate({view:'photo',item});}
function switchToMatch(item){selectedKey=item.photo.key;navigate({view:'match'});}
async function fetchPeople(force=false){
 if(force||!people.length){const e=epoch,p=await loadPeople(backend,root,email);if(e!==epoch||!user)throw new Error('Session changed.');people=p;}
 return people;
}
function invalidate(){catalog=null;catalogTask=null;}
async function getCatalog(force=false){
 if(force){catalog=null;catalogTask=null;}
 if(catalog)return catalog;if(catalogTask)return catalogTask;
 const localEpoch=epoch;let task;
 task=(async()=>{
  const persons=await fetchPeople(force),items=[],errors=[];let i=0;
  async function worker(){while(i<persons.length&&localEpoch===epoch){const p=persons[i++];try{const data=await loadPhotos(backend,p,root);for(const photo of data.photos){let log=null;try{log=await loadDevice(backend,photo.id);}catch{errors.push(p.email);}items.push({person:p,photo,log});}}catch{errors.push(p.email);}}}
  await Promise.all([worker(),worker(),worker(),worker()]);
  if(localEpoch!==epoch||!user)throw new Error('Session changed.');
  const value={errors:[...new Set(errors)],items:items.sort((a,b)=>a.photo.name.localeCompare(b.photo.name,'en',{sensitivity:'base'})||a.photo.key.localeCompare(b.photo.key))};
  if(catalogTask===task)catalog=value;return value;
 })();
 catalogTask=task;try{return await task;}finally{if(catalogTask===task)catalogTask=null;}
}
function rowField(label,value){
 const field=el('div',undefined,'record-field');field.append(el('span',label),el('strong',value||'—'));return field;
}
function personInfo(p){
 const contact=el('div',undefined,'record-contact');
 contact.append(rowField('Email address',p.email),rowField('Phone number',p.phone));return contact;
}
function photoVisual(url,name,width=400){
 const frame=el('div',undefined,'photo-frame loading');
 if(!safeURL(url)){frame.classList.remove('loading');frame.append(el('span','Unavailable'));return frame;}
 const image=new Image();image.alt=name;image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
 image.onload=()=>frame.classList.remove('loading');image.onerror=()=>{frame.classList.remove('loading');frame.replaceChildren(el('span','Unavailable'));};frame.append(image);queueImage(image,url,width);return frame;
}
function matchesQuery(item,query){
 return [item.photo.name,item.person.name,item.person.email,item.photo.phone,item.person.phone].some(v=>String(v??'').toLowerCase().includes(query));
}
function ask(text,label){
 const d=$('ask');$('ask-text').textContent=text;$('ask-ok').textContent=label;d.returnValue='';d.showModal();
 return new Promise(resolve=>d.addEventListener('close',()=>resolve(d.returnValue==='ok'),{once:true}));
}
const byName=(a,b)=>String(a.photo.name).localeCompare(String(b.photo.name),'en',{sensitivity:'base'});
function thumb(item){return photoVisual(item.photo.edited||item.photo.original,item.photo.name);}
function photoCard(item,{profile=false}={}){
 const {photo,person}=item,card=el('article',undefined,'portrait'),image=btn('',()=>openPhoto(item),'photo-open');
 image.setAttribute('aria-label','View '+photo.name);image.append(thumb(item));
 card.append(image,el('h3',photo.name),el('p',profile?photo.phone||'':person.name||person.email));
 const actions=el('div',undefined,'row-actions');actions.append(btn('Match',()=>switchToMatch(item)));
 actions.append(profile?btn('Delete',()=>removePhoto(item),'danger'):btn('Uploader',()=>openProfile(person)));
 card.append(actions);return card;
}
const canBlock=address=>address!==email;
function blockButton(address,blocked){
 return btn(blocked?'Unblock':'Block',()=>runAction(async()=>{
  if(!await ask((blocked?'Unblock ':'Block ')+address+'?',blocked?'Unblock':'Block'))return;
  if(blocked)await unblock(backend,address);else await setBlocked(backend,address);await renderRoute();
 }),blocked?'outline':'danger');
}
const avatar=p=>el('span',(p.name||p.email).charAt(0).toUpperCase(),'avatar');
function who(p){
 const box=el('div',undefined,'who'),text=el('div');
 text.append(el('strong',p.name||'—'),el('span',p.email,'sub'));box.append(avatar(p),text);return box;
}
function renderPeople(){
 const q=$('search').value.trim().toLowerCase(),list=people.filter(p=>[p.name,p.email,p.phone].some(x=>String(x??'').toLowerCase().includes(q))).sort((a,b)=>String(a.name||a.email).localeCompare(String(b.name||b.email),'en',{sensitivity:'base'})),parent=$('people');
 $('count').textContent=String(list.length);parent.replaceChildren();
 for(const p of list){
  const row=el('div',undefined,'row'),actions=el('div',undefined,'row-actions'),blocked=blockedSet.has(p.email);
  row.append(who(p),el('span',p.phone||'—','phone'),stateBadge(blocked));
  actions.append(btn('Profile',()=>openProfile(p)));
  if(canBlock(p.email))actions.append(blockButton(p.email,blocked));
  row.append(actions);parent.append(row);
 }
 if(!list.length)empty(parent,'No people found.');
}
function renderCatalog(){
 const parent=$('all-photos'),q=$('photo-search').value.trim().toLowerCase(),list=(catalog?.items||[]).filter(x=>matchesQuery(x,q)).sort(byName);
 $('photo-count').textContent=String(list.length);
 parent.replaceChildren(...list.map(item=>photoCard(item)));
 if(!list.length)empty(parent,'No photos found.');
}
const GROUPS=[
 ['Network and location',['IP address','IP type','ISP','Organisation','ASN','Connection','Approx. location','City','Region','Country','Postal code','IP latitude','IP longitude']],
 ['Display and graphics',['Screen','Available screen','Viewport','Pixel ratio','Colour depth','Orientation','Touch points','Graphics vendor','Graphics','Colour scheme']],
 ['Identifiers',['Languages','Time zone','User agent','Canvas ID','Browser ID']]
];
function deviceList(item){
 const box=el('div',undefined,'groups'),rows=deviceRecord(item),grouped=GROUPS.flatMap(g=>g[1]);
 for(const [title,labels] of [['Device',null],...GROUPS]){
  const mine=rows.filter(([label])=>labels?labels.includes(label):!grouped.includes(label));
  if(!mine.length)continue;
  const d=el('details'),dl=el('dl');d.open=title==='Device'||title==='Network and location';
  for(const [label,value] of mine){const pair=el('div');pair.append(el('dt',label),el('dd',value));dl.append(pair);}
  d.append(el('summary',title),dl);box.append(d);
 }
 return box;
}
function setPicker(open){
 $('picker-panel').hidden=!open;$('picker-btn').setAttribute('aria-expanded',String(open));
 if(open){$('picker-search').value='';renderOptions();$('picker-search').focus();}
}
function option(item,fn){
 const b=btn('',fn,'option'),text=el('div');
 text.append(el('strong',item.photo.name),el('span',item.person.email+(item.log?'':' · no device data'),'sub'));
 b.append(thumb(item),text);return b;
}
function renderOptions(){
 const q=$('picker-search').value.trim().toLowerCase(),list=(catalog?.items||[]).filter(x=>matchesQuery(x,q)).sort(byName);
 $('picker-list').replaceChildren(...list.map(x=>option(x,()=>{selectedKey=x.photo.key;setPicker(false);renderMatch();})));
 if(!list.length)empty($('picker-list'),'No photos found.');
}
function matchRow(x){
 const card=el('article',undefined,'match'),ring=el('div',undefined,'ring'),image=btn('',()=>openPhoto(x),'photo-open'),text=el('div',undefined,'match-text'),chips=el('div',undefined,'chips'),actions=el('div',undefined,'row-actions');
 ring.style.setProperty('--p',x.score);ring.append(el('b',x.score+'%'));image.setAttribute('aria-label','View '+x.photo.name);image.append(thumb(x));
 text.append(el('h3',x.photo.name),el('span',x.person.email,'sub'));
 if(x.account)text.append(el('span','Same account','state-pill'));
 chips.append(...x.matched.map(v=>el('span',v,'chip same')));
 const more=el('details');if(x.different.length){const c=el('div',undefined,'chips');c.append(...x.different.map(v=>el('span',v,'chip')));more.append(el('summary',x.different.length+(x.different.length===1?' difference':' differences')),c);}else more.hidden=true;
 actions.append(btn('Details',()=>openPhoto(x)),btn('Uploader',()=>openProfile(x.person)));
 if(canBlock(x.person.email))actions.append(btn('Block',()=>runAction(async()=>{if(await ask('Block '+x.person.email+'?','Block')){await setBlocked(backend,x.person.email);status('Blocked '+x.person.email);}}),'danger'));
 card.append(image,text,ring,chips,more,actions);return card;
}
function renderMatch(){
 const items=catalog?.items||[],item=items.find(x=>x.photo.key===selectedKey),source=$('match-source'),parent=$('matches'),trigger=$('picker-btn');
 setPicker(false);
 if(item){const o=option(item,()=>{});trigger.replaceChildren(...o.childNodes);}else trigger.replaceChildren(el('strong','Select image'));
 source.replaceChildren();parent.replaceChildren();$('match-results').hidden=!item?.log;source.hidden=!item;
 if(!item)return;
 const side=el('div',undefined,'source-side');side.append(thumb(item),btn('Uploader',()=>openProfile(item.person)));
 source.append(side,deviceList(item));
 if(!item.log)return;
 const min=Number($('result-filter').value),found=matchDevices(item,items).filter(x=>x.score>=min);
 $('match-count').textContent=String(found.length);
 parent.replaceChildren(...found.map(matchRow));
 if(!found.length)empty(parent,'No matching devices.');
}
function renderEmails(entries,kind){
 const p=$(kind);p.replaceChildren();
 for(const item of entries){
  const row=el('div',undefined,'row email-row'),actions=el('div',undefined,'row-actions');row.append(el('strong',item.email));
  if(kind==='blocked')row.append(el('span',item.mode==='deleting'?'Deletion pending':'Blocked','sub'));
  const person=people.find(p=>p.email===item.email);
  if(person)actions.append(btn('Profile',()=>openProfile(person)));
  actions.append(btn(kind==='blocked'?'Unblock':'Remove',()=>runAction(async()=>{
   if(!await ask((kind==='blocked'?'Unblock ':'Remove admin access for ')+item.email+'?',kind==='blocked'?'Unblock':'Remove'))return;
   if(kind==='blocked')await unblock(backend,item.email);else await backend.fs.deleteDoc(doc(backend,'adminEmails',item.email));await renderRoute();
  }),'danger'));
  row.append(actions);p.append(row);
 }
 if(!entries.length)empty(p,kind==='blocked'?'No blocked emails.':'No additional admins.');
}
function stateBadge(blocked){const s=el('span',blocked?'Blocked':'Active','state-pill');if(blocked)s.classList.add('blocked');return s;}
function accountPanel(person,blocked,{photo=false}={}){
 const panel=el('div'),head=el('div',undefined,'titlebar');head.append(el('h2',person.name||'Profile'),stateBadge(blocked));panel.append(head,personInfo(person));
 const actions=el('div',undefined,'inline');
 if(photo)actions.append(btn('View profile',()=>openProfile(person)));
 if(!(root&&person.email===email)){
  actions.append(btn(blocked?'Unblock email':'Block email',()=>runAction(async()=>{
   if(!await ask((blocked?'Unblock ':'Block ')+person.email+'?',blocked?'Unblock':'Block'))return;
   if(blocked)await unblock(backend,person.email);else await setBlocked(backend,person.email);await renderRoute();
  }),'danger'));
  actions.append(btn('Delete website account',()=>runAction(async()=>{
   if(!await ask('Delete this website account, its uploaded photo records and attendance? Google Authentication and Cloudinary files are managed separately.','Delete account'))return;
   status('Deleting…');
   try{await deleteAccount(backend,person,root);}catch(e){throw new Error('Deletion stopped. '+message(e)+' Check blocked emails before retrying.');}
   invalidate();people=people.filter(p=>p.email!==person.email);navigate({view:'people'},'reset');status('Website account deleted.');
  }),'danger'));
 }
 if(actions.childElementCount)panel.append(actions);
 return panel;
}
async function runAction(fn){
 if(operation||!user)return;operation=true;const e=epoch;
 // Disable destructive controls during the operation, including on mobile.
 const controls=[...$('panel').querySelectorAll('button:not(:disabled)')];
 controls.forEach(b=>b.disabled=true);
 try{await fn();}catch(err){if(e===epoch)status(message(err),true);}finally{if(e===epoch){operation=false;controls.forEach(b=>{if(b.isConnected)b.disabled=false;});}}
}
async function removePhoto(item){
 await runAction(async()=>{
  if(!await ask('Remove this photo from the website?','Delete photo'))return;status('Deleting…');
  await deletePhoto(backend,item.photo);invalidate();
  if(selectedKey===item.photo.key)selectedKey='';
  if(route.view==='photo')navigate({view:'profile',person:item.person},'replace');else await renderRoute();
 });
}
async function loadProfileData(person){
 const [snap,data,blocked]=await Promise.all([backend.fs.getDocFromServer(person.ref),loadPhotos(backend,person,root),backend.fs.getDocFromServer(doc(backend,'blockedEmails',person.email))]);
 if(!snap.exists())throw new Error('Account no longer exists.');
 const d=snap.data(),p=d['Personal Details']||{};
 const fresh={...person,name:p.name||person.name,phone:p.phoneNumber||person.phone,uid:d.ownerUid||person.uid};
 const photos=await Promise.all(data.photos.map(async photo=>({person:fresh,photo,log:await loadDevice(backend,photo.id).catch(()=>null)})));
 return {person:fresh,photos,blocked:blocked.exists()};
}
function link(label,url){
 if(!safeURL(url))return null;
 const a=el('a',label,'image-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function renderPhotoDetail(item,data){
 const {photo}=item,parent=$('photo-detail'),preview=el('div',undefined,'photo-preview'),meta=el('div',undefined,'photo-meta'),actions=el('div',undefined,'inline');
 preview.append(photoVisual(photo.edited||photo.original,photo.name,1000));
 for(const [label,url] of [['Original image',photo.original],['Edited image',photo.edited]]){const a=link(label,url);if(a)actions.append(a);}
 preview.append(actions);
 const photoPanel=el('div',undefined,'record-panel');photoPanel.append(el('h2',photo.name),rowField('Phone number',photo.phone||data.person.phone));
 const photoActions=el('div',undefined,'inline');photoActions.append(btn('Match device',()=>switchToMatch(item)),btn('Delete photo',()=>removePhoto(item),'danger'));photoPanel.append(photoActions);
 const account=el('div',undefined,'record-panel');account.append(el('p','Uploader','sub'),accountPanel(data.person,data.blocked,{photo:true}));
 const device=el('div',undefined,'record-panel');device.append(el('h2','Device details'),deviceList(item));
 meta.append(photoPanel,account,device);parent.replaceChildren(preview,meta);
 const related=data.photos.filter(x=>x.photo.key!==photo.key);$('related-photos').replaceChildren(...related.map(x=>photoCard(x,{profile:true})));if(!related.length)empty($('related-photos'),'No other uploaded photos.');
}
async function renderRoute(){
 const s=++serial,e=epoch,r=route;for(const name of views)$('view-'+name).hidden=name!==r.view;
 for(const b of document.querySelectorAll('[data-tab]')){if(b.dataset.tab===tabFor(r))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
 status();if(!user)return;
 try{
  if(r.view==='people'){status('Loading…');const [,blocked]=await Promise.all([fetchPeople(true),loadEmails(backend,'blockedEmails')]);if(!current(s,e))return;blockedSet=new Set(blocked.map(x=>x.email));renderPeople();}
  else if(r.view==='photos'){status('Loading photos…');await getCatalog();if(!current(s,e))return;renderCatalog();if(catalog.errors.length){status(catalog.errors.length+' accounts could not be loaded.',true);return;}}
  else if(r.view==='blocked'||r.view==='admins'){status('Loading…');const [entries]=await Promise.all([loadEmails(backend,r.view==='blocked'?'blockedEmails':'adminEmails'),fetchPeople()]);if(!current(s,e))return;renderEmails(entries,r.view);}
  else if(r.view==='profile'||r.view==='photo'){
   status('Loading…');
   if(r.view==='profile'){$('profile-contact').replaceChildren();$('profile-photos').replaceChildren();}
   else{$('photo-detail').replaceChildren();$('related-photos').replaceChildren();}
   const data=await loadProfileData(r.person||r.item.person);if(!current(s,e))return;
   if(r.view==='profile'){
    $('profile-contact').replaceChildren(accountPanel(data.person,data.blocked));
    $('profile-count').textContent=String(data.photos.length);
    $('profile-photos').replaceChildren(...data.photos.map(x=>photoCard(x,{profile:true})));if(!data.photos.length)empty($('profile-photos'),'No uploaded photos.');
   }else{
    const item=data.photos.find(x=>x.photo.key===r.item.photo.key);if(!item)throw new Error('Photo no longer exists.');renderPhotoDetail(item,data);
   }
  }else if(r.view==='match'){status('Loading…');await getCatalog();if(!current(s,e))return;renderMatch();if(catalog.errors.length){status(catalog.errors.length+' accounts could not be loaded.',true);return;}}
  if(current(s,e))status();
 }catch(err){if(current(s,e))status(message(err),true);}
}
$('picker-btn').onclick=()=>setPicker($('picker-panel').hidden);$('picker-search').addEventListener('input',renderOptions);
document.addEventListener('click',e=>{if(!e.target.closest('.picker'))setPicker(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('picker-panel').hidden){setPicker(false);$('picker-btn').focus();}});
$('result-filter').addEventListener('change',renderMatch);
$('profile-back').onclick=back;$('photo-back').onclick=back;
$('search').addEventListener('input',renderPeople);$('photo-search').addEventListener('input',()=>{if(catalog)renderCatalog();});
for(const b of document.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>navigate({view:b.dataset.tab},'reset'));
$('refresh').onclick=()=>{catalog=null;catalogTask=null;renderRoute();};
$('google').onclick=google;$('signout').onclick=async()=>{clear();show('loading');try{await backend.au.signOut(backend.auth);show('login');}catch(e){show('login');status(message(e),true,'auth-status');}};
for(const [form,input,kind] of [['block-form','block-email','blocked'],['admin-form','admin-email','admins']])$(form).addEventListener('submit',async e=>{
 e.preventDefault();const value=refEmail($(input).value);if(!validEmail(value)){status('Invalid email address.',true);return;}
 await runAction(async()=>{if(kind==='admins'){if(!root||value===email)throw new Error('Access denied.');await backend.fs.setDoc(doc(backend,'adminEmails',value),{addedAt:backend.fs.serverTimestamp()});}else await setBlocked(backend,value);$(input).value='';await renderRoute();});
});
async function start(){
 try{
  const base='https://www.gstatic.com/firebasejs/13.5.1/';
  const [a,fs,au]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-firestore.js'),import(base+'firebase-auth.js')]);
  const instance=a.initializeApp(config.firebase),auth=au.getAuth(instance);backend={fs,au,auth,db:fs.getFirestore(instance)};
  await auth.authStateReady();try{await au.setPersistence(auth,au.browserLocalPersistence);}catch{}
  au.onAuthStateChanged(auth,openAccount);
 }catch(e){show('login');$('google').disabled=true;status('Connection unavailable.',true,'auth-status');}
}
start();

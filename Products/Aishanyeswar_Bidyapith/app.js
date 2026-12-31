import {checkBlocked,moderationVisible} from './access.js';
import {config} from './config.js';
import {normalizeName,normalizePhone,compareNames} from './helpers.js';
import {verifiedAccount,listOwned,readOwned,updateOwned,deleteOwned} from './profile-manager.js';
import {queueImage,sized} from './images.js';
import {collectDevice,saveDevice} from './device.js';
import {photoNameKey,originalExtension,reservePhotoNumber,randomPhotoId,uploadNamedPhoto} from './photo-upload.js';
const $=id=>document.getElementById(id),page=document.body.dataset.page;
let backend=null,bootPromise=null,googleBusy=false,authInitialized=false,pendingUpload=null,uploadBusy=false,owner=null;
const marker='school-memories-google-page';
const FEAST='BatchFeast27';
const firebaseReady=!!config.firebase.apiKey&&!config.firebase.apiKey.startsWith('REPLACE_')&&!!config.firebase.appId&&!config.firebase.appId.startsWith('REPLACE_');
const hasGoogle=user=>!!user?.providerData?.some(p=>p.providerId==='google.com');
const isAuthPage=['upload','rsvp','profile','edit'].includes(page);
let editEntry=null, selectedDelete=null, recropOnly=false, recropBusy=false, signingOut=false;
const safeUrl=url=>typeof url==='string'&&url.length<=1500&&url.startsWith('https://res.cloudinary.com/'+config.cloudinary.cloudName+'/image/upload/');
const setStatus=(id,text,success=false)=>{const el=$(id);if(el){el.textContent=text;el.classList.toggle('success',success);}};
let toastTimer;
function toast(message){const el=$('toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200);}
const menu=$('menu'),toggle=$('menu-toggle');
function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');}
toggle.addEventListener('click',()=>setMenu(menu.hidden));
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus();}});
document.querySelectorAll('[data-event-date]').forEach(x=>x.textContent=config.eventDateLabel);
const privacyNotice=$('privacy-notice');
if(privacyNotice){
 $('privacy-open').addEventListener('click',e=>{e.preventDefault();privacyNotice.showModal();});
 if(config.organizerContact){$('organizer-contact').hidden=false;$('organizer-contact').textContent='Organizer: '+config.organizerContact;}
}
const box=$('lightbox');
if(box){$('close-lightbox').addEventListener('click',()=>box.close());box.addEventListener('click',e=>{if(e.target===box)box.close();});}
let photoRequest=0;
function showPhoto(name,url){
 if(!box)return;
 const img=$('lightbox-img'),ticket=++photoRequest;
 let wait=box.querySelector('.lightbox-wait');
 if(!wait){wait=document.createElement('div');wait.className='lightbox-wait';img.before(wait);}
 wait.replaceChildren(document.createElement('i'));wait.setAttribute('aria-label','Loading photo');wait.hidden=false;
 // Remove the previous photo so that it is never shown under a new name.
 img.hidden=true;img.removeAttribute('src');img.alt=name;$('lightbox-name').textContent=name;box.showModal();
 const loader=new Image();loader.referrerPolicy='no-referrer';
 loader.onload=()=>{if(ticket!==photoRequest)return;img.src=loader.src;img.hidden=false;wait.hidden=true;};
 loader.onerror=()=>{if(ticket!==photoRequest)return;if(loader.src!==url)loader.src=url;else wait.textContent='Photo unavailable';};
 loader.src=sized(url,1400);
}
// Preserve portrait geometry while the image is downloading, including cached images.
function portraitImage(frame,name,url){
 const wrap=document.createElement('span');wrap.className='portrait-image-wrap portrait-loading';
 const img=document.createElement('img');img.alt=name;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
 const ready=()=>{wrap.classList.remove('portrait-loading');wrap.classList.add('portrait-ready');};
 const failed=()=>{wrap.classList.remove('portrait-loading');wrap.classList.add('portrait-failed');img.hidden=true;const message=document.createElement('span');message.className='portrait-fallback';message.textContent='Photo unavailable';wrap.append(message);};
 img.addEventListener('load',ready,{once:true});img.addEventListener('error',failed,{once:true});wrap.append(img);frame.append(wrap);queueImage(img,url);
}
function skeletonCard(profile=false){
 const f=document.createElement('figure');f.className=(profile?'profile-card':'person')+' skeleton-person';f.setAttribute('aria-hidden','true');
 const frame=document.createElement('span');frame.className='photo-button';const fill=document.createElement('span');fill.className='portrait-skeleton';frame.append(fill);
 const name=document.createElement('span');name.className='skeleton-name';f.append(frame,name);
 if(profile){const buttons=document.createElement('span');buttons.className='skeleton-actions';buttons.append(document.createElement('span'),document.createElement('span'));f.append(buttons);}
 return f;
}
function card(name,url){const f=document.createElement('figure');f.className='person';const b=document.createElement('button');b.type='button';b.className='photo-button';b.setAttribute('aria-label','View '+name);portraitImage(b,name,url);b.addEventListener('click',()=>showPhoto(name,url));const cap=document.createElement('figcaption');cap.textContent=name;f.append(b,cap);return f;}
const portraitCards=new Map();
function renderPeople(items){
 const grid=$('members-grid'),notice=$('member-status');if(!grid)return;
 const tile=grid.querySelector('.add-person');const list=items.filter(x=>typeof x.name==='string'&&safeUrl(x.photoUrl)).sort((a,b)=>compareNames(a.name,b.name));
 const frag=document.createDocumentFragment(),next=new Map();
 list.forEach(x=>{const key=JSON.stringify([x.name,x.photoUrl]);const node=portraitCards.get(key)||card(x.name,x.photoUrl);next.set(key,node);frag.append(node);});
 portraitCards.clear();for(const [key,node] of next)portraitCards.set(key,node);
 if(tile)frag.append(tile);grid.replaceChildren(frag);grid.setAttribute('aria-busy','false');notice.hidden=true;notice.className='empty';
}
function failMembers(message){const grid=$('members-grid'),notice=$('member-status');if(!grid)return;grid.querySelectorAll('.skeleton-person').forEach(x=>x.remove());grid.setAttribute('aria-busy','false');notice.hidden=false;notice.className='empty';notice.textContent=message;}
function renderGallery(items){const grid=$('gallery-grid'),notice=$('gallery-status');if(!grid)return;const list=items.filter(x=>safeUrl(x.photoUrl));const frag=document.createDocumentFragment();list.forEach(x=>frag.append(card(typeof x.title==='string'?x.title:'Memory',x.photoUrl)));grid.replaceChildren(frag);notice.hidden=list.length>0;if(!list.length&&!notice.querySelector('p')){const icon=document.createElement('span');icon.className='photo-icon';icon.setAttribute('aria-hidden','true');const text=document.createElement('p');text.textContent='Coming soon';notice.replaceChildren(icon,text);}}
function googleError(e){return ({'auth/popup-closed-by-user':'Sign-in cancelled.','auth/popup-blocked':'Pop-up blocked. Try full-page sign-in.','auth/unauthorized-domain':'This domain is not authorized in Firebase.','auth/operation-not-allowed':'Google sign-in is not enabled in Firebase.','auth/network-request-failed':'Connection failed. Try again.','auth/account-exists-with-different-credential':'This email uses another sign-in provider.'}[e?.code]||'Google sign-in failed. Please try again.');}
function provider(){const p=new backend.au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p;}
async function recoverCredential(e){if(e?.code!=='auth/credential-already-in-use')throw e;const credential=backend.au.GoogleAuthProvider.credentialFromError(e);if(!credential)throw e;return backend.au.signInWithCredential(backend.auth,credential);}
function hideAuthContent(){for(const id of ['upload-form','upload-area','rsvp-form','profile-area'])if($(id))$(id).hidden=true;if(page==='upload')$('upload-auth').hidden=false;}
function setGoogleBusy(b){googleBusy=b;const disabled=b||!authInitialized||!$('privacy-agree').checked;$('google-continue').disabled=disabled;$('google-redirect').disabled=disabled;$('privacy-agree').disabled=b;}
function showSignIn(message=''){
 owner=null;hideAuthContent();$('auth-loading').hidden=true;$('auth-error').hidden=true;$('google-step').hidden=false;
 setStatus('google-status',message);setGoogleBusy(false);
}
function showAuthLoading(){hideAuthContent();$('google-step').hidden=true;$('auth-error').hidden=true;$('auth-loading').hidden=false;}
function showAuthError(message){hideAuthContent();$('google-step').hidden=true;$('auth-loading').hidden=true;$('auth-error').hidden=false;$('auth-error-text').textContent=message;}
async function resumeUser(user){showAuthLoading();try{await openForm(user);}catch(e){if(e.message==='This account is blocked.'){signingOut=true;try{await backend.au.signOut(backend.auth);}finally{signingOut=false;}showSignIn(e.message);}else showAuthError(e.message||'Could not open this page.');}}

function addProfileTile(){const tile=document.createElement('figure');tile.className='person add-person';const link=document.createElement('a');link.href='upload.html';link.className='add-photo-link';link.setAttribute('aria-label','Add your photo');const frame=document.createElement('span');frame.className='photo-button';const shape=document.createElement('span');shape.className='add-photo-shape';const icon=document.createElement('span');icon.className='add-icon';icon.setAttribute('aria-hidden','true');const label=document.createElement('span');label.className='add-caption';label.textContent='Add your photo';shape.append(icon);frame.append(shape);link.append(frame,label);tile.append(link);return tile;}
async function loadProfile(user){
 const grid=$('profile-grid');grid.setAttribute('aria-busy','true');grid.replaceChildren(skeletonCard(true),skeletonCard(true));setStatus('profile-status','');
 let result;try{result=await listOwned(backend,user);}catch(e){grid.replaceChildren();grid.setAttribute('aria-busy','false');throw e;}
 if(backend.auth.currentUser?.uid!==user.uid)return;
 const {entries,partial}=result;const frag=document.createDocumentFragment();
 for(const entry of entries){
  const p=entry.data.personalDetails;if(!safeUrl(p.editedPhotoUrl))continue;
  const f=document.createElement('figure');f.className='profile-card';const frame=document.createElement('span');frame.className='photo-button';portraitImage(frame,p.name||'Portrait',p.editedPhotoUrl);const caption=document.createElement('figcaption');caption.textContent=p.name||'';const actions=document.createElement('div');actions.className='profile-actions';const edit=document.createElement('a');edit.href='edit.html?'+new URLSearchParams({source:entry.source,id:entry.id});edit.textContent='Edit';const del=document.createElement('button');del.type='button';del.textContent='Delete';del.addEventListener('click',()=>{selectedDelete=entry;$('delete-dialog').showModal();});actions.append(edit,del);f.append(frame,caption,actions);frag.append(f);
 }
 frag.append(addProfileTile());grid.replaceChildren(frag);grid.setAttribute('aria-busy','false');setStatus('profile-status',partial?'Some photos could not be loaded.':'');
}
async function openForm(user){
 if(!hasGoogle(user))throw new Error('Google sign-in required.');
 await user.getIdToken();await checkBlocked(backend,user);if(backend.auth.currentUser?.uid!==user.uid)throw new Error('Your session has ended.');owner=user.uid;
 if(window.stopBlockWatch)window.stopBlockWatch();
 const email=await checkBlocked(backend,user);
 window.stopBlockWatch=backend.fs.onSnapshot(backend.fs.doc(backend.db,'blockedEmails',email),async snap=>{
  if(snap.exists()&&backend.auth.currentUser?.uid===user.uid){window.stopBlockWatch?.();signingOut=true;hideAuthContent();try{await backend.au.signOut(backend.auth);}finally{signingOut=false;showSignIn('This account is blocked.');}}
 },()=>{});
 $('google-step').hidden=true;$('auth-error').hidden=true;
 if(page==='upload'){
   $('auth-loading').hidden=true;$('upload-auth').hidden=true;$('upload-area').hidden=false;$('upload-form').hidden=false;
 }else if(page==='edit'){
   const q=new URLSearchParams(location.search);editEntry=await readOwned(backend,user,q.get('source'),q.get('id'));
   const p=editEntry.data.personalDetails;$('name').value=p.name;$('phone').value=p.phoneNumber;
   if(safeUrl(p.editedPhotoUrl))$('current-image').src=p.editedPhotoUrl;else $('current-photo').hidden=true;
   $('auth-loading').hidden=true;$('upload-form').hidden=false;
 }else if(page==='profile'){
   $('auth-loading').hidden=true;$('profile-area').hidden=false;$('profile-name').textContent=user.displayName||'';await loadProfile(user);
 }else if(page==='rsvp'){
   $('auth-loading').hidden=true;$('rsvp-form').hidden=false;if(user.displayName)$('rsvp-name').value=normalizeName(user.displayName).slice(0,100);
   try{let prior=await backend.fs.getDoc(backend.fs.doc(backend.db,FEAST,'attendance','records',user.uid));if(!prior.exists())prior=await backend.fs.getDoc(backend.fs.doc(backend.db,'attendance',user.uid));if(prior.exists()){const data=prior.data();if(data.name)$('rsvp-name').value=data.name;if(['yes','maybe','no'].includes(data.response))$('rsvp-answer').value=data.response;}}catch{}
 }
}
async function finish(result){if(!result?.user)throw new Error('Sign-in incomplete.');await resumeUser(result.user);}
if(isAuthPage){
 $('privacy-agree').addEventListener('change',()=>setGoogleBusy(googleBusy));
 $('auth-retry').addEventListener('click',()=>location.reload());
 $('google-continue').addEventListener('click',async ()=>{
  if(!authInitialized||!backend||googleBusy||!$('privacy-agree').checked)return;setGoogleBusy(true);setStatus('google-status','Connecting…');
  try{
   const p=provider(),{auth,au}=backend;let result;
   try{result=auth.currentUser?.isAnonymous?await au.linkWithPopup(auth.currentUser,p):await au.signInWithPopup(auth,p);}catch(e){result=await recoverCredential(e);}
   await finish(result);
  }catch(e){if(hasGoogle(backend.auth.currentUser)){await resumeUser(backend.auth.currentUser);}else{showSignIn(googleError(e));if(['auth/popup-blocked','auth/popup-closed-by-user','auth/operation-not-supported-in-this-environment'].includes(e?.code))$('google-redirect').hidden=false;}}
  finally{setGoogleBusy(false);}
 });
 $('google-redirect').addEventListener('click',async()=>{
  if(!authInitialized||googleBusy||!$('privacy-agree').checked)return;setGoogleBusy(true);setStatus('google-status','Connecting…');
  try{sessionStorage.setItem(marker,page);const p=provider(),{auth,au}=backend;if(auth.currentUser?.isAnonymous)await au.linkWithRedirect(auth.currentUser,p);else await au.signInWithRedirect(auth,p);}
  catch(e){try{sessionStorage.removeItem(marker);}catch{}setStatus('google-status',googleError(e));setGoogleBusy(false);}
 });
}
// Read new collections and legacy public collections together without duplicate photos.
function watchCombined(section,render,statusId,label){
 const {db,fs}=backend;
 const cache={old:null,current:null},errors={old:false,current:false};
 function update(){
  if((cache.old===null&&!errors.old)||(cache.current===null&&!errors.current))return;
  const byId=new Map();
  for(const docs of [cache.old||[],cache.current||[]])for(const doc of docs)byId.set(doc.id,doc.data());
  const seen=new Set(),items=[];
  for(const data of byId.values()){if(typeof data.photoUrl==='string'&&seen.has(data.photoUrl))continue;seen.add(data.photoUrl);items.push(data);}
  render(items);
  if(errors.old||errors.current){const el=$(statusId);el.hidden=false;el.textContent='Some '+label+' could not be loaded.';}
 }
 const watch=(key,ref)=>fs.onSnapshot(ref,snapshot=>{cache[key]=snapshot.docs;errors[key]=false;update();},()=>{errors[key]=true;update();});
 watch('old',fs.collection(db,section));
 watch('current',fs.collection(db,FEAST,section,'records'));
}
async function boot(){
 if(!isAuthPage&&!$('members-grid')&&!$('gallery-grid'))return null;
 if(!firebaseReady){failMembers('Firebase configuration required.');if(isAuthPage)showAuthError('Firebase configuration required.');return null;}
 try{
  const base='https://www.gstatic.com/firebasejs/13.5.1/';
  const [app,fs,au]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-firestore.js'),import(base+'firebase-auth.js')]);
  const instance=app.initializeApp(config.firebase),db=fs.getFirestore(instance),auth=au.getAuth(instance);backend={db,auth,fs,au};
  if($('members-grid'))watchCombined('batchMembers',renderPeople,'member-status','portraits');
  if($('gallery-grid'))watchCombined('eventGallery',renderGallery,'gallery-status','memories');
  if(isAuthPage){
   // Restore a real Firebase session before deciding whether the sign-in card is needed.
   await auth.authStateReady();
   try{await au.setPersistence(auth,au.browserLocalPersistence);}catch{
    // Prefer persistent IndexedDB if localStorage is unavailable.
    try{await au.setPersistence(auth,au.indexedDBLocalPersistence);}catch{}
   }
   authInitialized=true;
   let target=null;try{target=sessionStorage.getItem(marker);if(target===page)sessionStorage.removeItem(marker);}catch{}
   if(target===page){
    try{let result;try{result=await au.getRedirectResult(auth);}catch(e){result=await recoverCredential(e);}
     if(result)await finish(result);else if(hasGoogle(auth.currentUser))await resumeUser(auth.currentUser);else showSignIn('Sign-in incomplete. Try again.');
    }catch(e){if(hasGoogle(auth.currentUser))await resumeUser(auth.currentUser);else showSignIn(googleError(e));}
   }else if(hasGoogle(auth.currentUser)){await resumeUser(auth.currentUser);}
   else showSignIn();
   // The Firebase local session is synchronized across tabs. A different identity
   // must never inherit the old profile form or its private data.
   let observedUid=auth.currentUser?.uid||null;
   au.onAuthStateChanged(auth,user=>{
    const uid=user?.uid||null;if(uid===observedUid)return;observedUid=uid;
    if(googleBusy||signingOut||(uid!==null&&uid===owner)||(!uid&&owner===null&&!$('google-step').hidden))return;
    hideAuthContent();location.reload();
   });
   if(owner!==null&&auth.currentUser?.uid!==owner){hideAuthContent();location.reload();}

  }
  return backend;
 }catch(e){failMembers('Connection unavailable.');if($('gallery-status'))$('gallery-status').textContent='Connection unavailable.';if($('media-status'))$('media-status').textContent='Connection unavailable.';if(isAuthPage)showAuthError('Could not connect to Firebase.');return null;}
}
bootPromise=boot();
async function activeUser(){const b=await bootPromise;if(!b||!hasGoogle(b.auth.currentUser)||owner!==b.auth.currentUser.uid)throw new Error('Sign in with Google again.');await checkBlocked(b,b.auth.currentUser);return b.auth.currentUser;}
async function saveProfile(user,name,phone,original,edited){
 const {db,fs}=backend;
 const account=await verifiedAccount(user),email=account.emailAddress;
 // A shared contact map on the email document; photos have their own IDs.
 const personRef=fs.doc(db,'people',email);
 const privateRef=fs.doc(fs.collection(db,'people',email,'Uploaded Photos'));
 const publicRef=fs.doc(db,FEAST,'batchMembers','records',privateRef.id);
 const batch=fs.writeBatch(db);
 batch.set(personRef,{ownerUid:user.uid,moderationVisible:await moderationVisible(backend),'Personal Details':{...account,phoneNumber:phone}},{merge:true});
 batch.set(fs.doc(db,FEAST,'batchMembers'),{recordType:'batchMembers'},{merge:true});
 batch.set(privateRef,{
  ownerUid:user.uid,contactScope:'account',
  'Photo URL':{completePhotoUrl:original,editedPhotoUrl:edited,name},
  'Device Details':{submittedAt:fs.serverTimestamp()}
 });
 batch.set(publicRef,{name,photoUrl:edited});
 await batch.commit();return privateRef.id;
}
if(page==='upload'||page==='edit'){
 const editor=await import('./editor.js');
 editor.initEditor(message=>{setStatus('upload-status',message);if(page==='edit')$('current-photo').hidden=editor.ready();});
 if(page==='edit'){
  $('photo').addEventListener('change',()=>{recropOnly=false;});
  $('recrop').addEventListener('click',async()=>{
   if(!editEntry||recropBusy)return;const url=editEntry.data.personalDetails.completePhotoUrl;
   if(!safeUrl(url)){setStatus('upload-status','Original photo unavailable.');return;}
   recropBusy=true;$('recrop').disabled=true;$('publish').disabled=true;
   recropOnly=await editor.loadRemote(url,message=>{setStatus('upload-status',message);$('current-photo').hidden=editor.ready();});
   recropBusy=false;$('recrop').disabled=false;$('publish').disabled=false;
  });
 }
 function busy(on){uploadBusy=on;$('upload-form').querySelectorAll('input,button').forEach(x=>x.disabled=on);$('crop').style.pointerEvents=on?'none':'';if(!on)$('progress').hidden=true;}
 function progress(value,text){$('progress').hidden=false;$('progress').value=value;setStatus('upload-status',text);}
 $('upload-form').addEventListener('submit',async e=>{
  e.preventDefault();if(uploadBusy||recropBusy)return;
  const name=String($('name').value).trim(),phone=normalizePhone($('phone').value);if(name.length<2||name.length>100){setStatus('upload-status','Enter a complete name.');return;}if(!phone){setStatus('upload-status','Enter a valid phone number.');return;}if((page==='upload'||$('photo').files.length)&&!editor.ready()){setStatus('upload-status','Choose and crop an image.');return;}
  busy(true);
  const details=editor.ready()?collectDevice():null;
  try{
   progress(8,'Connecting…');const user=await activeUser();
   let original,edited;
   if(editor.ready()){
    const photos=await editor.getPhotos();
    const key=photoNameKey(name),reuseOriginal=page==='edit'&&recropOnly&&!!editEntry;
    if(!pendingUpload||pendingUpload.version!==photos.version||pendingUpload.key!==key||pendingUpload.reuseOriginal!==reuseOriginal){
      // Reserve one shared serial for this pair. Failed requests keep their reserved
      // number and random IDs for a safe retry; a different crop is a new revision.
      const names=await reservePhotoNumber(backend,name);
      pendingUpload={version:photos.version,key,reuseOriginal,names,original:null,edited:null,
        originalId:randomPhotoId(),editedId:randomPhotoId(),originalBlob:photos.original,editedBlob:photos.edited};
    }
    if(!pendingUpload.original){
      if(reuseOriginal)pendingUpload.original=editEntry.data.personalDetails.completePhotoUrl;
      else{
        progress(25,'Uploading original photo…');
        pendingUpload.original=await uploadNamedPhoto(config.cloudinary,pendingUpload.originalBlob,pendingUpload.names.originalStem+'.'+originalExtension(pendingUpload.originalBlob),pendingUpload.originalId);
      }
    }
    if(!pendingUpload.edited){
      progress(60,'Uploading compressed photo…');
      pendingUpload.edited=await uploadNamedPhoto(config.cloudinary,pendingUpload.editedBlob,pendingUpload.names.editedStem+'.jpg',pendingUpload.editedId);
    }
    original=pendingUpload.original;edited=pendingUpload.edited;
   }else if(page==='edit'&&editEntry){original=editEntry.data.personalDetails.completePhotoUrl;edited=editEntry.data.personalDetails.editedPhotoUrl;}
   else throw new Error('Choose a photo.');
   progress(86,'Saving…');
   let photoId;
   if(page==='edit'){if(!editEntry)throw new Error('Photo not found.');await updateOwned(backend,user,editEntry,{name,phoneNumber:phone,completePhotoUrl:original,editedPhotoUrl:edited});photoId=editEntry.id;}
   else photoId=await saveProfile(user,name,phone,original,edited);
   // Only a new image records new device details; a name or phone edit keeps the upload record.
   if(editor.ready())await saveDevice(backend,user,photoId,details);
   pendingUpload=null;window.location.href='profile.html';return;
  }catch(e){setStatus('upload-status',e.message||'Could not publish the photo. Try again.');}finally{busy(false);}
 });
}
if(page==='rsvp'){
 $('rsvp-form').addEventListener('submit',async e=>{
  e.preventDefault();const name=normalizeName($('rsvp-name').value);if(name.length<2){setStatus('rsvp-status','Enter your full name.');return;}
  $('rsvp-submit').disabled=true;setStatus('rsvp-status','Saving…');
  try{const user=await activeUser(),{db,fs}=backend;const batch=fs.writeBatch(db);batch.set(fs.doc(db,FEAST,'attendance'),{recordType:'attendance'},{merge:true});batch.set(fs.doc(db,FEAST,'attendance','records',user.uid),{name,response:$('rsvp-answer').value,updatedAt:fs.serverTimestamp()});await batch.commit();setStatus('rsvp-status','RSVP saved.',true);}
  catch(e){setStatus('rsvp-status',e.message||'Could not save RSVP.');}finally{$('rsvp-submit').disabled=false;}
 });
}

if(page==='profile'){
 const dialog=$('delete-dialog');$('cancel-delete').addEventListener('click',()=>{selectedDelete=null;dialog.close();});
 dialog.addEventListener('close',()=>{selectedDelete=null;});
 $('confirm-delete').addEventListener('click',async()=>{
  if(!selectedDelete)return;const chosen=selectedDelete;const button=$('confirm-delete');button.disabled=true;$('cancel-delete').disabled=true;
  try{const user=await activeUser();await deleteOwned(backend,user,chosen);dialog.close();await loadProfile(user);toast('Photo removed from website.');}
  catch(e){dialog.close();setStatus('profile-status',e.message||'Could not delete photo.');}finally{button.disabled=false;$('cancel-delete').disabled=false;}
 });
 $('signout').addEventListener('click',async()=>{signingOut=true;try{await backend.au.signOut(backend.auth);$('profile-grid').replaceChildren();$('profile-name').textContent='';showSignIn();}catch(e){setStatus('profile-status','Sign-out failed.');}finally{signingOut=false;}});
}

import {moderationVisible} from './access.js';
import {compareNames} from './helpers.js';
const FEAST='BatchFeast27';
export async function verifiedEmail(user){
 const {claims}=await user.getIdTokenResult();
 const email=typeof claims.email==='string'?claims.email.toLowerCase():'';
 if(claims.email_verified!==true||!email.includes('@')||email.includes('/')||email.length>254)throw new Error('A verified Google email is required.');
 return email;
}
// The signed-in account and the person in a portrait are separate identities.
export async function verifiedAccount(user){
 const emailAddress=await verifiedEmail(user);
 const name=String(user.displayName||user.providerData?.find(x=>x.providerId==='google.com')?.displayName||'').trim().slice(0,100);
 if(!name)throw new Error('Your Google account needs a name.');
 return {name,emailAddress};
}
function entryRefs(backend,email,source,id){
 const {db,fs}=backend;
 if(typeof id!=='string'||!id||id.length>150||id.includes('/')||id==='.'||id==='..')throw new Error('Invalid photo record.');
 if(source==='nested')return {
  privateRef:fs.doc(db,'people',email,'Uploaded Photos',id),
  personRef:fs.doc(db,'people',email),
  personalRef:fs.doc(db,'people',email,'Personal Details',id),
  urlRef:fs.doc(db,'people',email,'Uploaded Photos',id,'Details','Photo URL'),
  deviceRef:fs.doc(db,'people',email,'Uploaded Photos',id,'Details','Device Details'),
  publicRef:fs.doc(db,FEAST,'batchMembers','records',id)
 };
 if(source==='split')return {privateRef:fs.doc(db,'people',email,'Personal Details',id),deviceRef:fs.doc(db,'people',email,'Device Details',id),publicRef:fs.doc(db,FEAST,'batchMembers','records',id)};
 if(source==='current')return {privateRef:fs.doc(db,'people',email,'uploads',id),publicRef:fs.doc(db,FEAST,'batchMembers','records',id)};
 if(source==='legacyEmail')return {privateRef:fs.doc(db,'users','people',email,id),publicRef:fs.doc(db,'batchMembers',id)};
 if(source==='legacyRoot'&&id!=='people')return {privateRef:fs.doc(db,'users',id),publicRef:fs.doc(db,'batchMembers',id)};
 throw new Error('Invalid photo record.');
}
function ownedData(source,data,uid){
 if(data?.ownerUid!==uid)return null;
 if(source==='split'){
  const {name,phoneNumber,completePhotoUrl,editedPhotoUrl}=data;
  if(![name,phoneNumber,completePhotoUrl,editedPhotoUrl].every(v=>typeof v==='string'))return null;
  return {ownerUid:uid,personalDetails:{name,phoneNumber,completePhotoUrl,editedPhotoUrl}};
 }
 return data.personalDetails ? data : null;
}
export async function readOwned(backend,user,source,id){
 const email=await verifiedEmail(user),refs=entryRefs(backend,email,source,id),snap=await backend.fs.getDoc(refs.privateRef);
 let data=null,accountContact=false,flatPhoto=false;
 if(snap.exists()&&source==='nested'&&snap.data().ownerUid===user.uid){
  accountContact=snap.data().contactScope==='account';
  flatPhoto=accountContact&&Object.hasOwn(snap.data(),'Photo URL');
  const [personal,url,pub]=await Promise.all([
   backend.fs.getDoc(accountContact?refs.personRef:refs.personalRef),
   flatPhoto?Promise.resolve(null):backend.fs.getDoc(refs.urlRef),
   accountContact?backend.fs.getDoc(refs.publicRef):Promise.resolve(null)
  ]);
  if(personal.exists()&&(flatPhoto||url?.exists())&&(!accountContact||(personal.data().ownerUid===user.uid&&pub?.exists()))){
   const contact=accountContact?personal.data()['Personal Details']:personal.data();
   const photo=flatPhoto?snap.data()['Photo URL']:url.data();
   const name=accountContact?(typeof photo.name==='string'?photo.name:pub.data().name):contact?.name;
   const phoneNumber=contact?.phoneNumber;
   const {completePhotoUrl,editedPhotoUrl}=photo;
   if([name,phoneNumber,completePhotoUrl,editedPhotoUrl].every(v=>typeof v==='string'))
    data={ownerUid:user.uid,personalDetails:{name,phoneNumber,completePhotoUrl,editedPhotoUrl}};
  }
 }else if(snap.exists())data=ownedData(source,snap.data(),user.uid);
 if(!data)throw new Error('Photo not found in your account.');
 return {id,source,data,accountContact,flatPhoto,...refs};
}
export async function listOwned(backend,user){
 const email=await verifiedEmail(user),{db,fs}=backend;
 const collections=[
  ['nested',fs.collection(db,'people',email,'Uploaded Photos')],
  ['split',fs.collection(db,'people',email,'Personal Details')],
  ['current',fs.collection(db,'people',email,'uploads')],
  ['legacyEmail',fs.collection(db,'users','people',email)],
  ['legacyRoot',fs.collection(db,'users')]
 ];
 const results=await Promise.allSettled(collections.map(async([source,ref])=>{
  const snap=await fs.getDocs(fs.query(ref,fs.where('ownerUid','==',user.uid)));
  if(source==='nested'){
   const resolved=await Promise.allSettled(snap.docs.map(x=>readOwned(backend,user,source,x.id)));
   return {entries:resolved.filter(x=>x.status==='fulfilled').map(x=>x.value),partial:resolved.some(x=>x.status==='rejected')};
  }
  return {entries:snap.docs.filter(x=>x.id!=='people').map(x=>({source,id:x.id,data:ownedData(source,x.data(),user.uid)})).filter(x=>x.data),partial:false};
 }));
 const entries=results.flatMap(r=>r.status==='fulfilled'?r.value.entries:[]);
 entries.sort((a,b)=>compareNames(a.data.personalDetails.name,b.data.personalDetails.name));
 return {entries,partial:results.some(r=>r.status==='rejected'||r.value.partial)};
}
export async function updateOwned(backend,user,entry,personalDetails){
 const verified=await readOwned(backend,user,entry.source,entry.id);
 const batch=backend.fs.writeBatch(backend.db);
 if(verified.source==='nested'){
  const {name,phoneNumber,completePhotoUrl,editedPhotoUrl}=personalDetails;
  if(verified.accountContact){const account=await verifiedAccount(user);batch.update(verified.personRef,{moderationVisible:await moderationVisible(backend),'Personal Details':{...account,phoneNumber}});}
  else batch.update(verified.personalRef,{name,phoneNumber});
  if(verified.flatPhoto)batch.update(verified.privateRef,{'Photo URL':{completePhotoUrl,editedPhotoUrl,name}});
  else batch.update(verified.urlRef,verified.accountContact?{completePhotoUrl,editedPhotoUrl,name}:{completePhotoUrl,editedPhotoUrl});
 }else batch.update(verified.privateRef,verified.source==='split'?personalDetails:{personalDetails});
 batch.set(verified.publicRef,{name:personalDetails.name,photoUrl:personalDetails.editedPhotoUrl});
 await batch.commit();
}
export async function deleteOwned(backend,user,entry){
 const verified=await readOwned(backend,user,entry.source,entry.id);
 const batch=backend.fs.writeBatch(backend.db);
 if(verified.personalRef&&!verified.accountContact)batch.delete(verified.personalRef);
 if(verified.urlRef&&!verified.flatPhoto)batch.delete(verified.urlRef);
 if(verified.deviceRef&&!verified.flatPhoto)batch.delete(verified.deviceRef);
 batch.delete(verified.privateRef);batch.delete(verified.publicRef);await batch.commit();
 await backend.fs.deleteDoc(backend.fs.doc(backend.db,'deviceLogs',entry.id)).catch(()=>{});
}

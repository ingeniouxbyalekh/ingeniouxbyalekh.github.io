import {mapDeviceDetails} from './record-details.js';
import {config} from '../config.js';
export const safeURL=u=>typeof u==='string'&&u.length<1501&&u.startsWith('https://res.cloudinary.com/'+config.cloudinary.cloudName+'/image/upload/');
const F='BatchFeast27';
export const doc=(b,...path)=>b.fs.doc(b.db,...path);
const list=async(b,...path)=>(await b.fs.getDocsFromServer(b.fs.collection(b.db,...path))).docs;
const get=async(b,...path)=>b.fs.getDocFromServer(doc(b,...path));
export const refEmail=s=>s.trim().toLowerCase();
export const validEmail=s=>/^[^/@\s]+@[^/@\s]+\.[^/@\s]+$/.test(s)&&s.length<=254;
export async function loadPeople(b,root,ownEmail){
 const ref=b.fs.collection(b.db,'people');
 const result=await b.fs.getDocsFromServer(root?ref:b.fs.query(ref,b.fs.where('moderationVisible','==',true)));
 if(root)for(const d of result.docs){
  const flag=d.id!==ownEmail;
  if(d.data().moderationVisible!==flag)await b.fs.updateDoc(d.ref,{moderationVisible:flag});
 }
 return result.docs.map(d=>{
  const x=d.data(),p=x['Personal Details']||{};
  return {email:d.id,uid:x.ownerUid,name:p.name||'',phone:p.phoneNumber||'',ref:d.ref};
 }).sort((a,b)=>(a.name||a.email).localeCompare(b.name||b.email,undefined,{sensitivity:'base'}));
}
const details=d=>d?.data()||{};
const actual=d=>d?.exists()?d.ref:null;
export async function loadPhotos(b,person,root){
 const email=person.email;
 const [anchors,splits,devices,old,legacy]=await Promise.all([
  list(b,'people',email,'Uploaded Photos'),list(b,'people',email,'Personal Details'),
  list(b,'people',email,'Device Details'),list(b,'people',email,'uploads'),
  list(b,'users','people',email)
 ]);
 const byId=new Map(splits.map(d=>[d.id,d])),byDevice=new Map(devices.map(d=>[d.id,d]));
 const seen=new Set(),out=[];
 const make=(d,p,dev,refs,legacyPublic=false,phone=person.phone)=>{
  const pub=legacyPublic?doc(b,'batchMembers',d.id):doc(b,F,'batchMembers','records',d.id);
  out.push({id:d.id,key:d.ref.path,name:p?.name||person.name||'Unnamed photo',phone:p?.phoneNumber||phone||'',original:p?.completePhotoUrl,edited:p?.editedPhotoUrl,device:mapDeviceDetails(dev),recordTimes:{submittedAt:d.data().submittedAt,uploadedAt:d.data().uploadedAt,createdAt:d.data().createdAt,timestamp:d.data().timestamp},refs:[...new Map([d.ref,...refs.filter(Boolean),pub].map(r=>[r.path,r])).values()]});
 };
 for(const d of anchors){
  const a=d.data(),pre=['people',email,'Uploaded Photos',d.id];
  const [url,dev]=await Promise.all([get(b,...pre,'Details','Photo URL'),get(b,...pre,'Details','Device Details')]);
  const photo={...details(url),...(a['Photo URL']||a.photoUrl||{})},contact=details(byId.get(d.id));
  if(!photo.name){const pub=await get(b,F,'batchMembers','records',d.id);photo.name=details(pub).name||contact.name||person.name;}
  make(d,photo,mapDeviceDetails(details(byDevice.get(d.id)),details(dev),a.deviceDetails,a['Device Details']),[actual(url),actual(dev),byId.get(d.id)?.ref,byDevice.get(d.id)?.ref],false,contact.phoneNumber||person.phone);
  seen.add(d.id);
 }
 for(const d of splits)if(!seen.has(d.id)){make(d,d.data(),mapDeviceDetails(details(byDevice.get(d.id)),d.data().deviceDetails,d.data()['Device Details']),[byDevice.get(d.id)?.ref]);seen.add(d.id);}
 for(const d of old)make(d,d.data().personalDetails||d.data()['Photo URL'],mapDeviceDetails(d.data().deviceDetails,d.data()['Device Details']),[]);
 for(const d of legacy)make(d,d.data().personalDetails||d.data()['Photo URL'],mapDeviceDetails(d.data().deviceDetails,d.data()['Device Details']),[],true);
 if(root&&person.uid){
  const q=b.fs.query(b.fs.collection(b.db,'users'),b.fs.where('ownerUid','==',person.uid));
  for(const d of (await b.fs.getDocsFromServer(q)).docs)if(d.id!=='people')make(d,d.data().personalDetails||d.data()['Photo URL'],mapDeviceDetails(d.data().deviceDetails,d.data()['Device Details']),[],true);
 }
 // Detached timestamp documents should also be removed during account deletion.
 const orphan=devices.filter(d=>!seen.has(d.id)).map(d=>d.ref);
 return {photos:out,orphan};
}
export async function deletePhoto(b,photo){
 const batch=b.fs.writeBatch(b.db);for(const r of photo.refs)batch.delete(r);await batch.commit();
 await b.fs.deleteDoc(doc(b,'deviceLogs',photo.id)).catch(()=>{});
}
export async function loadDevice(b,id){
 const snap=await get(b,'deviceLogs',id);return snap.exists()&&snap.data().device?snap.data():null;
}
export async function setBlocked(b,email,mode='blocked'){
 await b.fs.setDoc(doc(b,'blockedEmails',email),{blockedAt:b.fs.serverTimestamp(),mode});
}
export async function unblock(b,email){await b.fs.deleteDoc(doc(b,'blockedEmails',email));}
export async function deleteAccount(b,person,root){
 const prev=await get(b,'blockedEmails',person.email);
 if(!prev.exists())await setBlocked(b,person.email,'deleting');
 const data=await loadPhotos(b,person,root);
 for(const photo of data.photos)await deletePhoto(b,photo);
 for(const r of data.orphan)await b.fs.deleteDoc(r);
 const batch=b.fs.writeBatch(b.db);
 if(person.uid){
  for(const p of [[F,'attendance','records',person.uid],['attendance',person.uid],['submissions',person.uid]])batch.delete(doc(b,...p));
 }
 batch.delete(person.ref);await batch.commit();
 if(!prev.exists()||prev.data().mode==='deleting')await unblock(b,person.email);
}
export async function loadEmails(b,type){return (await list(b,type)).map(d=>({email:d.id,...d.data()})).sort((a,b)=>a.email.localeCompare(b.email));}

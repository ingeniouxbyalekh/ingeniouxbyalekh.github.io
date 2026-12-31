import {verifiedEmail} from './profile-manager.js';
export async function checkBlocked(b,user){
 const email=await verifiedEmail(user);
 const result=await b.fs.getDocFromServer(b.fs.doc(b.db,'blockedEmails',email));
 if(result.exists())throw new Error('This account is blocked.');
 return email;
}
export async function moderationVisible(b){
 try{await b.fs.getDocFromServer(b.fs.doc(b.db,'adminAccess','owner'));return false;}
 catch(e){if(e.code==='permission-denied')return true;throw e;}
}

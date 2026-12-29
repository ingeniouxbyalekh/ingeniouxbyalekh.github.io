// Run only by the project owner with Application Default Credentials.
// No service account key belongs in the static website or this ZIP.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
const [email,role='admin']=process.argv.slice(2);
if(!email||!['admin','editor','remove'].includes(role)){
 console.error('Usage: node grant-role.mjs email@example.com admin|editor|remove');process.exit(1);
}
initializeApp({credential: applicationDefault(),projectId:'playlearn-cb8c1'});
const auth=getAuth(),user=await auth.getUserByEmail(email);
const claims={...user.customClaims};delete claims.playlearnAdmin;delete claims.playlearnEditor;
if(role==='admin')claims.playlearnAdmin=true;if(role==='editor')claims.playlearnEditor=true;
await auth.setCustomUserClaims(user.uid,claims);
console.log('Updated role for',email,':',role,'. Sign out and sign in to refresh token.');

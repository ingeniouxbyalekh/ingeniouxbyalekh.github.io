// Retrieves and verifies a private migration for future operational migration.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
const [migrationId,output='realtime-private-export.json']=process.argv.slice(2);
if(!migrationId){console.error('Usage: node export-backup.mjs MIGRATION_ID output.json');process.exit(1);}
initializeApp({credential:applicationDefault(),projectId:'playlearn-cb8c1'});
const ref=getFirestore().collection('pl_migrations').doc(migrationId);
const manifest=(await ref.get()).data();
if(!manifest||!['complete','backup_verified'].includes(manifest.status))throw Error('Backup is not verified/complete.');
const docs=await ref.collection('chunks').orderBy('index').get();
if(docs.size!==manifest.chunks||docs.docs.some((d,i)=>d.data().index!==i))throw Error('Missing or misordered chunks.');
const buffer=Buffer.concat(docs.docs.map(d=>Buffer.from(d.data().data,'base64')));
if(buffer.length!==manifest.bytes||createHash('sha256').update(buffer).digest('hex')!==manifest.sha256)throw Error('Backup checksum mismatch.');
JSON.parse(buffer.toString('utf8'));
await writeFile(output,buffer,{flag:'wx',mode:0o600});
console.log('Verified export written locally. Contains sensitive original records; do not share or publish.');

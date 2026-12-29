/* Shared academic data service. Existing Firebase project; no AI data lake. */
(() => {
  'use strict';
  const CSE = 'pg-mtech-cse';
  const TYPES = ['Notes', 'PYQs', 'eBooks'];
  const seedBranch = { id:CSE, level:'PG', name:'MTech CSE', semesters:4, active:true };
  const seeds = Object.entries(window.PLAYLEARN_SEED || {}).flatMap(([semester,items]) =>
    items.map(s => ({...s, id:subjectId(CSE,semester,s.code), branchId:CSE, semester:Number(semester), active:true})));
  const fs = () => {
    if (!window.firebase || !firebase.apps.length || !firebase.firestore) throw Error('Firestore SDK is unavailable.');
    return firebase.firestore();
  };
  const rtdb = () => firebase.database();
  function encode(v) { return encodeURIComponent(String(v)); }
  function subjectId(branch,sem,code) { return [branch,sem,code].map(encode).join('~'); }
  function materialId(branch,sem,code,type) { return [subjectId(branch,sem,code),encode(type)].join('~'); }
  function syllabusId(branch,sem) { return subjectId(branch,sem,'syllabus'); }
  function safeUrl(s) { try {const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'';} catch{return '';} }
  async function list(collection) { const snap=await fs().collection(collection).get();return snap.docs.map(d=>({...d.data(),id:d.id})); }
  async function get(collection,id) { const d=await fs().collection(collection).doc(id).get();return d.exists?{...d.data(),id:d.id}:null; }
  async function write(collection,id,value) { await fs().collection(collection).doc(id).set({...value,updatedAt:Date.now()},{merge:true}); }
  async function remove(collection,id) { await fs().collection(collection).doc(id).delete(); }
  function merge(base,rows) {const m=new Map(base.map(r=>[r.id,r]));for(const r of rows)m.set(r.id,{...m.get(r.id),...r});return [...m.values()];}
  async function catalog() {
    const attempts=await Promise.allSettled([list('pl_branches'),list('pl_subjects')]);
    return {branches:merge([seedBranch],attempts[0].status==='fulfilled'?attempts[0].value:[]).filter(x=>x.active!==false).sort((a,b)=>a.level.localeCompare(b.level)||a.name.localeCompare(b.name)),subjects:merge(seeds,attempts[1].status==='fulfilled'?attempts[1].value:[]).filter(x=>x.active!==false),online:attempts.every(x=>x.status==='fulfilled')};
  }
  async function legacyRoot(path) { const snap=await rtdb().ref(path).once('value');return snap.val()||{}; }
  function legacyMaterials(links) {
    const out=[];
    for(const [id,row] of Object.entries(links||{})) {
      if(!row || typeof row!=='object')continue;
      const type=TYPES.find(t=>id.endsWith('-'+t))||TYPES.find(t=>t===row.type);
      const code=String(row.subjectCode|| (type?id.slice(0,-type.length-1):''));
      const subject=seeds.find(s=>s.code===code && (!row.semester||Number(row.semester)===s.semester));
      if(!type||!subject||!safeUrl(row.url))continue;
      out.push({id:materialId(CSE,subject.semester,code,type),branchId:CSE,semester:subject.semester,code,type,url:row.url,legacyId:id});
    }
    return out;
  }
  async function materials(branch,semester) {
    const result=await Promise.allSettled([Promise.resolve().then(()=>fs().collection('pl_materials').where('branchId','==',branch).get()),get('pl_settings','academic')]);
    const rows=result[0].status==='fulfilled'?result[0].value.docs.map(d=>({...d.data(),id:d.id})):[];
    const cutover=result[1].status==='fulfilled'&&result[1].value?.linksMigrated===true&&result[0].status==='fulfilled';
    let legacy=[],legacyOnline=true;
    if(!cutover&&branch===CSE)try{legacy=legacyMaterials(await legacyRoot('links'));}catch{legacyOnline=false;}
    return {items:merge(legacy,rows).filter(r=>!r.deleted&&r.branchId===branch&&Number(r.semester)===Number(semester)),online:result[0].status==='fulfilled',legacyOnline};
  }
  async function announcements(branch,semester,user) {
    const results=await Promise.allSettled([list('pl_announcements'),legacyRoot('notifications')]);
    const fsRows=results[0].status==='fulfilled'?results[0].value:[];
    const key=String(user.email||'').toLowerCase().replace(/\./g,',');
    const old=results[1].status==='fulfilled'?Object.entries(results[1].value).map(([id,d])=>({...d,id:'legacy:'+id,legacy:true})).filter(n=>
      ((!n.semester||n.semester==='all')||branch===CSE&&Number(n.semester)===Number(semester))&&(!n.email||String(n.email).trim().toLowerCase()===String(user.email).trim().toLowerCase())&&(!n.regdNo||String(n.regdNo).trim().toLowerCase()===String(user.regNo||'').trim().toLowerCase())&&!n.dismissedBy?.[key]):[];
    const visible=fsRows.filter(n=>!n.deleted&&(!n.branchId||n.branchId==='all'||n.branchId===branch)&&(!n.semester||n.semester==='all'||Number(n.semester)===Number(semester)));
    return [...visible,...old].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  }
  async function getBanner() {
    const banner=await get('pl_settings','banner');
    if(!banner||banner.active===false)return null;
    if(banner.assetId){
      const asset=fs().collection('pl_banner_assets').doc(banner.assetId);
      const parts=(await asset.collection('chunks').get()).docs.map(d=>d.data()).sort((a,b)=>a.index-b.index);
      if(parts.length!==banner.chunks||parts.some((x,i)=>x.index!==i||typeof x.data!=='string'))throw Error('Banner image is incomplete.');
      // Each byte slice is independently encoded. Decode before joining.
      const decoded=parts.map(p=>atob(p.data));
      banner.imageData='data:image/png;base64,'+btoa(decoded.join(''));
    }
    return banner;
  }
  async function publishBanner(file,alt) {
    await requireRole(true);
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(bytes.length>5*1024*1024||bytes.length<8||[137,80,78,71,13,10,26,10].some((v,i)=>bytes[i]!==v))throw Error('Choose a valid PNG of up to 5 MiB.');
    const asset=fs().collection('pl_banner_assets').doc();
    const sliceSize=360000,chunks=Math.ceil(bytes.length/sliceSize);
    for(let i=0;i<chunks;i++){
      const slice=bytes.subarray(i*sliceSize,(i+1)*sliceSize);let binary='';
      for(let j=0;j<slice.length;j+=8192)binary+=String.fromCharCode(...slice.subarray(j,j+8192));
      await asset.collection('chunks').doc(String(i).padStart(6,'0')).set({index:i,data:btoa(binary)});
    }
    await asset.set({chunks,bytes:bytes.length,createdAt:Date.now()});
    // Only change the shared banner after every chunk has been written.
    await write('pl_settings','banner',{active:true,assetId:asset.id,chunks,alt:alt||'PlayLearn campus banner',imageData:''});
  }
  async function role() {
    if(!firebase.auth) return '';
    const current=firebase.auth().currentUser;
    if(!current)return '';
    const {claims}=await current.getIdTokenResult(true);
    return claims.playlearnAdmin===true?'admin':claims.playlearnEditor===true?'editor':'';
  }
  async function requireRole(adminOnly=false) {
    const r=await role();
    if(r!=='admin'&&(adminOnly||r!=='editor'))throw Error('Sign in with an authorized Firebase '+(adminOnly?'administrator':'editor')+' account.');
    return r;
  }
  async function seedExisting() {
    await requireRole(true);
    const all=[['pl_branches',seedBranch],...seeds.map(s=>['pl_subjects',s])];
    for(const [col,record] of all) {const ref=fs().collection(col).doc(record.id);await fs().runTransaction(async t=>{const d=await t.get(ref);if(!d.exists)t.set(ref,record);});}
  }
  // In addition to the lossless export, maintain a private, per-root operational
  // copy for future schema conversion. Original keys are recorded explicitly.
  async function recordId(key) {
    const id='k-'+encodeURIComponent(String(key));
    if(new TextEncoder().encode(id).length<1400)return id;
    const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(key)));
    return 'hash-'+Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('');
  }
  function firestoreCompatible(value,depth=0,insideArray=false) {
    if(depth>14)return false;
    if(value===null||typeof value==='number'||typeof value==='boolean'||typeof value==='string')return true;
    if(Array.isArray(value))return !insideArray&&value.every(v=>firestoreCompatible(v,depth+1,true));
    if(typeof value==='object')return Object.entries(value).every(([k,v])=>k.length>0&&!/^__.*__$/.test(k)&&new TextEncoder().encode(k).length<1400&&firestoreCompatible(v,depth+1,false));
    return false;
  }
  async function copyRecords(root,value,progress) {
    const roots=value&&typeof value==='object'?Object.entries(value):[['(root)',value]];
    let total=0;
    for(const [name,namespace] of roots) {
      const group=root.collection('pl_rtdb_trees').doc(await recordId(name));
      const entries=namespace&&typeof namespace==='object'?Object.entries(namespace):[['(value)',namespace]];
      await group.set({sourceKey:name,sourcePath:name==='(root)'?'/':'/'+name,kind:Array.isArray(namespace)?'array':namespace&&typeof namespace==='object'?'object':'scalar',recordCount:entries.length});
      for(let i=0;i<entries.length;i+=6) {
        await Promise.all(entries.slice(i,i+6).map(async ([key,data])=>{
          const ref=group.collection('pl_rtdb_records').doc(await recordId(key));
          const sourcePath=name==='(root)'?'/':'/'+name+(key==='(value)'?'':'/'+key);
          const json=JSON.stringify(data);
          const bytes=new TextEncoder().encode(json);
          const meta={sourceKey:key,sourcePath};
          if(bytes.length<=250000&&firestoreCompatible(data)){
            // Avoid pathological maps with too many Firestore index entries using
            // the supplied index exemptions. Exact archival export stays separate.
            await ref.set({...meta,format:'native',value:data});return;
          }
          if(bytes.length<=600000){await ref.set({...meta,format:'json',valueJson:json});return;}
          const size=360000,parts=Math.ceil(bytes.length/size);
          await ref.set({...meta,format:'base64-chunks',bytes:bytes.length,chunks:parts});
          for(let j=0;j<parts;j++){
            const slice=bytes.subarray(j*size,(j+1)*size);let bin='';
            for(let p=0;p<slice.length;p+=8192)bin+=String.fromCharCode(...slice.subarray(p,p+8192));
            await ref.collection('chunks').doc(String(j).padStart(8,'0')).set({index:j,data:btoa(bin)});
          }
        }));
        total+=Math.min(6,entries.length-i);
        progress('Organizing private records: '+total+' copied…');
      }
    }
    return total;
  }
  async function migrate(progress=()=>{}) {
    await requireRole(true);
    progress('Reading the complete Realtime Database…');
    const snap=await rtdb().ref().once('value');
    const raw=snap.exportVal(); // Includes RTDB priorities; never changes source.
    const bytes=new TextEncoder().encode(JSON.stringify(raw));
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    const root=fs().collection('pl_migrations').doc();
    const size=360000, chunks=Math.max(1,Math.ceil(bytes.length/size));
    await root.set({status:'copying',createdAt:Date.now(),source:'Realtime Database',encoding:'base64 utf8 JSON exportVal',bytes:bytes.length,chunks,sha256:digest,topLevelKeys:Object.keys(raw||{})});
    const parts=[];
    for(let i=0;i<chunks;i++) {
      const slice=bytes.subarray(i*size,(i+1)*size);
      let bin='';for(let p=0;p<slice.length;p+=8192)bin+=String.fromCharCode(...slice.subarray(p,p+8192));
      const data=btoa(bin),id=String(i).padStart(8,'0');
      await root.collection('chunks').doc(id).set({index:i,data});
      parts.push(data);
      progress('Copying backup '+(i+1)+' / '+chunks+'…');
    }
    progress('Verifying the Firestore backup…');
    for(let i=0;i<chunks;i++) {
      const d=await root.collection('chunks').doc(String(i).padStart(8,'0')).get({source:'server'});
      if(!d.exists||d.data().data!==parts[i])throw Error('Backup verification failed at chunk '+i+'. Source is unchanged.');
    }
    await root.update({status:'backup_verified',verifiedAt:Date.now()});
    const records=await copyRecords(root,snap.val(),progress);
    await seedExisting();
    let imported=0;
    for(const row of legacyMaterials(snap.val()?.links||{})) {
      const ref=fs().collection('pl_materials').doc(row.id);
      await fs().runTransaction(async t=>{const existing=await t.get(ref);if(!existing.exists){t.set(ref,{...row,migrated:true,updatedAt:Date.now()});}});
      imported++;
    }
    // Cutover only after all legacy academic links have been copied; existing modern edits win.
    await write('pl_settings','academic',{linksMigrated:true,lastMigrationId:root.id});
    await root.update({status:'complete',completedAt:Date.now(),legacyMaterialRecords:imported,structuredRecords:records});
    progress('Verified '+chunks+' backup chunk(s); '+imported+' legacy material links processed; '+records+' private records organized.');
    return {id:root.id,chunks,bytes:bytes.length,links:imported,records};
  }
  window.PLAcademic={CSE,TYPES,seedBranch,seeds,fs,rtdb,subjectId,materialId,syllabusId,safeUrl,list,get,write,remove,catalog,materials,announcements,legacyRoot,legacyMaterials,getBanner,publishBanner,role,requireRole,seedExisting,migrate};
})();

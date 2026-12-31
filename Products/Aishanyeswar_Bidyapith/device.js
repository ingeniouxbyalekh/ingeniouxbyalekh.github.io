// Collects upload device details. It never throws and never blocks an upload from completing.
const wait=(promise,ms)=>Promise.race([Promise.resolve(promise).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),ms))]);

function deviceId(){
 try{
  let id=localStorage.getItem('sm-device-id');
  if(!id){id=crypto.randomUUID();localStorage.setItem('sm-device-id',id);}
  return id;
 }catch{return null;}
}
async function hash(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return [...new Uint8Array(bytes)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function canvasHash(){
 const c=document.createElement('canvas');c.width=240;c.height=60;const x=c.getContext('2d');
 x.textBaseline='top';x.font='18px Arial';x.fillStyle='#f60';x.fillRect(100,5,80,30);
 x.fillStyle='#069';x.fillText('Bidyapith 2018 \u263a',4,12);x.fillStyle='rgba(102,200,0,.7)';x.fillText('Bidyapith 2018 \u263a',6,16);
 return hash(c.toDataURL());
}
function graphics(){
 try{
  const gl=document.createElement('canvas').getContext('webgl');if(!gl)return {};
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const out={gpuVendor:gl.getParameter(info?info.UNMASKED_VENDOR_WEBGL:gl.VENDOR),gpu:gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)};
  gl.getExtension('WEBGL_lose_context')?.loseContext();return out;
 }catch{return {};}
}
function parseAgent(ua){
 const browser=/(EdgA?|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome)\/([\d.]+)/.exec(ua)||/Version\/([\d.]+).*(Safari)/.exec(ua);
 const os=/Android [\d.]+|iPhone OS [\d_]+|CPU OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_.]+|Linux/.exec(ua)?.[0];
 const model=/Android [\d.]+; ([^;)]+?)(?: Build|\))/.exec(ua)?.[1];
 return {
  browser:browser?(browser[2]==='Safari'?'Safari '+browser[1]:browser[1]+' '+browser[2]):null,
  os:os?.replaceAll('_','.'),
  model:model&&model!=='K'?model:(/iPhone|iPad/.exec(ua)?.[0]||null),
  deviceType:/iPad|Tablet/.test(ua)?'Tablet':/Mobi|iPhone|Android/.test(ua)?'Mobile':'Desktop'
 };
}
async function hints(){
 const h=await navigator.userAgentData?.getHighEntropyValues(['model','platform','platformVersion','architecture','bitness','fullVersionList']);
 if(!h)return {};
 return {
  model:h.model||null,platform:h.platform,platformVersion:h.platformVersion,architecture:h.architecture||null,bitness:h.bitness||null,
  browser:h.fullVersionList?.filter(x=>!/not.?a.?brand/i.test(x.brand)).map(x=>x.brand+' '+x.version).join(', ')
 };
}
async function network(){
 const r=await fetch('https://ipwho.is/',{signal:AbortSignal.timeout(6000),referrerPolicy:'no-referrer'});
 const d=await r.json();if(!d.success)return {};
 return {ip:d.ip,ipType:d.type,isp:d.connection?.isp,organisation:d.connection?.org,asn:d.connection?.asn,
  city:d.city,region:d.region,country:d.country,postal:d.postal,ipLatitude:d.latitude,ipLongitude:d.longitude};
}
async function extras(){
 const out={};
 const [battery,media,storage]=await Promise.all([
  wait(navigator.getBattery?.(),1500),wait(navigator.mediaDevices?.enumerateDevices(),1500),wait(navigator.storage?.estimate(),1500)
 ]);
 if(battery){out.battery=Math.round(battery.level*100)+'%';out.charging=battery.charging?'Yes':'No';}
 if(media){out.cameras=media.filter(x=>x.kind==='videoinput').length;out.microphones=media.filter(x=>x.kind==='audioinput').length;}
 if(storage?.quota)out.storageQuota=Math.round(storage.quota/1e9)+' GB';
 return out;
}
export async function collectDevice(){
 try{
  const ua=navigator.userAgent,link=navigator.connection;
  const [high,canvas,net,more]=await Promise.all([
   wait(hints(),2000),wait(canvasHash(),2000),wait(network(),7000),wait(extras(),3000)
  ]);
  const base={
   deviceId:deviceId(),userAgent:ua,...parseAgent(ua),platform:navigator.platform,vendor:navigator.vendor,
   screen:screen.width+' x '+screen.height,availableScreen:screen.availWidth+' x '+screen.availHeight,
   viewport:innerWidth+' x '+innerHeight,pixelRatio:devicePixelRatio,colorDepth:screen.colorDepth,
   orientation:screen.orientation?.type,touchPoints:navigator.maxTouchPoints,cpuCores:navigator.hardwareConcurrency,
   memory:navigator.deviceMemory?navigator.deviceMemory+' GB':null,languages:navigator.languages?.join(', '),
   timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,
   connection:link?[link.type,link.effectiveType,link.downlink&&link.downlink+' Mbps',link.rtt&&link.rtt+' ms'].filter(Boolean).join(', '):null,
   colorScheme:matchMedia('(prefers-color-scheme: dark)').matches?'Dark':'Light',canvasId:canvas,...graphics()
  };
  // Client hints are more exact than the user agent, but only where they return a value.
  for(const source of [high,net,more])for(const [k,v] of Object.entries(source||{}))if(v)base[k]=v;
  return Object.fromEntries(Object.entries(base).filter(([,v])=>v!==null&&v!==undefined&&v!=='').map(([k,v])=>[k,typeof v==='string'?v.slice(0,400):v]));
 }catch{return null;}
}
export async function saveDevice(backend,user,photoId,pending){
 try{
  const device=await pending;if(!device)return;
  const {db,fs}=backend;
  await fs.setDoc(fs.doc(db,'deviceLogs',photoId),{ownerUid:user.uid,email:user.email.toLowerCase(),photoId,capturedAt:fs.serverTimestamp(),device});
 }catch(e){console.warn('Device details not saved.',e?.code||e);}
}

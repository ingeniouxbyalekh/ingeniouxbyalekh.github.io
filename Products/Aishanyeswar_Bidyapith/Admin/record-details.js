const clean=v=>['string','number'].includes(typeof v)?String(v).slice(0,400):'';
export function mapDeviceDetails(...sources){
 const result={};
 for(const source of sources){
  if(!source||typeof source!=='object')continue;
  for(const key of ['submittedAt','uploadedAt','createdAt','timestamp','uploadTime'])if(source[key]!=null)result[key]=source[key];
 }
 return result;
}
export function timestamp(value){
 try{
  const d=value?.toDate instanceof Function?value.toDate():value instanceof Date?value:
   value&&typeof value==='object'&&Number.isFinite(value.seconds??value._seconds)?new Date((value.seconds??value._seconds)*1000):
   typeof value==='number'&&Number.isFinite(value)?new Date(Math.abs(value)<1e11?value*1000:value):
   typeof value==='string'&&value.trim()?new Date(value):null;
  return d&&Number.isFinite(d.getTime())?d:null;
 }catch{return null;}
}
const format=d=>new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'}).format(d)+' IST';
const LABELS={model:'Device model',deviceType:'Device type',os:'Operating system',platform:'Platform',platformVersion:'OS version',architecture:'Architecture',bitness:'Bitness',browser:'Browser',
 ip:'IP address',ipType:'IP type',isp:'ISP',organisation:'Organisation',asn:'ASN',connection:'Connection',
 approxLocation:'Approx. location',city:'City',region:'Region',country:'Country',postal:'Postal code',ipLatitude:'IP latitude',ipLongitude:'IP longitude',
 screen:'Screen',availableScreen:'Available screen',viewport:'Viewport',pixelRatio:'Pixel ratio',colorDepth:'Colour depth',orientation:'Orientation',touchPoints:'Touch points',
 cpuCores:'CPU cores',memory:'Memory',gpuVendor:'Graphics vendor',gpu:'Graphics',storageQuota:'Storage quota',battery:'Battery',charging:'Charging',cameras:'Cameras',microphones:'Microphones',
 languages:'Languages',timezone:'Time zone',colorScheme:'Colour scheme',vendor:'Vendor',userAgent:'User agent',canvasId:'Canvas ID',deviceId:'Browser ID'};
export function deviceRecord(item){
 const {photo,log}=item,record={...photo.recordTimes,...photo.device};
 const time=[log?.capturedAt,record.submittedAt,record.uploadedAt,record.createdAt,record.timestamp,record.uploadTime].map(timestamp).find(Boolean);
 const rows=[['Upload time',time?format(time):'Not recorded']];
 const device=log?.device||{},place=[device.city,device.region,device.country].map(clean).filter(Boolean).join(', ');
 const shown={...device,approxLocation:place};
 for(const [key,label] of Object.entries(LABELS)){const value=clean(shown[key]);if(value)rows.push([label,value]);}
 if(!log)rows.push(['Device details','Not recorded']);
 return rows;
}

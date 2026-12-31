// [key, label, weight]. A higher weight means the value is more specific to one device.
export const FIELDS=[
 ['deviceId','Browser ID',40],['ip','IP address',15],['canvasId','Canvas ID',10],['model','Device model',10],
 ['screen','Screen',8],['gpu','Graphics',6],['userAgent','User agent',6],['isp','ISP',4],['platformVersion','OS version',3],
 ['os','Operating system',3],['pixelRatio','Pixel ratio',3],['cpuCores','CPU cores',3],['memory','Memory',3],['languages','Languages',3],
 ['city','City',3],['architecture','Architecture',2],['browser','Browser',2],['timezone','Time zone',1]
];
export function compareDevices(a,b){
 let total=0,same=0;const matched=[],different=[];
 for(const [key,label,weight] of FIELDS){
  if(a[key]==null||b[key]==null)continue;
  const equal=String(a[key])===String(b[key]);
  total+=weight;if(equal){same+=weight;matched.push(label);}else different.push(label);
 }
 let score=total?Math.round(100*same/total):0;
 // The same stored ID means the same browser, even after a network or location change.
 if(a.deviceId&&a.deviceId===b.deviceId)score=Math.max(score,95);
 return {score,matched,different};
}
export function matchDevices(source,items){
 return items.filter(x=>x.photo.key!==source.photo.key&&x.log)
  .map(x=>({...x,...compareDevices(source.log.device,x.log.device),account:x.person.email===source.person.email}))
  .sort((a,b)=>b.score-a.score);
}

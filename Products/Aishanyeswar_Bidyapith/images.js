// Small Cloudinary copies, downloaded three at a time and revealed in list order (A–Z).
export function sized(url,width=400){
 return String(url).replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!c_limit)/,`$1c_limit,w_${width},q_auto,f_auto/`);
}
const LIMIT=3,SKIP_AFTER=4000;
const waiting=[],order=[];let active=0;
function reveal(){
 while(order.length&&(order[0].done||order[0].skipped)){const job=order.shift();if(job.done)job.show();}
}
function start(job){
 active++;let holding=true;
 const release=()=>{if(holding){holding=false;active--;}};
 // A slow photo gives up its turn so that it does not hold back the rest.
 const timer=setTimeout(()=>{job.skipped=true;release();reveal();pump();},SKIP_AFTER);
 const loader=new Image();loader.referrerPolicy='no-referrer';
 const finish=src=>{
  clearTimeout(timer);release();job.done=true;job.src=src;
  if(job.skipped)job.show();reveal();pump();
 };
 loader.onload=()=>finish(loader.src);
 // If the resized copy is refused, fall back to the stored file.
 loader.onerror=()=>{if(loader.src!==job.original){loader.src=job.original;}else finish(job.original);};
 loader.src=job.url;
}
function pump(){while(active<LIMIT&&waiting.length)start(waiting.shift());}
export function queueImage(img,url,width=400){
 img.loading='eager';img.style.visibility='hidden';
 const job={original:new URL(url,location.href).href,url:sized(url,width),done:false,skipped:false};
 job.show=()=>{img.style.visibility='';img.src=job.src;};
 waiting.push(job);order.push(job);queueMicrotask(pump);
}

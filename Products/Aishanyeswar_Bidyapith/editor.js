const $=id=>document.getElementById(id);
const RATIO=3/4;
let stage,ctx,bitmap=null,originalBlob=null,frame=null,drag=null,selection=0,version=0;
function constrain(v,min,max){return Math.min(max,Math.max(min,v));}
function bounds(){return {w:stage.width,h:stage.height};}
function biggest(){const {w,h}=bounds();return Math.min(w,h*RATIO);}
function minWidth(){return Math.min(biggest(),Math.max(20,biggest()*.12));}
function frameAtCenter(w=biggest()){
 const b=bounds();w=constrain(w,minWidth(),biggest());const h=w/RATIO;
 return {x:(b.w-w)/2,y:(b.h-h)/2,w,h};
}
function clampFrame(f){const b=bounds();return {...f,x:constrain(f.x,0,Math.max(0,b.w-f.w)),y:constrain(f.y,0,Math.max(0,b.h-f.h))};}
function handles(){const {x,y,w,h}=frame;return [{x,y,sx:-1,sy:-1},{x:x+w,y,sx:1,sy:-1},{x,y:y+h,sx:-1,sy:1},{x:x+w,y:y+h,sx:1,sy:1}];}
function draw(){
 if(!bitmap||!frame)return;
 const {x,y,w,h}=frame,b=bounds();
 ctx.fillStyle='#fff';ctx.fillRect(0,0,b.w,b.h);ctx.drawImage(bitmap,0,0,b.w,b.h);
 ctx.fillStyle='rgba(8,14,23,.61)';
 ctx.fillRect(0,0,b.w,y);ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,b.w-x-w,h);ctx.fillRect(0,y+h,b.w,b.h-y-h);
 const scale=stage.width/Math.max(1,stage.getBoundingClientRect().width||stage.width);
 ctx.strokeStyle='#fff5df';ctx.lineWidth=Math.max(1.5,1.5*scale);ctx.strokeRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
 ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=Math.max(1,.8*scale);ctx.beginPath();
 for(const n of [1,2]){const xx=x+w*n/3,yy=y+h*n/3;ctx.moveTo(xx,y);ctx.lineTo(xx,y+h);ctx.moveTo(x,yy);ctx.lineTo(x+w,yy);}
 ctx.stroke();const size=Math.min(Math.max(7,9*scale),w/5,h/5);ctx.fillStyle='#f2d5a4';
 for(const k of handles()){
   // Draw handles inside the frame so boundary handles are always visible.
   const px=k.sx<0?k.x:k.x-size,py=k.sy<0?k.y:k.y-size;
   ctx.fillRect(px,py,size,size);
 }
 version++;
}
function resize(factor){if(!frame)return;const {x,y,w,h}=frame,cx=x+w/2,cy=y+h/2,newW=constrain(w*factor,minWidth(),biggest()),newH=newW/RATIO;frame=clampFrame({x:cx-newW/2,y:cy-newH/2,w:newW,h:newH});draw();}
function coords(e){const r=stage.getBoundingClientRect();return {x:(e.clientX-r.left)*stage.width/r.width,y:(e.clientY-r.top)*stage.height/r.height};}
function findHandle(p){const r=stage.getBoundingClientRect();const threshold=Math.min(Math.max(12,19*stage.width/r.width),Math.min(frame.w,frame.h)/3);return handles().find(k=>Math.abs(p.x-k.x)<=threshold&&Math.abs(p.y-k.y)<=threshold);}
function pointerDown(e){if(!frame||drag)return;e.preventDefault();const p=coords(e),k=findHandle(p);
 if(k){drag={id:e.pointerId,mode:'resize',sx:k.sx,sy:k.sy,ax:k.sx<0?frame.x+frame.w:frame.x,ay:k.sy<0?frame.y+frame.h:frame.y};}
 else {
  if(!(p.x>=frame.x&&p.x<=frame.x+frame.w&&p.y>=frame.y&&p.y<=frame.y+frame.h)){frame=clampFrame({...frame,x:p.x-frame.w/2,y:p.y-frame.h/2});draw();}
  drag={id:e.pointerId,mode:'move',p,f:{...frame}};
 }
 stage.setPointerCapture(e.pointerId);
}
function pointerMove(e){if(!drag||drag.id!==e.pointerId||!frame)return;const p=coords(e);
 if(drag.mode==='move'){frame=clampFrame({...drag.f,x:drag.f.x+p.x-drag.p.x,y:drag.f.y+p.y-drag.p.y});}
 else{const {ax,ay,sx,sy}=drag,b=bounds(),dx=(p.x-ax)*sx,dy=(p.y-ay)*sy;
   const maxWidth=Math.min(sx>0?b.w-ax:ax,(sy>0?b.h-ay:ay)*RATIO);
   const projected=(dx+dy/RATIO)/(1+1/(RATIO*RATIO));
   const w=constrain(projected,Math.min(minWidth(),maxWidth),maxWidth),h=w/RATIO;
   frame={x:sx>0?ax:ax-w,y:sy>0?ay:ay-h,w,h};
 }
 draw();
}
function pointerEnd(e){if(drag?.id===e.pointerId)drag=null;}
function jpeg(canvas,q){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not prepare this photo.')),'image/jpeg',q));}
async function loadImage(file){
 if(!file||!file.size)throw new Error('Choose an image.');
 if(file.size>20*1024*1024)throw new Error('Photo must be 20 MB or smaller.');
 if(file.type&&!file.type.startsWith('image/'))throw new Error('Choose an image file.');
 const url=URL.createObjectURL(file);
 try{
   const img=new Image();img.src=url;await img.decode();
   if(!img.naturalWidth||!img.naturalHeight)throw new Error('Invalid image');
   const factor=Math.min(1,3600/Math.max(img.naturalWidth,img.naturalHeight)),clean=document.createElement('canvas');
   clean.width=Math.max(1,Math.round(img.naturalWidth*factor));clean.height=Math.max(1,Math.round(img.naturalHeight*factor));
   const c=clean.getContext('2d',{alpha:false});c.fillStyle='#fff';c.fillRect(0,0,clean.width,clean.height);c.drawImage(img,0,0,clean.width,clean.height);
   // The canvas is for crop preview ONLY. Retain the original File/Blob byte-for-byte.
   return {image:clean,blob:file};
 }catch(error){throw new Error('Cannot open this image. Try JPG, PNG or WebP.');}finally{URL.revokeObjectURL(url);}
}
export function ready(){return !!(bitmap&&frame&&originalBlob);}
export function initEditor(onStatus){
 stage=$('crop');ctx=stage.getContext('2d',{alpha:false});$('photo').addEventListener('change',async()=>{
  const token=++selection;bitmap=null;frame=null;originalBlob=null;drag=null;version++;$('editor').hidden=true;
  const file=$('photo').files[0];if(!file)return;
  try{onStatus('Preparing photo…');const data=await loadImage(file);if(token!==selection)return;
   bitmap=data.image;originalBlob=data.blob;
   const scale=680/Math.max(bitmap.width,bitmap.height);
   stage.width=Math.max(1,Math.round(bitmap.width*scale));stage.height=Math.max(1,Math.round(bitmap.height*scale));
   // Preserve the native aspect ratio of the photo in the on-screen preview.
   frame=frameAtCenter();$('editor').hidden=false;draw();onStatus('');
  }catch(error){if(token===selection){$('photo').value='';onStatus(error.message);}}
 });
 stage.addEventListener('pointerdown',pointerDown);stage.addEventListener('pointermove',pointerMove);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,pointerEnd);
 stage.addEventListener('keydown',e=>{if(!frame)return;const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[e.key];if(!d)return;e.preventDefault();if(e.shiftKey){resize(e.key==='ArrowRight'||e.key==='ArrowDown'?1.05:.95);}else{frame=clampFrame({...frame,x:frame.x+d[0],y:frame.y+d[1]});draw();}});
 $('crop-smaller').addEventListener('click',()=>resize(.88));$('crop-larger').addEventListener('click',()=>resize(1.14));$('crop-reset').addEventListener('click',()=>{if(frame){frame=frameAtCenter();draw();}});
}
export async function loadRemote(url,onStatus){
 const token=++selection;
 bitmap=null;frame=null;originalBlob=null;drag=null;version++;$('photo').value='';$('editor').hidden=true;
 try{
  onStatus('Preparing photo…');
  const response=await fetch(url,{mode:'cors',credentials:'omit'});
  if(!response.ok)throw new Error('Photo unavailable');
  const data=await loadImage(await response.blob());
  if(token!==selection)return false;
  bitmap=data.image;originalBlob=data.blob;
  const scale=680/Math.max(bitmap.width,bitmap.height);
  stage.width=Math.max(1,Math.round(bitmap.width*scale));stage.height=Math.max(1,Math.round(bitmap.height*scale));
  frame=frameAtCenter();$('editor').hidden=false;draw();onStatus('');return true;
 }catch(e){if(token===selection)onStatus('Could not open the original photo. Choose an image instead.');return false;}
}
export async function getPhotos(){
 if(!ready())throw new Error('Choose and crop a photo.');
 const {x,y,w,h}=frame,output=document.createElement('canvas');
 const sx=bitmap.width/stage.width,sy=bitmap.height/stage.height;
 // Keep the crop 3:4, cap at 720 × 960, and never enlarge a small source crop.
 let width=Math.max(3,Math.min(720,Math.floor(Math.min(w*sx,h*sy*RATIO)/3)*3));
 const targetBytes=200*1024;
 let edited;
 for(;;){
   output.width=width;output.height=width/3*4;
   const c=output.getContext('2d',{alpha:false});
   c.fillStyle='#fff';c.fillRect(0,0,output.width,output.height);
   c.drawImage(bitmap,x*sx,y*sy,w*sx,h*sy,0,0,output.width,output.height);
   // Optimize only the cropped image; reduce JPEG quality before reducing dimensions.
   for(const quality of [.82,.74,.66,.58,.50]){
     edited=await jpeg(output,quality);
     if(edited.type!=='image/jpeg')throw new Error('JPEG compression is unavailable in this browser.');
     if(edited.size<=targetBytes)break;
   }
   if(edited.size<=targetBytes||width<=180)break;
   width=Math.max(180,Math.floor(width*.85/3)*3);
 }
 if(edited.size>targetBytes)throw new Error('Could not compress the crop. Try a different image.');
 return {original:originalBlob,edited,version};
}

import {queueImage} from '../../images.js';
const $=id=>document.getElementById(id);
const path=name=>name.split('/').map(encodeURIComponent).join('/');
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function wrap(media,item){
 const box=el('span','media-wrap loading');if(item.w)box.style.aspectRatio=item.w+' / '+item.h;else box.style.aspectRatio='4 / 3';
 const done=()=>{box.classList.remove('loading');box.style.aspectRatio='';};
 media.addEventListener(media.tagName==='VIDEO'?'loadeddata':'load',done,{once:true});media.addEventListener('error',done,{once:true});
 // Some phones do not preload video frames, so stop the shimmer after a few seconds.
 if(media.tagName==='VIDEO')setTimeout(done,4000);
 box.append(media);return box;
}
let request=0;
function open(src){
 const large=$('large'),wait=$('wait'),ticket=++request,loader=new Image();
 large.hidden=true;large.removeAttribute('src');wait.hidden=false;$('viewer').showModal();
 loader.onload=()=>{if(ticket!==request)return;large.src=src;large.hidden=false;wait.hidden=true;};
 loader.onerror=()=>{if(ticket===request)$('viewer').close();};
 loader.src=src;
}
function tile(item){
 const figure=el('figure'),file='Storage/'+path(item.name),version='?v='+item.v,badge=()=>el('div','file',item.name.split('.').pop().toUpperCase());
 if(item.kind==='image'){
  const img=el('img');img.alt=item.name;if(item.w){img.width=item.w;img.height=item.h;}
  img.onclick=()=>open(item.view?path(item.view)+version:file+version);
  img.addEventListener('error',()=>img.closest('.media-wrap').replaceWith(badge()),{once:true});
  figure.append(wrap(img,item));queueImage(img,(item.thumb?path(item.thumb):file)+version);
 }else if(item.kind==='video'){
  const video=el('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.src=file+version+'#t=0.1';
  video.addEventListener('error',()=>video.closest('.media-wrap').replaceWith(badge()),{once:true});figure.append(wrap(video,item));
 }else figure.append(badge());
 const caption=el('figcaption'),link=el('a','get','Download');link.href=file;link.download=item.name;
 caption.append(el('span','',item.name),link);figure.append(caption);return figure;
}
$('viewer').onclick=()=>$('viewer').close();
try{
 const response=await fetch('files.json',{cache:'no-store'});if(!response.ok)throw new Error();
 const items=await response.json();
 for(const kind of ['image','video','file']){
  const list=items.filter(x=>x.kind===kind);
  $(kind).hidden=!list.length;$(kind).querySelector('.grid').append(...list.map(tile));
 }
 const skeleton=$('skeleton');skeleton.hidden=items.length>0;
 if(!items.length){skeleton.classList.add('soon');skeleton.removeAttribute('aria-hidden');skeleton.setAttribute('role','img');skeleton.setAttribute('aria-label','Coming soon');}
}catch{$('skeleton').hidden=true;$('empty').textContent='Could not load files.';$('empty').hidden=false;}

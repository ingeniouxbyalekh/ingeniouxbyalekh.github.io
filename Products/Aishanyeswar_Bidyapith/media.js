import {config} from './config.js';
function mediaUrl(data){const value=data.mediaUrl||data.photoUrl||data.videoUrl||data.fileUrl||data.url;if(typeof value!=='string'||value.length>1800)return null;try{const u=new URL(value);if(u.protocol!=='https:'||u.host!=='res.cloudinary.com'||!u.pathname.startsWith('/'+config.cloudinary.cloudName+'/'))return null;const parts=u.pathname.split('/');if(!['image','video','raw'].includes(parts[2])||parts[3]!=='upload')return null;return {url:u.href,kind:parts[2],filename:decodeURIComponent(parts.at(-1)||'Media')};}catch{return null;}}
function download(m){const u=new URL(m.url);const prefix='/'+config.cloudinary.cloudName+'/'+m.kind+'/upload/';if(!u.pathname.includes('/fl_attachment/'))u.pathname=prefix+'fl_attachment/'+u.pathname.slice(prefix.length);return u.href;}
function makeCard(data,m){const f=document.createElement('figure');f.className='media-card';let media;
 if(m.kind==='image'){media=document.createElement('img');media.src=m.url;media.alt=typeof data.title==='string'?data.title:'Memory';media.loading='lazy';}
 else if(m.kind==='video'){media=document.createElement(/\.(mp3|wav|aac|ogg|m4a)(\?|$)/i.test(m.url)?'audio':'video');media.src=m.url;media.controls=true;media.preload='metadata';if(media.tagName==='VIDEO')media.playsInline=true;}
 else{media=document.createElement('div');media.className='media-file';media.textContent='↓';media.setAttribute('aria-hidden','true');}
 f.append(media);const bottom=document.createElement('figcaption');bottom.className='media-bottom';const title=document.createElement('span');title.textContent=typeof data.title==='string'&&data.title.trim()?data.title:m.filename;const link=document.createElement('a');link.className='media-download';link.href=download(m);link.target='_blank';link.rel='noopener noreferrer';link.textContent='Download';link.setAttribute('download','');bottom.append(title,link);f.append(bottom);return f;
}
export function watchMedia(backend,page){
 const {db,fs}=backend,grid=document.getElementById('media-grid'),status=document.getElementById('media-status');
 const refs=page==='school-media'?[fs.collection(db,'BatchFeast27','schoolMemories','records')]:[fs.collection(db,'BatchFeast27','feastMemories','records'),fs.collection(db,'BatchFeast27','eventGallery','records'),fs.collection(db,'eventGallery')];
 const cache=new Map(),fail=new Set();function refresh(){const seen=new Set(),frag=document.createDocumentFragment();for(const rows of cache.values())for(const data of rows){const m=mediaUrl(data);if(!m||seen.has(m.url))continue;seen.add(m.url);frag.append(makeCard(data,m));}grid.replaceChildren(frag);status.hidden=seen.size>0&&!fail.size;status.textContent=fail.size?'Some media could not be loaded.':'Coming soon';}
 refs.forEach((ref,i)=>fs.onSnapshot(ref,snap=>{cache.set(i,snap.docs.map(d=>d.data()));fail.delete(i);refresh();},()=>{fail.add(i);refresh();}));
}

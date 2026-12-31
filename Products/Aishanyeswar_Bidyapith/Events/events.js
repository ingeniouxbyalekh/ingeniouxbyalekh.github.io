import {config} from '../config.js';

// Compare calendar dates in the venue's time zone, not the visitor's device zone.
export function eventDayKey(now=new Date(),timeZone=config.eventTimeZone){
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});
 const fields=Object.fromEntries(formatter.formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 return fields.year+'-'+fields.month+'-'+fields.day;
}
function validDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value+'T00:00:00Z');
 return !Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
}
export function groupEvents(events,today=eventDayKey()){
 const compare=(a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'en-IN');
 const valid=events.filter(e=>e&&validDate(e.date)&&typeof e.title==='string'&&typeof e.venue==='string'&&typeof e.href==='string');
 return {
  upcoming:valid.filter(e=>e.date>=today).sort(compare),
  past:valid.filter(e=>e.date<today).sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'en-IN'))
 };
}
function makeEventCard(event){
 const link=document.createElement('a');link.className='event-list-card';link.href=event.href;
 const mark=document.createElement('time');mark.className='event-date-mark';mark.dateTime=event.date;
 const date=new Date(event.date+'T00:00:00Z');
 const day=document.createElement('strong');day.textContent=event.date.slice(8);
 const month=document.createElement('span');month.textContent=new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'}).format(date).toUpperCase();
 const year=document.createElement('span');year.className='event-date-year';year.textContent=event.date.slice(0,4);
 mark.append(day,month,year);
 const title=document.createElement('span');title.className='event-list-title';title.textContent=event.title;
 const venue=document.createElement('span');venue.textContent=event.venue;title.append(venue);
 const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='›';
 link.append(mark,title,arrow);return link;
}
if(typeof document!=='undefined'&&document.getElementById('upcoming-events')){
 let lastDay='';
 function render(){
  const today=eventDayKey();
  if(today===lastDay)return;
  lastDay=today;
  const groups=groupEvents(config.events,today);
  for(const section of ['upcoming','past']){
   const items=groups[section];
   document.getElementById(section+'-events').replaceChildren(...items.map(makeEventCard));
   document.getElementById(section+'-empty').hidden=items.length!==0;
  }
 }
 render();
 // Move an event to Past events even if the page stays open overnight.
 setInterval(render,30000);
 document.addEventListener('visibilitychange',render);
 window.addEventListener('pageshow',render);
}

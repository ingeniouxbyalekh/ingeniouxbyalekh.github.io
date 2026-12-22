const menu=document.querySelector('#menu'),nav=document.querySelector('#nav')
function toggle(open){
 menu.setAttribute('aria-expanded',String(open))
 nav.classList.toggle('open',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
const tabs=document.querySelectorAll('.tabs button')
tabs.forEach((button,index)=>button.onclick=()=>{
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)))
 document.querySelectorAll('.preview').forEach((p,j)=>p.style.display=index===j?'block':'none')
})
const amount=document.querySelector('#amount')
if(amount){
 const number=v=>v.toLocaleString('en-US')
 const update=()=>{
 const v=Number(amount.value),left=v-3500
 document.querySelector('#balance').textContent=number(v)
 document.querySelector('#result').textContent=left<0?number(-left)+' short':left===0?'Both payments covered exactly':number(left)+' left after both payments'
 amount.setAttribute('aria-valuetext',number(v))
 }
 amount.oninput=update
 update()
}

// Enable each channel only once the corresponding release is public.
const release={googlePlay:false,directApk:false}
const releaseBox=document.querySelector('#download')
if(releaseBox && (release.googlePlay||release.directApk)){
 const addLink=(url,label,direct)=>{
  const a=document.createElement('a')
  a.href=url
  a.textContent=label
  a.className='pill'+(direct?' direct':'')
  if(direct)a.download='DueOrbit.apk'
  releaseBox.append(a)
 }
 releaseBox.replaceChildren()
 if(release.googlePlay)addLink('https://play.google.com/store/apps/details?id=com.ingenioux.dueorbit','Download from Google Play',false)
 if(release.directApk)addLink('Storage/DueOrbit.apk','Direct APK download',true)
 document.querySelector('#availability').textContent='Version 1.1.40 · Android 10 or later'
}
const restart=document.querySelector('#restart')
if(restart){
 let spent=550,alerts=0
 const show=()=>{
  document.querySelector('#spent').textContent=spent.toLocaleString('en-US')
  document.querySelector('#gauge').value=Math.min(600,spent)
  document.querySelector('#status').textContent=spent<600?(600-spent)+' left this month':spent===600?'Monthly limit reached':(spent-600)+' over budget'
  document.querySelector('#simtext').textContent=alerts?'Alert '+alerts+' · You’ve reached a budget limit.':'No budget alerts yet'
 }
 document.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{
  spent+=Number(button.dataset.add)
  if(spent>=600)alerts++
  show()
 })
 restart.onclick=()=>{spent=550;alerts=0;show()}
}
const input=document.querySelector('#find')
if(input){
 const reset=document.querySelector('#reset')
 const sections=[...document.querySelectorAll('.copy section')]
 const links=[...document.querySelectorAll('aside a')]
 const fold=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const words=sections.map(s=>fold(s.innerText))
 const filter=()=>{
  const terms=fold(input.value).split(' ')
  let count=0
  sections.forEach((s,i)=>{
   const matches=terms.every(term=>words[i].includes(term))
   links[i].hidden=s.hidden=!matches
   if(matches)count++
  })
  reset.hidden=!input.value
  document.querySelector('#count').textContent=count?count+' of '+sections.length+' topics':'No matches. Try a shorter search.'
 }
 input.closest('.finder').hidden=false
 input.oninput=filter
 reset.onclick=()=>{input.value='';filter();input.focus()}
 window.addEventListener('hashchange',()=>{
  const topic=document.getElementById(location.hash.slice(1))
  if(topic?.hidden){input.value='';filter();topic.scrollIntoView()}
 })
 filter()
}

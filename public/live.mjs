import {safeToRefresh} from './pool.mjs'
// Picks up new versions on its own. When public/version.txt changes, the page
// reloads at the next calm moment: on the walk screen, with the album closed and
// no treasure hunt running, so a race or a meal is never cut off.
const notice=document.querySelector('#notice')
// Every 2 seconds on this computer; once a minute when hosted, to keep requests low.
const every=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?2000:60000
const read=()=>fetch('./version.txt',{cache:'no-store'}).then(r=>r.ok?r.text():null).catch(()=>null)
let first=await read(),pending=false
try{
  if(sessionStorage.getItem('wanwan-updated')){
    sessionStorage.removeItem('wanwan-updated')
    notice.textContent='✨ あたらしく なったよ'
    notice.hidden=false
    setTimeout(()=>notice.hidden=true,2400)
  }
}catch{}
let checking=false
setInterval(async()=>{
  if(checking||document.visibilityState!=='visible')return
  checking=true
  try{
    if(!pending){
      const now=await read()
      if(first===null)first=now
      else if(now!==null&&now!==first)pending=true
    }
    if(pending&&document.visibilityState==='visible'&&safeToRefresh()){
      try{sessionStorage.setItem('wanwan-updated','1')}catch{}
      location.reload()
    }
  }finally{
    checking=false
  }
},every)

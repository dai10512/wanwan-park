// Picks up new versions on its own. When public/version.txt changes, the page
// reloads at the next calm moment: on the walk screen, with the album closed and
// no treasure hunt running, so a race or a meal is never cut off.
const notice=document.querySelector('#notice')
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
const calm=()=>{
  const body=document.body.classList
  return body.contains('walking')&&!body.contains('guiding')&&!document.querySelector('#album').open&&document.visibilityState==='visible'
}
setInterval(async()=>{
  if(!pending){
    const now=await read()
    if(first===null)first=now
    else if(now!==null&&now!==first)pending=true
  }
  if(pending&&calm()){
    try{sessionStorage.setItem('wanwan-updated','1')}catch{}
    location.reload()
  }
},2000)

// On a touch screen the walk keeps its buttons in one place: the round button at the bottom right opens
// メニュー, ラジコン, たからさがし and the bone count above it, so the corners of the park stay clear.
// Only while walking on a touch screen; elsewhere (プール, ごはん, a keyboard) the buttons stay where they were.
const doc=document
const dial=doc.querySelector('#dial'),list=doc.querySelector('#dialList'),button=doc.querySelector('#dialButton'),badge=doc.querySelector('#dialBones')
const bones=doc.querySelector('#bones')
// Top of the stack first, nearest the thumb last.
const items=['#scrap','#bones','#menuButton','#rc','#guide'].map(q=>doc.querySelector(q))
const homes=[doc.querySelector('#top'),doc.querySelector('#walkPad')].map(parent=>({parent,children:[...parent.childNodes]}))
const touch=matchMedia('(any-pointer:coarse)')
let gathered=false
function setOpen(open){
  dial.classList.toggle('open',open)
  button.setAttribute('aria-expanded',String(open))
  button.setAttribute('aria-label',open?'とじる':'ボタンを ひらく')
}
function update(){
  const want=touch.matches&&doc.body.classList.contains('walking')
  if(want===gathered)return
  gathered=want
  if(want)list.append(...items)
  else{
    setOpen(false)
    for(const {parent,children} of homes)parent.append(...children)
  }
  doc.body.classList.toggle('dialed',want)
}
function copyBones(){badge.textContent=bones.textContent.replace(/[^0-9]/g,'')}
// While a hunt is on, 「さがすのを やめる」 stays out above the round button, so stopping is one tap.
const guide=doc.querySelector('#guide')
function copyHunt(){dial.classList.toggle('hunting',guide.textContent.includes('やめる'))}
button.addEventListener('click',()=>setOpen(!dial.classList.contains('open')))
// Picking something closes the stack; a tap anywhere else closes it too.
list.addEventListener('click',event=>{if(event.target.closest('button'))setOpen(false)})
doc.addEventListener('pointerdown',event=>{if(dial.classList.contains('open')&&!dial.contains(event.target))setOpen(false)},true)
// Escape closes it as well (a tablet with a keyboard) and puts the focus back on the round button.
doc.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!dial.classList.contains('open'))return
  setOpen(false)
  button.focus()
})
new MutationObserver(update).observe(doc.body,{attributes:true,attributeFilter:['class']})
new MutationObserver(copyBones).observe(bones,{childList:true,characterData:true,subtree:true})
new MutationObserver(copyHunt).observe(guide,{childList:true,characterData:true,subtree:true})
touch.addEventListener('change',update)
copyBones()
copyHunt()
update()

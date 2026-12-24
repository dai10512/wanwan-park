// おもちゃ: what the dog fetches. The ball is always there; the rest are printed at the beach from picked-up trash.
export const TOYS=[
  {id:'ball',icon:'🔴',name:'ボール',cost:0,build(g,{oval}){
    oval(g,0xff4829,0,0,0,.24,.24,.24)
    oval(g,0xffed67,0,0,0,.255,.09,.255)
  }},
  {id:'frisbee',icon:'🥏',name:'フリスビー',cost:5,flat:true,build(g,{oval,lathe}){
    oval(g,0x2fa8e8,0,0,0,.36,.07,.36)
    lathe(g,'torus',0xffffff,0,-.01,0,[.33,.045]).rotation.x=Math.PI/2
    oval(g,0xffd94a,0,.045,0,.14,.04,.14)
  }},
  {id:'donut',icon:'🍩',name:'ドーナツ',cost:5,build(g,{oval,lathe}){
    lathe(g,'torus',0xd9974f,0,-.03,0,[.2,.12]).rotation.x=Math.PI/2
    lathe(g,'torus',0xff86b3,0,.025,0,[.2,.105]).rotation.x=Math.PI/2
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9
      oval(g,[0xffffff,0xffe04a,0x59c9f0][i%3],.2*Math.cos(a),.13,.2*Math.sin(a),.03,.016,.018).rotation.y=a*2
    }
  }},
  {id:'fish',icon:'🐟',name:'おさかな',cost:5,build(g,{oval,lathe}){
    oval(g,0x2f9fe0,.03,0,0,.3,.2,.13)
    oval(g,0xa8e4fb,.08,-.07,0,.21,.12,.125)
    lathe(g,'cone',0xffb12e,-.33,0,0,[.17,.24,4]).rotation.z=-Math.PI/2
    lathe(g,'cone',0xffb12e,-.02,.2,0,[.1,.18,4])
    for(const s of [-1,1]){
      oval(g,0xffffff,.2,.05,s*.1,.05,.05,.03)
      oval(g,0x29334b,.215,.05,s*.123,.025,.028,.015)
    }
  }},
  {id:'duck',icon:'🐤',name:'アヒル',cost:10,build(g,{oval}){
    oval(g,0xffd83d,-.03,-.09,0,.3,.17,.21)
    oval(g,0xffd83d,-.28,.03,0,.1,.1,.09)
    oval(g,0xffd83d,.13,.17,0,.165,.16,.155)
    oval(g,0xff8b2b,.31,.14,0,.09,.035,.09)
    for(const s of [-1,1]){
      oval(g,0xf5bd1f,-.06,-.05,s*.19,.16,.1,.05)
      oval(g,0x29334b,.24,.21,s*.09,.024,.03,.02)
    }
  }},
  {id:'rocket',icon:'🚀',name:'ロケット',cost:10,build(g,{oval,lathe}){
    lathe(g,'cylinder',0xfff9ed,0,-.02,0,[.13,.16,.36,12])
    lathe(g,'cone',0xff5042,0,.27,0,[.135,.22,12])
    lathe(g,'cylinder',0x5f6f86,0,-.23,0,[.09,.12,.07,10])
    for(const s of [-1,1])oval(g,0x3db8ee,0,.05,s*.13,.065,.065,.035)
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3
      const fin=lathe(g,'cone',0xff5042,.17*Math.cos(a),-.16,.17*Math.sin(a),[.09,.22,4])
      fin.rotation.y=-a
    }
  }},
  {id:'dino',icon:'🦖',name:'きょうりゅう',cost:15,build(g,{oval,lathe}){
    oval(g,0x55bd5b,-.03,-.03,0,.2,.2,.15)
    oval(g,0xd8f0a4,.05,-.05,0,.14,.16,.125)
    oval(g,0x55bd5b,.13,.22,0,.17,.13,.125)
    oval(g,0x55bd5b,.24,.18,0,.11,.075,.1)
    oval(g,0x55bd5b,-.25,-.13,0,.16,.07,.075).rotation.z=-.35
    for(const s of [-1,1]){
      oval(g,0x3f9d49,-.01,-.22,s*.1,.09,.08,.065)
      oval(g,0x3f9d49,.17,.02,s*.13,.075,.03,.03)
      oval(g,0xffffff,.17,.28,s*.095,.04,.045,.03)
      oval(g,0x29334b,.185,.28,s*.12,.02,.026,.013)
    }
    for(const [x,y,tilt] of [[.02,.35,.25],[-.1,.23,.7],[-.21,.08,1.1],[-.3,-.05,1.2]])
      lathe(g,'cone',0xffa52e,x,y,0,[.055,.12,4]).rotation.z=tilt
  }}
]
const key='wanwan-park-toys-v1'
const find=id=>TOYS.find(toy=>toy.id===id)
let state={scrap:0,owned:[],using:'ball'}
try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v&&typeof v==='object'){
    if(Number.isSafeInteger(v.scrap)&&v.scrap>=0)state.scrap=v.scrap
    if(Array.isArray(v.owned))state.owned=TOYS.filter(toy=>toy.cost&&v.owned.includes(toy.id)).map(toy=>toy.id)
    if(state.owned.includes(v.using))state.using=v.using
  }
}catch{}
const label=()=>globalThis.document?.querySelector?.('#scrap')
export function refreshScrap(){const el=label();if(el)el.textContent='♻️ '+state.scrap}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  refreshScrap()
}
export const scrap=()=>state.scrap
export const using=()=>state.using
export const has=id=>id==='ball'||state.owned.includes(id)
export function gather(n=1){if(Number.isSafeInteger(n)&&n>0){state.scrap+=n;save()}return state.scrap}
export function use(id){if(!find(id)||!has(id))return false;state.using=id;save();return true}
// The material is spent and the toy is kept at the same moment, so closing the page mid-print loses nothing.
export function make(id){
  const toy=find(id)
  if(!toy||has(id)||state.scrap<toy.cost)return false
  state.scrap-=toy.cost
  state.owned.push(id)
  save()
  return true
}
// The smallest amount of material that still makes something new, or null when every toy is made.
export function nextCost(){
  const costs=TOYS.filter(toy=>!has(toy.id)).map(toy=>toy.cost)
  return costs.length?Math.min(...costs):null
}

// One panel for both places: at the printer it makes toys, anywhere else it picks which toy to throw.
export function toybox({atPrinter,onMake,onOpen}){
  const dialog=document.querySelector('#toybox')
  const list=document.querySelector('#toyList')
  const message=document.querySelector('#toyMessage')
  let index=0,asking=false,printing=false
  function button(text,handler){
    const control=document.createElement('button')
    control.textContent=text
    control.onclick=handler
    return control
  }
  function status(toy){
    if(state.using===toy.id)return 'つかってる'
    if(has(toy.id))return 'もってる'
    if(!printing)return 'うみで つくる'
    const short=toy.cost-state.scrap
    return short>0?'あと ♻️'+short:'♻️'+toy.cost
  }
  function draw(){
    document.querySelector('#toyTitle').textContent=printing?'3Dプリンター':'おもちゃばこ'
    document.querySelector('#toyScrap').textContent='♻️ '+state.scrap+'　'+(printing?'なにを つくる？':'どれで あそぶ？')
    list.replaceChildren()
    TOYS.forEach((toy,i)=>{
      const card=button('',()=>{index=i;asking=false;choose()})
      const icon=document.createElement('strong'),state=document.createElement('small')
      icon.textContent=toy.icon
      state.textContent=status(toy)
      card.append(icon,toy.name,state)
      card.className=has(toy.id)?'owned':''
      card.setAttribute('aria-current',String(i===index))
      const cell=document.createElement('li')
      cell.append(card)
      list.append(cell)
    })
    message.replaceChildren()
    if(!asking)return
    const toy=TOYS[index]
    message.append(toy.name+'を ♻️'+toy.cost+'で つくる？')
    const yes=button('つくる',choose)
    message.append(yes,button('やめる',back))
    yes.focus?.()
    message.scrollIntoView?.({block:'nearest'})
  }
  function choose(){
    const toy=TOYS[index]
    if(has(toy.id)){use(toy.id);draw();return}
    if(asking){
      asking=false
      if(make(toy.id)){dialog.close();onMake(toy)}
      return
    }
    asking=printing&&state.scrap>=toy.cost
    draw()
  }
  function back(){
    if(asking){asking=false;draw()}
    else dialog.close()
  }
  function open(){
    if(dialog.open)return
    onOpen()
    printing=atPrinter()
    asking=false
    // Start on something that can be made now, or on the toy in use.
    const ready=printing?TOYS.findIndex(toy=>!has(toy.id)&&toy.cost<=state.scrap):-1
    index=ready>=0?ready:TOYS.findIndex(toy=>toy.id===state.using)
    dialog.showModal()
    draw()
    dialog.focus?.()
  }
  document.addEventListener('keydown',event=>{
    if(!dialog.open||event.ctrlKey||event.altKey||event.metaKey)return
    const code=event.code,move={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[code]
    if(!move&&!['Escape','KeyO','Enter','Space'].includes(code))return
    if((code==='Enter'||code==='Space')&&event.target?.tagName==='BUTTON')return
    event.preventDefault()
    event.stopImmediatePropagation()
    if(event.repeat)return
    if(move){
      index=(index+move+TOYS.length)%TOYS.length
      asking=false
      draw()
    }else if(code==='Escape'||code==='KeyO')back()
    else choose()
  },true)
  dialog.addEventListener('cancel',event=>{
    if(asking){event.preventDefault();back()}
  })
  document.querySelector('#closeToys').onclick=()=>dialog.close()
  document.querySelector('#toys').onclick=open
  refreshScrap()
  return {open,get isOpen(){return !!dialog.open}}
}

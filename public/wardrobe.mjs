import * as T from './three.mjs'
import {bones,spend} from './wallet.mjs'
const dot=(g,c,x,y,z,w,h=w,d=w,{oval})=>oval(g,c,x,y,z,w,h,d)
export const CLOTHES=[
{id:'ribbon',name:'リボン',slot:'head',price:3,build(g,h){for(const s of [-1,1])dot(g,0xff6c9e,s*.19,.65,.64,.2,.13,.09,h);dot(g,0xffdc55,0,.65,.7,.09,.09,.09,h)}},
{id:'redcap',name:'あかいぼうし',slot:'head',price:5,build(g,h){dot(g,0xe84242,0,.78,0,.53,.18,.5,h);dot(g,0xff5146,.29,.68,.18,.43,.06,.28,h)}},
{id:'crown',name:'おうかん',slot:'head',price:20,build(g,h){dot(g,0xffc729,0,.8,0,.38,.19,.38,h);for(let i=0;i<6;i++){let a=i*Math.PI/3;dot(g,0xffdc45,.3*Math.cos(a),1,.3*Math.sin(a),.105,.21,.105,h)}}},
{id:'bandana',name:'バンダナ',slot:'neck',price:4,build(g,h){dot(g,0x31bada,.44,.29,.22,.27,.32,.07,h)}},
{id:'bowtie',name:'ちょうネクタイ',slot:'neck',price:6,build(g,h){for(const s of [-1,1])dot(g,0x273f8d,.47,.31,s*.18,.18,.11,.18,h);dot(g,0xffcf43,.49,.31,0,.08,.08,.08,h)}},
{id:'bell',name:'すずのくびわ',slot:'neck',price:8,build(g,h){dot(g,0xf3ae28,.34,.18,.52,.18,.18,.18,h)}},
{id:'tshirt',name:'ティーシャツ',slot:'body',price:8,build(g,h){dot(g,0x35b9e4,-.16,.08,0,.97,.52,.55,h)}},
{id:'raincoat',name:'かっぱ',slot:'body',price:10,build(g,h){dot(g,0xffd22c,-.16,.12,0,.98,.54,.56,h);dot(g,0xffd22c,.36,.58,0,.48,.22,.46,h)}},
{id:'sweater',name:'セーター',slot:'body',price:12,build(g,h){dot(g,0xd84445,-.16,.09,0,.97,.53,.56,h);for(const x of [-.42,.1])dot(g,0xfff4e2,x,.12,0,.065,.52,.56,h)}},
{id:'cape',name:'ヒーローマント',slot:'body',price:15,build(g,h){const o=dot(g,0xe74542,-.58,.49,0,.75,.07,.58,h);o.rotation.z=-.18}}
]
const key='wanwan-park-wardrobe-v1',slots=['head','body','neck']
const clean=()=>({owned:[],wearing:{head:null,body:null,neck:null}})
let state=clean()
try{const v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.owned)&&v.wearing&&typeof v.wearing==='object'){state.owned=[...new Set(v.owned.filter(id=>CLOTHES.some(c=>c.id===id)))];for(const slot of slots){const id=v.wearing[slot];state.wearing[slot]=state.owned.includes(id)&&CLOTHES.some(c=>c.id===id&&c.slot===slot)?id:null}}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
const mounted=[]
export const owned=()=>[...state.owned]
export const wearing=()=>({...state.wearing})
export const headEmpty=()=>!state.wearing.head
export function buy(id){const c=CLOTHES.find(x=>x.id===id);if(!c||state.owned.includes(id)||!spend(c.price))return false;state.owned.push(id);state.wearing[c.slot]=id;save();redress();return true}
export function wear(id){const c=CLOTHES.find(x=>x.id===id);if(!c||!state.owned.includes(id))return false;state.wearing[c.slot]=id;save();redress();return true}
export function remove(slot){if(!slots.includes(slot))return false;state.wearing[slot]=null;save();redress();return true}
export function dress(parts,helpers){const entry={parts,helpers,groups:{}};mounted.push(entry);build(entry);return entry}
function build(entry,outfit=state.wearing){
  for(const slot of slots){
    const current=entry.groups[slot]
    const id=outfit[slot]
    if(current?.userData.item===id)continue
    current?.removeFromParent()
    delete entry.groups[slot]
    const item=CLOTHES.find(c=>c.id===id)
    if(!item)continue
    const group=new T.Group()
    group.userData.item=id
    const parent=slot==='head'?entry.parts.head:entry.parts.dog
    parent.add(group)
    item.build(group,entry.helpers)
    entry.groups[slot]=group
  }
  if(entry.parts.prizeCrown)entry.parts.prizeCrown.visible=!outfit.head
}
function redress(){
  for(const entry of mounted)build(entry)
}
export function showPreview(entry,id){
  const item=CLOTHES.find(c=>c.id===id)
  build(entry,item?{...state.wearing,[item.slot]:id}:state.wearing)
}
export function closet({render,collect}){
  const dialog=document.querySelector('#closet')
  const tabs=document.querySelector('#slots')
  const cards=document.querySelector('#clothes')
  const message=document.querySelector('#closetMessage')
  const slotNames=['あたま','からだ','くび']
  let slot=0,index=0,confirm=false,entry

  const available=()=>CLOTHES.filter(item=>item.slot===slots[slot])
  function button(label,handler){
    const control=document.createElement('button')
    control.textContent=label
    control.onclick=handler
    return control
  }
  function status(item){
    if(state.wearing[item.slot]===item.id)return 'きてる'
    if(state.owned.includes(item.id))return 'もってる'
    const short=item.price-bones()
    return short>0?'あと 🦴'+short:'🦴'+item.price
  }
  function selectSlot(i){
    slot=i
    index=0
    confirm=false
    list()
  }
  function list(){
    document.querySelector('#closetBones').textContent='🦴 '+bones()
    tabs.replaceChildren()
    cards.replaceChildren()
    slotNames.forEach((name,i)=>{
      const tab=button(name,()=>selectSlot(i))
      tab.setAttribute('aria-current',String(i===slot))
      tabs.append(tab)
    })
    const clothes=available()
    clothes.forEach((item,i)=>{
      const card=button(item.name+'　'+status(item),()=>{
        index=i
        confirm=false
        action()
      })
      card.setAttribute('aria-current',String(i===index))
      const cell=document.createElement('li')
      cell.append(card)
      cards.append(cell)
    })
    const selected=clothes[index]
    if(entry?.parts)showPreview(entry,selected.id)
    message.replaceChildren()
    if(confirm){
      message.textContent=selected.name+'を 🦴'+selected.price+'で かう？'
      const yes=button('かう',action)
      message.append(yes,button('やめる',close))
      yes.focus?.()
    }else{
      message.textContent=''
    }
  }
  function action(){
    const item=available()[index]
    if(confirm){
      if(buy(item.id))collect('fashion')
      confirm=false
    }else if(state.wearing[item.slot]===item.id){
      remove(item.slot)
    }else if(state.owned.includes(item.id)){
      wear(item.id)
    }else{
      confirm=bones()>=item.price
    }
    list()
  }
  function close(){
    if(confirm){confirm=false;list()}
    else dialog.close()
  }
  function keydown(event){
    if(!dialog.open||event.ctrlKey||event.altKey||event.metaKey)return
    const key=event.code
    if(!['Escape','KeyK','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Enter','Space'].includes(key))return
    if((key==='Enter'||key==='Space')&&event.target?.tagName==='BUTTON')return
    event.preventDefault()
    event.stopImmediatePropagation()
    if(event.repeat)return
    if(key==='Escape'||key==='KeyK'){close();return}
    if(key==='ArrowUp'||key==='ArrowDown'){
      selectSlot((slot+(key==='ArrowDown'?1:slots.length-1))%slots.length)
    }else if(key==='ArrowLeft'||key==='ArrowRight'){
      const count=available().length
      index=(index+(key==='ArrowRight'?1:count-1))%count
      confirm=false
      list()
    }else action()
  }
  document.addEventListener('keydown',keydown,true)
  dialog.addEventListener('cancel',event=>{
    if(confirm){event.preventDefault();close()}
  })
  document.querySelector('#closeCloset').onclick=close
  document.querySelector('#dress').onclick=()=>{
    dialog.showModal()
    if(!entry)entry=render()
    list()
    dialog.focus?.()
  }
  return {get open(){return dialog.open},draw(t,dt){if(dialog.open)entry?.draw(t,dt)}}
}

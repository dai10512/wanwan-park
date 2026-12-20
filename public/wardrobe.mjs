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
function build(entry,preview){for(const g of Object.values(entry.groups))g.removeFromParent();entry.groups={};for(const slot of slots){const id=preview?.[slot]??state.wearing[slot],c=CLOTHES.find(x=>x.id===id);if(!c)continue;const g=new T.Group();(slot==='head'?entry.parts.head:entry.parts.dog).add(g);c.build(g,entry.helpers);entry.groups[slot]=g}}
function redress(){for(const m of mounted)build(m);globalThis.dispatchEvent?.(new Event('wardrobechange'))}
export function showPreview(entry,id){const c=CLOTHES.find(x=>x.id===id);build(entry,c?{...state.wearing,[c.slot]:id}:undefined)}
export function closet({render,collect}){const dialog=document.querySelector('#closet'),tabs=document.querySelector('#slots'),cards=document.querySelector('#clothes'),message=document.querySelector('#closetMessage');let slot=0,index=0,confirm=false,entry;
function list(){if(!dialog?.open)return;document.querySelector('#closetBones').textContent='🦴 '+bones();tabs.replaceChildren();cards.replaceChildren();slots.forEach((s,i)=>{const b=document.createElement('button');b.textContent=['あたま','からだ','くび'][i];b.setAttribute('aria-current',String(i===slot));b.onclick=()=>{slot=i;index=0;confirm=false;list()};tabs.append(b)});const available=CLOTHES.filter(c=>c.slot===slots[slot]);available.forEach((c,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=c.name+'　🦴'+c.price+'　'+(state.wearing[c.slot]===c.id?'きてる':state.owned.includes(c.id)?'もってる':bones()>=c.price?'かえる':'あと🦴'+(c.price-bones()));b.setAttribute('aria-current',String(i===index));b.onclick=()=>{if(index!==i)confirm=false;index=i;action()};li.append(b);cards.append(li)});const c=available[index];if(entry?.parts)showPreview(entry,c?.id);message.textContent=confirm?'🦴'+c.price+' で かう？ ':''
if(confirm){
  for(const [label,handler] of [['かう',action],['やめる',close]]){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=handler
    message.append(button)
  }
}}
function action(){const c=CLOTHES.filter(x=>x.slot===slots[slot])[index];if(!c)return;if(confirm){if(buy(c.id)){collect('fashion');confirm=false}list();return}if(state.wearing[c.slot]===c.id)remove(c.slot);else if(state.owned.includes(c.id))wear(c.id);else if(bones()>=c.price)confirm=true;list()}
function close(){if(confirm){confirm=false;list();return}dialog.close()}
function keydown(e){if(!dialog.open)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyK'){close();return}if(e.code==='ArrowUp'||e.code==='ArrowDown'){slot=(slot+(e.code==='ArrowDown'?1:2))%3;index=0;confirm=false;list()}else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){const n=CLOTHES.filter(c=>c.slot===slots[slot]).length;index=(index+(e.code==='ArrowRight'?1:n-1))%n;confirm=false;list()}else if(e.code==='Enter'||e.code==='Space')action()}
document.addEventListener('keydown',keydown,true);dialog.addEventListener('cancel',e=>{if(confirm){e.preventDefault();confirm=false;list()}});document.querySelector('#closeCloset').onclick=close;document.querySelector('#dress').onclick=()=>{dialog.showModal();if(!entry)entry=render();list()};return {get open(){return dialog.open},draw(t,dt){if(dialog.open)entry?.draw(t,dt)}}}

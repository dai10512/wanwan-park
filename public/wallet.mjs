export const PAY={poop:2,trash:1,beach:3,crew:5,treasure:3,race:[5,3,1],best:3,meal:1,mealsPerDay:3}
const key='wanwan-park-wallet-v1'
const fresh=()=>({bones:0,meals:{day:'',count:0}})
function valid(v){return v&&Number.isSafeInteger(v.bones)&&v.bones>=0&&v.meals&&typeof v.meals.day==='string'&&Number.isInteger(v.meals.count)&&v.meals.count>=0&&v.meals.count<=PAY.mealsPerDay}
let state=fresh()
try{const v=JSON.parse(localStorage.getItem(key));if(valid(v))state=v}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{};const el=globalThis.document?.querySelector?.('#bones');if(el){el.textContent='🦴 '+state.bones;el.classList.remove('bounce');void el.offsetWidth;el.classList.add('bounce')}}
export const bones=()=>state.bones
export function earn(n){if(Number.isSafeInteger(n)&&n>0){state.bones+=n;save()}return state.bones}
export function spend(n){if(!Number.isSafeInteger(n)||n<0||state.bones<n)return false;state.bones-=n;save();return true}
export function mealPaid(){const d=new Date(),day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');if(state.meals.day!==day)state.meals={day,count:0};if(state.meals.count>=PAY.mealsPerDay)return false;state.meals.count++;save();return true}
export function refreshBones(){const el=globalThis.document?.querySelector?.('#bones');if(el)el.textContent='🦴 '+state.bones}

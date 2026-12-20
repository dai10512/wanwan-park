import assert from 'node:assert/strict'
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
const w=await import('../public/wallet.mjs')
const d=await import('../public/wardrobe.mjs')
assert.equal(w.bones(),0)
assert.equal(w.spend(1),false)
assert.equal(w.earn(30),30)
assert.equal(w.spend(5),true)
assert.equal(w.bones(),25)
assert.equal(d.CLOTHES.length,10)
assert.equal(new Set(d.CLOTHES.map(c=>c.id)).size,10)
assert(d.buy('ribbon'))
assert.equal(d.wearing().head,'ribbon')
assert(!d.wear('redcap'))
assert(d.remove('head'))
assert(d.wear('ribbon'))
assert.deepEqual(JSON.parse(data.get('wanwan-park-wardrobe-v1')).owned,['ribbon'])
let paid=0
for(let i=0;i<5;i++)if(w.mealPaid())paid++
assert.equal(paid,3)
console.log('wallet and wardrobe OK')

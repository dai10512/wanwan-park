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
const walletKey='wanwan-park-wallet-v1',clothesKey='wanwan-park-wardrobe-v1'
const walletSaved=JSON.parse(data.get(walletKey))
assert.equal(walletSaved.bones,22)
walletSaved.meals.day='2000-01-01'
data.set(walletKey,JSON.stringify(walletSaved))
const nextDay=await import('../public/wallet.mjs?nextDay')
assert(nextDay.mealPaid())
assert.equal(JSON.parse(data.get(walletKey)).meals.count,1)

const {Group}=await import('../public/three.mjs')
const parts=()=>({head:new Group(),dog:new Group(),prizeCrown:new Group()})
const shape=(parent)=>{const g=new Group();parent.add(g);return g}
const helpers={oval:shape,mesh:shape}
const park=d.dress(parts(),helpers)
const preview=d.dress(parts(),helpers)
assert.equal(park.groups.head.parent,park.parts.head)
assert.equal(park.parts.prizeCrown.visible,false)
assert(d.remove('head'))
assert.equal(park.parts.prizeCrown.visible,true)
d.showPreview(preview,'redcap')
assert.equal(preview.parts.prizeCrown.visible,false)
assert.equal(park.parts.prizeCrown.visible,true)
assert.equal(d.wearing().head,null)
assert(d.buy('tshirt'))
assert.equal(park.groups.body.parent,park.parts.dog)

for(const [i,bad] of ['abc','null','{"bones":-5,"meals":{"day":"","count":0}}'].entries()){
  data.set(walletKey,bad)
  data.set(clothesKey,bad)
  const recovered=await import('../public/wallet.mjs?bad='+i)
  const clothes=await import('../public/wardrobe.mjs?bad='+i)
  assert.equal(recovered.bones(),0)
  assert.deepEqual(clothes.owned(),[])
}
console.log('wallet, preview, daily reset and saved-data recovery OK')

import {earn,PAY} from './wallet.mjs'
import * as T from './three.mjs'

const items=[
  ['flower','🌼','おひさまの はな','スタートの ちかく',-2.7,-3.6],
  ['acorn','🌰','どんぐり','ピンクの きの そば',7.7,5.5],
  ['bow','🎀','ももいろリボン','ボールの ひろば',-14,-3],
  ['mushroom','🍄','みずたま きのこ','ベンチの うしろ',-5,16],
  ['star','⭐','おほしさま','おくの きの した',15,16],
  ['fetch','🎾','とってきた！','ボールを なげて みよう'],
  ['food','🍖','まんぷく','おやつを 5こ あげよう'],
  ['pool','🏅','およげた！','プールで ゴールしよう'],
  ['fashion','👕','おしゃれ','ふくを かってみよう'],
  ['beach','🌊','うみが きれい','うみで ゴミを ぜんぶ ひろおう'],
  ['cafe','☕','カフェで ひとやすみ','うみの カフェに よろう'],
  ['toy','🖨️','ものづくり','うみの ゴミで おもちゃを つくろう'],
  ['crew','🌿','ビーチクリーン','うみで みんなと ゴミを ひろおう']
]
const key='wanwan-park-stickers-v1'
const found=new Set()
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved))for(const [id] of items)if(saved.includes(id))found.add(id)
}catch{}
const crownItems=items.slice(0,8).map(([id])=>id)
const crownEarned=()=>crownItems.every(id=>found.has(id))
const crowns=[]
export function crown(head,mesh,oval){
  const mount=new T.Group(),hat=new T.Group()
  head.add(mount)
  mount.add(hat)
  hat.position.set(-.04,.79,0)
  hat.rotation.z=.13
  mesh(hat,new T.CylinderGeometry(.33,.29,.17,8),0xffbc16,0,.015,0)
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,x=.265*Math.cos(a),z=.265*Math.sin(a)
    mesh(hat,new T.ConeGeometry(.14,.24,4),0xffda26,x,.18,z)
    oval(hat,0xff5946,x,.3,z,.041,.041,.041)
  }
  hat.visible=crownEarned()
  crowns.push(hat)
  return mount
}

function collectible(id,oval,mesh){
  const g=new T.Group()
  const dot=(color,x,y,z,r,h=r,d=r)=>oval(g,color,x,y,z,r,h,d)
  if(id==='flower'){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      dot(0xfffce4,.32*Math.cos(a),.32*Math.sin(a),0,.22,.22,.115)
    }
    dot(0xffbe14,0,0,.09,.28,.28,.145)
  }else if(id==='acorn'){
    dot(0xe48c3e,0,-.08,0,.33,.42,.33)
    dot(0x794333,0,.19,0,.392,.24,.392)
    dot(0x7e472b,.04,.43,0,.065,.15,.055).rotation.z=-.4
    dot(0x88d334,.23,.44,0,.18,.085,.09).rotation.z=.38
  }else if(id==='bow'){
    for(const s of [-1,1]){
      dot(0xff5289,.28*s,.08,0,.3,.27,.15).rotation.z=s*.4
      dot(0xe2376f,.16*s,-.2,0,.12,.29,.07).rotation.z=s*.5
    }
    dot(0xffb232,0,0,.13,.17)
  }else if(id==='mushroom'){
    dot(0xfff1cb,0,-.15,0,.24,.35,.24)
    dot(0xf04939,0,.14,0,.49,.36,.49)
    for(const s of [-1,1]){
      dot(0xfff4dc,s*.26,.19,.38,.094)
      dot(0x422641,s*.085,-.27,.21,.024,.052,.024)
    }
    dot(0xfff4dc,0,.38,.29,.1)
  }else{
    const shape=new T.Shape()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2?.26:.52
      shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
    }
    shape.closePath()
    mesh(g,new T.ExtrudeGeometry(shape,{depth:.12,bevelThickness:.04,bevelSize:.04,bevelSegments:2}),0xffc920,0,0,-.06)
  }
  return g
}

export function treasure({world,oval,mesh,reward}){
  const album=document.querySelector('#album'),open=document.querySelector('#book')
  const grid=document.querySelector('#stickers'),notice=document.querySelector('#notice')
  const guide=document.querySelector('#guide')
  const layer=new T.Group()
  world.add(layer)
  let target=null,timer
  const prizes=items.slice(0,5).map(([id,icon,name,hint,x,z])=>{
    const obj=collectible(id,oval,mesh)
    const p=new T.Vector3(x,0,z)
    const base=new T.Group()
    base.position.copy(p)
    base.add(obj)
    layer.add(base)
    const ring=mesh(base,new T.RingGeometry(.48,.57,28),0xffee88,0,.065,0)
    ring.rotation.x=-Math.PI/2
    for(let i=0;i<3;i++){
      const a=i*2.094
      oval(obj,0xfff7ae,.7*Math.sin(a),.66*Math.cos(a),0,.044,.108,.044)
    }
    return {id,p,base,obj}
  })
  // The reading sits above the letter, so a child who cannot read the alphabet yet can say the key.
  const readings={Z:'ぜっと',T:'てぃー'}
  function keyed(button,key,text){
    const cap=document.createElement('kbd')
    cap.textContent=key
    cap.dataset.yomi=readings[key]
    button.replaceChildren(cap,' '+text)
  }
  function refresh(){
    keyed(open,'Z','ずかん  '+found.size+' / '+items.length)
    grid.replaceChildren()
    for(const [id,icon,name,hint] of items){
      const tile=document.createElement('li')
      const badge=document.createElement('strong')
      badge.textContent=found.has(id)?icon:'？'
      tile.className=found.has(id)?'owned':''
      tile.append(badge,found.has(id)?name:hint)
      grid.append(tile)
    }
    for(const prize of prizes)prize.base.visible=!found.has(prize.id)
    document.querySelector('#prize').textContent=crownEarned()?'おうかんを もらったよ！':'たから5こと ボール・ごはん・プールで おうかん！'
    guide.hidden=prizes.every(p=>found.has(p.id))
    keyed(guide,'T',target?'さがすのを やめる':'たからさがし')
    document.body.classList.toggle('guiding',!!target)
    for(const hat of crowns)hat.visible=crownEarned()
  }
  function say(text){
    clearTimeout(timer)
    notice.textContent=text
    notice.hidden=false
    timer=setTimeout(()=>notice.hidden=true,2400)
  }
  function collect(id){
    if(found.has(id))return
    const hadCrown=crownEarned()
    found.add(id)
    try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
    const [,icon,name]=items.find(i=>i[0]===id)
    if(target?.id===id)target=null
    refresh()
    const newCrown=!hadCrown&&crownEarned()
    say(newCrown?'👑 おうかんを もらったよ！':icon+' '+name+'　＋1')
    if(newCrown&&id!=='food'&&id!=='pool')reward.finish()
  }
  function cancel(){
    target=null
    document.body.classList.remove('guiding')
    keyed(guide,'T','たからさがし')
  }
  open.onclick=()=>album.showModal()
  document.querySelector('#closeBook').onclick=()=>album.close()
  function bind(pos,start,stop){
    guide.onclick=()=>{
      if(target){cancel();stop();return}
      const nearest=prizes.filter(o=>o.base.visible).sort((a,b)=>pos.distanceTo(a.p)-pos.distanceTo(b.p))[0]
      if(!nearest||!start(nearest.p))return
      target=nearest
      document.body.classList.add('guiding')
      keyed(guide,'T','さがすのを やめる')
      // A phone has no ↑ key: there the ring (stick) is what walks.
      say(matchMedia('(any-pointer:coarse)').matches?'わっかを うえに ずらして ついていこう！':'↑ を おして ついていこう！')
    }
  }
  function update(t,pos,yaw,canFind){
    for(const item of prizes){
      if(!item.base.visible)continue
      item.obj.position.y=.87+.14*Math.sin(3*t+item.p.x)
      item.obj.rotation.y=yaw+.45*Math.sin(t*2)
      item.obj.rotation.z=.09*Math.sin(t*3)
      if(canFind&&pos.distanceTo(item.p)<1.35){
        collect(item.id)
        earn(PAY.treasure)
        say('✨ たからを みつけた！　🦴+'+PAY.treasure)
        reward.correct()
        return true
      }
    }
    return false
  }
  refresh()
  return {bind,cancel,update,collect,say,get target(){return target?.p??null},get paused(){return album.open||!!document.querySelector('#closet')?.open||!!document.querySelector('#toybox')?.open},
    show(visible){layer.visible=visible;if(!visible)cancel()}}
}

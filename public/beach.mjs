// うみ: the beach right behind the park with trash to pick up along the water and a small cafe.
import {earn,PAY} from './wallet.mjs'
import {shore,onShore} from './paths.mjs'
import * as T from './three.mjs'

const BATCH=5,REFILL=20
// Where the trash washes up (local x, z): along the wet sand, clear of the parasol and the cafe.
export const strand=[[-13,3.6],[-9.5,2.2],[-5.5,3.8],[-2,1.6],[1.5,3.4],[4.5,2.4],[9,3.7],[12.5,1.8],[14.5,3.2],[-11.5,.6],[3,.4],[10.5,.2]]

// Trash: a bottle, a can and a plastic bag. The students' pieces (crew.mjs) look the same.
export function litter(parent,kind,{oval,mesh}){
  const p=new T.Group()
  parent.add(p)
  if(kind===0){
    const b=mesh(p,new T.CylinderGeometry(.1,.1,.42,8),0x7fd1c4,0,.1,0)
    b.rotation.z=Math.PI/2
    const cap=mesh(p,new T.CylinderGeometry(.05,.06,.12,8),0x2563eb,.27,.1,0)
    cap.rotation.z=Math.PI/2
  }else if(kind===1){
    const can=mesh(p,new T.CylinderGeometry(.1,.1,.26,10),0xe23b3b,0,.1,0)
    can.rotation.x=Math.PI/2
    const top=mesh(p,new T.CylinderGeometry(.1,.1,.02,10),0xd1d5db,0,.1,.14)
    top.rotation.x=Math.PI/2
  }else{
    oval(p,0xfffaf0,0,.08,0,.32,.09,.26)
    oval(p,0xe5e7eb,.12,.13,.06,.15,.07,.12)
  }
  return p
}

export function beach({world,box,oval,mesh,shade,obstacles,say,reward,collect,gather=()=>{}}){
  const g=new T.Group()
  g.position.set(shore.x,0,shore.z)
  world.add(g)
  const at=(x,z)=>({x:shore.x+x,z:shore.z+z})
  const sand=0xf4dca3,wet=0xd9bd85,white=0xfffaf0,wood=0xb06c3c,leaf=0x3fa860
  // The sand starts where the park ends, so the lawn turns into the beach without a seam.
  box(g,sand,0,-.19,-7.5,140,.4,35)
  box(g,wet,0,.003,4.3,140,.01,2.2)
  for(let i=0;i<14;i++){
    const x=-60+i*9.5
    if(Math.abs(x)>27)oval(g,0xeccf8d,x,-1.4,-20-3*(i%3),7,4+1.5*(i%2),5)
  }
  // The sea: a flat sheet with lighter bands that roll toward the sand.
  box(g,0x23a5d4,0,.015,48,200,.02,86)
  box(g,0x5fd0e6,0,.02,7.5,200,.02,3)
  const waves=[0,1,2,3].map(i=>box(g,0x9be7f2,0,.03,10+i*7,200,.01,.35))
  const foam=box(g,white,0,.035,5.4,200,.012,.5)

  // Palms lean toward the sea.
  function palm(x,z,lean){
    const p=new T.Group()
    p.position.set(x,0,z)
    p.rotation.y=lean
    g.add(p)
    for(let i=0;i<6;i++){
      const s=mesh(p,new T.CylinderGeometry(.2-.015*i,.24-.015*i,.62,7),i%2?wood:0x9b5a30,.12*i*i*.12,.31+i*.58,0)
      s.rotation.z=-.05*i
    }
    for(let i=0;i<6;i++){
      const frond=new T.Group()
      frond.position.set(.55,3.55,0)
      frond.rotation.y=i*Math.PI/3
      p.add(frond)
      const blade=oval(frond,i%2?leaf:0x52bb6a,.95,-.2,0,1.05,.08,.32)
      blade.rotation.z=-.35
    }
    for(const s of [-1,1])oval(p,0x7a4a26,.5,3.35,s*.18,.16,.16,.16)
    shade(shore.x+x+.6,shore.z+z,1.3,1.1)
    obstacles.push({...at(x,z),r:.45,g:p})
  }
  palm(-14.5,-2.5,.2)
  palm(13.5,-4,2.9)
  palm(15,-8.5,2.6)
  palm(-3.5,-9.5,1.4)

  // A parasol and towel on the sand.
  const parasol=new T.Group()
  parasol.position.set(7,0,-1.2)
  g.add(parasol)
  mesh(parasol,new T.CylinderGeometry(.05,.05,2.4,6),white,0,1.2,0)
  for(let i=0;i<8;i++){
    const slice=mesh(parasol,new T.ConeGeometry(1.5,.6,8,1,false,i*Math.PI/4,Math.PI/4),i%2?white:0xff6f61,0,2.45,0)
    slice.material=slice.material.clone()
    slice.material.side=T.DoubleSide
  }
  box(parasol,0x41b6e6,.9,.02,.5,1.1,.02,1.9)
  for(const z of [-.5,0,.5])box(parasol,white,.9,.03,.5+z,1.1,.01,.12)
  shade(shore.x+7,shore.z-1.2,1.2,1.2)
  obstacles.push({...at(7,-1.2),r:.35,g:parasol})

  // The cafe faces the sea; stand on the yellow ring in front of the counter to stop by.
  const cafe=new T.Group()
  cafe.position.set(-8,0,-8)
  g.add(cafe)
  box(cafe,0xfff1d6,0,1.3,0,5,2.6,3.4)
  box(cafe,0x2e8fb0,0,2.72,0,5.5,.24,3.9)
  box(cafe,0x5a3a2e,0,1.05,1.71,1.3,2.1,.05)
  for(const s of [-1,1])box(cafe,0x9fe2f5,s*1.6,1.55,1.71,1,.9,.05)
  for(let i=0;i<8;i++){
    const stripe=box(cafe,i%2?white:0xff6f61,-2.19+i*.625,2.35,2.25,.625,.08,1.2)
    stripe.rotation.x=.42
  }
  box(cafe,wood,0,.55,2.35,3.4,1.1,.7)
  box(cafe,0xf7d7a8,0,1.13,2.35,3.6,.08,.84)
  const label=document.createElement('canvas')
  label.width=512;label.height=144
  const c=label.getContext('2d')
  c.fillStyle='#8a4b2a';c.strokeStyle='white';c.lineWidth=10
  c.beginPath();c.roundRect(8,8,496,128,60);c.fill();c.stroke()
  c.font='bold 76px sans-serif';c.fillStyle='white';c.textAlign='center'
  c.fillText('☕ カフェ',256,99)
  const map=new T.CanvasTexture(label)
  map.colorSpace=T.SRGBColorSpace
  const sign=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  sign.scale.set(3.5,1,1)
  sign.position.set(0,3.75,0)
  cafe.add(sign)
  shade(shore.x-8,shore.z-8,2.9,2)
  obstacles.push({...at(-8,-8.1),r:2.75,g:world},{...at(-9.6,-6),r:1.1,g:world},{...at(-6.4,-6),r:1.1,g:world})
  // Treats appear on the counter when you stop by: a cup for you, a bowl of milk for the dog.
  const treat=new T.Group()
  treat.visible=false
  cafe.add(treat)
  mesh(treat,new T.CylinderGeometry(.13,.1,.24,10),white,-.5,1.3,2.35)
  oval(treat,0x8a4b2a,-.5,1.42,2.35,.11,.02,.11)
  mesh(treat,new T.CylinderGeometry(.24,.18,.12,12),0x41b6e6,.5,1.23,2.35)
  oval(treat,white,.5,1.29,2.35,.2,.02,.2)
  const steam=[0,1,2].map(i=>oval(treat,white,-.5,1.6+i*.18,2.35,.05,.05,.05))
  for(const x of [-2.6,2.6]){
    const table=new T.Group()
    table.position.set(x,0,4.5)
    cafe.add(table)
    mesh(table,new T.CylinderGeometry(.55,.55,.07,14),white,0,.78,0)
    mesh(table,new T.CylinderGeometry(.06,.06,.78,6),0x6b7280,0,.39,0)
    mesh(table,new T.CylinderGeometry(.04,.04,2.2,6),white,0,1.1,0)
    mesh(table,new T.ConeGeometry(1.1,.45,8),x<0?0x41b6e6:0xffc94a,0,2.25,0)
    for(const s of [-1,1])box(table,wood,s*.85,.25,0,.42,.5,.42)
    obstacles.push({...at(-8+x,-3.5),r:.65,g:table})
  }
  const counterSpot=new T.Vector3(shore.x-8,0,shore.z-4.9)
  const hoop=mesh(world,new T.RingGeometry(.55,.7,32),0xffd537,counterSpot.x,.06,counterSpot.z)
  hoop.rotation.x=-Math.PI/2

  function piece(kind){
    const p=litter(g,kind,{oval,mesh})
    p.visible=false
    return {p,age:0}
  }
  const trash=Array.from({length:BATCH},(_,i)=>piece(i%3))
  let left=0,refill=0,welcomed=false,visited=false,treatTime=0
  function wash(){
    const spots=[...strand].sort(()=>Math.random()-.5).slice(0,BATCH)
    trash.forEach((item,i)=>{
      item.p.position.set(spots[i][0],0,spots[i][1])
      item.p.rotation.y=Math.random()*Math.PI*2
      item.p.visible=true
      item.age=0
    })
    left=BATCH
  }
  wash()
  // reach: how near trash must be to pick it up; longer with the tongs of the beach clean (crew.mjs).
  function update(t,dt,pos,canPick,reach=.95){
    // The welcome comes near the water; walking back into the park lets it come again.
    if(!onShore(pos.x,pos.z)&&pos.z<shore.z+shore.back-1)welcomed=false
    if(!welcomed&&onShore(pos.x,pos.z)&&pos.z>shore.z-14){
      welcomed=true
      say(left?'🌊 うみに ついた！ ゴミを ひろおう':'🌊 うみに ついた！')
    }
    for(const [i,w] of waves.entries())w.position.z=10+i*7-((t*1.2)%7)
    foam.position.z=5.4+.35*Math.sin(t*1.3)
    foam.scale.z=.5+.25*Math.sin(t*1.3+1)
    for(const item of trash){
      if(!item.p.visible)continue
      item.age+=dt
      item.p.scale.setScalar(Math.min(1,.2+item.age*2))
      item.p.position.y=.02*Math.sin(t*2+item.p.position.x)
      if(canPick&&Math.hypot(pos.x-shore.x-item.p.position.x,pos.z-shore.z-item.p.position.z)<reach){
        item.p.visible=false
        left--
        earn(PAY.trash)
        gather(1)
        reward.correct()
        if(left){
          say('✨ ひろった！ のこり '+left+'こ　🦴+'+PAY.trash+' ♻️+1')
        }else{
          earn(PAY.beach)
          collect('beach')
          reward.finish()
          say('🌊 うみが ぴかぴか！　🦴+'+(PAY.trash+PAY.beach))
          refill=REFILL
        }
      }
    }
    if(!left&&refill>0){
      refill-=dt
      if(refill<=0){
        wash()
        say('🌊 なみが ゴミを はこんできた…')
      }
    }
    const near=pos.distanceTo(counterSpot)<1.1
    if(near&&!visited&&canPick){
      visited=true
      treatTime=6
      treat.visible=true
      collect('cafe')
      reward.happy()
      say('☕ カフェで ひとやすみ。わんちゃんは ミルク！')
    }
    if(!near&&pos.distanceTo(counterSpot)>2.5)visited=false
    treatTime=Math.max(0,treatTime-dt)
    treat.visible=treatTime>0
    steam.forEach((s,i)=>{s.position.y=1.6+((t*.6+i/3)%1)*.5})
  }
  return {update,spot:counterSpot,get left(){return left},
    // World positions of the trash still on the sand, for the tests.
    get trash(){return trash.filter(o=>o.p.visible).map(o=>new T.Vector3(shore.x+o.p.position.x,0,shore.z+o.p.position.z))}}
}

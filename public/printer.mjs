// おもちゃこうぼう: a small free workshop between the park and the beach. Inside, trash goes into the 3D printer at the top,
// and a toy grows on the plate layer by layer.
import {shore,onShore} from './paths.mjs'
import {TOYS,scrap,nextCost,use} from './toys.mjs'
import * as T from './three.mjs'

const FEED=1.5,PRINT=5,SHOW=1.6
const PLATE=.86
// The workshop stands on the sand just past the park fence; its door faces the path from the park (-x).
export const shop={x:shore.x+10.5,z:shore.z-19,width:8,depth:6,door:1}
const WALL=3.1

// Toys are described with a few round shapes, so the same description builds the one in the dog's mouth and the printed one.
export function toyModel(toy,{oval,mesh}){
  const shapes={
    torus:([r,tube])=>new T.TorusGeometry(r,tube,8,20),
    cone:([r,h,sides])=>new T.ConeGeometry(r,h,sides),
    cylinder:([top,bottom,h,sides])=>new T.CylinderGeometry(top,bottom,h,sides)
  }
  const g=new T.Group()
  toy.build(g,{oval,lathe:(p,shape,color,x,y,z,size)=>mesh(p,shapes[shape](size),color,x,y,z)})
  return g
}

export function printer({world,box,oval,mesh,shade,obstacles,say,reward,collect,open,done}){
  const teal=0x1f9e9a,cream=0xfff5dc,dark=0x3a4658,yellow=0xffc93d,metal=0xc9d3dc
  const house=building({world,box,oval,mesh,shade,obstacles,colors:{teal,cream,dark}})
  const g=new T.Group()
  g.position.set(shop.x+shop.width/2-1.3,0,shop.z)
  // Against the back wall, the front facing the door where the child comes in.
  g.rotation.y=-Math.PI/2
  world.add(g)
  box(g,teal,0,.36,0,1.7,.72,1.3)
  box(g,cream,0,.36,.66,1.3,.4,.03)
  box(g,dark,0,.76,0,1.8,.08,1.4)
  box(g,metal,0,.83,0,1.15,.05,1)
  for(const s of [-1,1]){
    box(g,cream,s*.8,1.6,-.1,.14,1.65,.16)
    box(g,dark,s*.8,.1,.45,.2,.2,.2)
  }
  box(g,cream,0,2.45,-.1,1.8,.16,.3)
  // Three arrows chasing each other on the front say "used again".
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3
    const arrow=mesh(g,new T.ConeGeometry(.075,.14,3),0x2fa866,.13*Math.cos(a),.36+.13*Math.sin(a),.69)
    arrow.rotation.z=a
  }
  // Trash drops into the funnel; the spool beside it fills up with the material picked so far.
  const funnel=mesh(g,new T.CylinderGeometry(.36,.13,.4,10,1,true),yellow,-.35,2.72,-.1)
  funnel.material=funnel.material.clone()
  funnel.material.side=T.DoubleSide
  const spool=new T.Group()
  spool.position.set(.42,2.85,-.1)
  g.add(spool)
  for(const s of [-1,1])mesh(spool,new T.CylinderGeometry(.33,.33,.04,18),dark,0,0,s*.13).rotation.x=Math.PI/2
  const thread=mesh(spool,new T.CylinderGeometry(1,1,.21,18),0x49c7b0,0,0,0)
  thread.rotation.x=Math.PI/2
  box(spool,cream,0,0,0,.09,.09,.32)
  const bar=box(g,dark,0,2.2,-.1,1.5,.08,.1)
  const nozzle=new T.Group()
  g.add(nozzle)
  box(nozzle,0xff6f61,0,.12,0,.26,.24,.24)
  const tip=mesh(nozzle,new T.ConeGeometry(.07,.14,8),metal,0,-.06,0)
  tip.rotation.x=Math.PI
  const glow=oval(nozzle,0xffe27a,0,-.13,0,.035,.035,.035)
  const lamp=oval(g,0x49d17d,.62,.36,.69,.07,.07,.03)

  const {roof,sign}=house
  obstacles.push({x:g.position.x,z:g.position.z,r:.98,g})
  const spot=new T.Vector3(g.position.x-1.75,0,g.position.z)
  const hoop=mesh(world,new T.RingGeometry(.55,.7,32),0xffd537,spot.x,.06,spot.z)
  hoop.rotation.x=-Math.PI/2

  // Bits of trash that hop into the funnel before the print starts.
  const bits=[0x7fd1c4,0xe23b3b,0xfffaf0].map((color,i)=>{
    const bit=i===1?box(g,color,0,0,0,.16,.22,.16):oval(g,color,0,0,0,.12,.17,.12)
    bit.visible=false
    return bit
  })
  // Everything above this height is still to be printed.
  const cut=new T.Plane(new T.Vector3(0,-1,0),0)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let job=null,visited=false,nudge=0,inside=false,wasReady=nextCost()!==null&&scrap()>=nextCost()
  function start(toy){
    finish()
    const model=toyModel(toy,{oval,mesh})
    // As big as fits between the posts and under the nozzle.
    model.updateMatrixWorld(true)
    const bounds=new T.Box3().setFromObject(model),room=bounds.getSize(new T.Vector3())
    const size=Math.min(1.15/Math.max(room.x,room.z),1/room.y,2)
    const height=room.y*size
    model.scale.setScalar(size)
    model.position.set(0,PLATE-bounds.min.y*size,0)
    g.add(model)
    model.traverse(part=>{
      if(!part.material)return
      part.material=part.material.clone()
      part.material.side=T.DoubleSide
      part.material.clippingPlanes=[cut]
    })
    cut.constant=PLATE
    job={toy,model,size,height,age:0,ready:false}
    nudge=0
    say('🖨️ ゴミが おもちゃに かわるよ…')
  }
  function finish(){
    if(!job)return
    const {model,toy,ready}=job
    model.removeFromParent()
    model.traverse(part=>{part.geometry?.dispose?.();part.material?.dispose?.()})
    for(const bit of bits)bit.visible=false
    job=null
    if(!ready)use(toy.id)
  }
  function animate(t,dt){
    const still=reduced.matches
    const filled=Math.min(1,scrap()/15)
    thread.scale.set(.1+.2*filled,1,.1+.2*filled)
    let u=0,height=1
    if(job){
      job.age+=dt
      bits.forEach((bit,i)=>{
        const k=(job.age-i*.35)/.8
        bit.visible=k>0&&k<1
        if(!bit.visible)return
        bit.position.set(T.MathUtils.lerp(1.3,-.35,k),T.MathUtils.lerp(.3,2.75,k)+1.5*k*(1-k)*2,T.MathUtils.lerp(.7,-.1,k))
        bit.rotation.z=still?0:k*7
      })
      u=T.MathUtils.clamp((job.age-FEED)/PRINT,0,1)
      height=job.height
      cut.constant=PLATE+(u<1?height*u:10)
      if(u===1){
        const k=Math.min(1,(job.age-FEED-PRINT)/.5)
        const pop=still?0:Math.sin(Math.PI*k)
        job.model.scale.setScalar(job.size*(1+.16*pop))
        if(!still)job.model.rotation.y=(job.age-FEED-PRINT)*3
      }
      if(u===1&&!job.ready){
        job.ready=true
        use(job.toy.id)
        collect('toy')
        reward.finish()
        say(job.toy.icon+' '+job.toy.name+'が できた！ なげて みよう')
        done(job.toy)
      }
    }
    const working=!!job&&job.age>FEED&&u<1
    // The nozzle follows the layer that is being laid down, then rises out of the way.
    const goal=working?PLATE+height*u+.17:1.98
    nozzle.position.y=T.MathUtils.damp(nozzle.position.y||1.98,goal,working?14:5,dt)
    nozzle.position.x=working&&!still?.34*Math.sin(t*9):0
    nozzle.position.z=working&&!still?.2*Math.sin(t*5.3):0
    bar.position.y=nozzle.position.y+.17
    glow.visible=working
    if(working&&!still)spool.rotation.z-=dt*3
    const ready=nextCost()!==null&&scrap()>=nextCost()
    lamp.scale.setScalar(ready&&!job&&!still?.07+.025*Math.sin(t*6):.07)
    lamp.visible=ready||!!job
    sign.position.y=WALL+1.25+(ready&&!job&&!still?.12*Math.abs(Math.sin(t*3)):0)
    if(job&&job.age>FEED+PRINT+SHOW)finish()
  }
  function update(t,dt,pos,free){
    // Inside, the roof and the sign lift away so the camera can look in.
    const within=Math.abs(pos.x-shop.x)<shop.width/2&&Math.abs(pos.z-shop.z)<shop.depth/2
    roof.visible=sign.visible=!within
    if(within&&!inside&&free&&!job)say('🖨️ おもちゃこうぼうへ ようこそ！ プリンターは ただで つかえるよ')
    inside=within
    // Back in the park nobody watches: hand over the toy and stop.
    if(!onShore(pos.x,pos.z)){finish();visited=false;nudge=0;return}
    animate(t,dt)
    const need=nextCost(),ready=need!==null&&scrap()>=need
    // Tell the child once when there is enough, after the message about the picked trash has gone.
    if(ready&&!wasReady&&!job)nudge=2.5
    wasReady=ready
    if(nudge>0&&!job){
      nudge-=dt
      if(nudge<=0&&ready)say('🖨️ プリンターで おもちゃが つくれるよ！')
    }
    const away=pos.distanceTo(spot)
    if(away>2)visited=false
    if(away>=.9||visited||job||!free)return
    visited=true
    nudge=0
    if(ready)open()
    else if(need===null)say('🖨️ おもちゃを ぜんぶ つくったね！')
    else say('🖨️ ゴミを ひろうと つくれるよ　♻️'+scrap()+' / '+need)
  }
  const target=new T.Vector3(),eye=new T.Vector3()
  return {spot,start,update,
    near:pos=>!job&&pos.distanceTo(spot)<2,
    get printing(){return !!job},
    get progress(){return job?T.MathUtils.clamp((job.age-FEED)/PRINT,0,1):0},
    // A closer look while the toy grows, from inside the workshop beside the child so nobody stands in the way.
    look(camera){
      g.visible=true
      const far=Math.min(5.2,Math.max(4.6,2.5/camera.aspect))
      target.set(g.position.x,1.55,g.position.z)
      eye.set(target.x-far*.75,1.55+far*.42,target.z+far*.45)
      camera.position.copy(eye)
      camera.lookAt(target)
    }}
}
// The workshop: walls with a door, a roof that lifts away while the child is inside, and shelves of toys.
function building({world,box,oval,mesh,shade,obstacles,colors:{teal,cream,dark}}){
  const {width:W,depth:D,door}=shop
  const house=new T.Group()
  house.position.set(shop.x,0,shop.z)
  world.add(house)
  const plaster=0xfff1d6,glass=0x9fe2f5,wood=0xb06c3c
  box(house,0xe9c48f,0,.02,0,W-.2,.04,D-.2)
  for(let i=0;i<4;i++)box(house,i%2?0xd9b27c:0xe2bd88,-W/2+1+i*2,.045,0,1.9,.01,D-.4)
  // Each wall is its own group, so the camera can hide the one that stands in front of the child.
  function wall(points){
    const w=new T.Group()
    house.add(w)
    for(const [x,z] of points)obstacles.push({x:shop.x+x,z:shop.z+z,r:.4,g:w})
    return w
  }
  const along=(from,to,at,axis)=>{
    const out=[]
    for(let k=from;k<=to+1e-6;k+=.5)out.push(axis==='x'?[k,at]:[at,k])
    return out
  }
  const back=wall(along(-W/2,W/2,-D/2,'x'))
  box(back,plaster,0,WALL/2,-D/2,W,WALL,.2)
  const front=wall(along(-W/2,W/2,D/2,'x'))
  box(front,plaster,0,WALL/2,D/2,W,WALL,.2)
  const end=wall(along(-D/2,D/2,W/2,'z'))
  box(end,plaster,W/2,WALL/2,0,.2,WALL,D)
  for(const x of [-2,2])box(front,glass,x,1.7,D/2,1.4,1,.24)
  box(end,glass,W/2,1.7,-1.6,.24,1,1.2)
  // The door side: two pieces of wall, a beam over the doorway and a striped awning.
  const entry=wall([...along(-D/2,-door-.5,-W/2,'z'),...along(door+.5,D/2,-W/2,'z')])
  const piece=(D/2-door)
  for(const s of [-1,1])box(entry,plaster,-W/2,WALL/2,s*(door+piece/2),.2,WALL,piece)
  box(entry,plaster,-W/2,WALL-.25,0,.2,.5,door*2)
  for(const s of [-1,1])box(entry,wood,-W/2-.02,1.3,s*door,.26,2.6,.14)
  for(let i=0;i<6;i++){
    const stripe=box(entry,i%2?0xfffaf0:teal,-W/2-.55,2.75,-1.25+i*.5,1.1,.08,.5)
    stripe.rotation.z=-.42
  }
  // A shelf of toys along the back wall shows what the printer can make.
  for(const y of [.5,1.15,1.8])box(house,wood,-1.5,y,-D/2+.42,3.2,.08,.56)
  for(const s of [-1,1])box(house,wood,-1.5+s*1.6,1.1,-D/2+.42,.08,2.2,.56)
  for(const x of [-3,-2,-1,0])obstacles.push({x:shop.x+x,z:shop.z-D/2+.5,r:.45,g:world})
  TOYS.slice(0,4).forEach((toy,i)=>{
    const model=toyModel(toy,{oval,mesh})
    model.updateMatrixWorld(true)
    const bounds=new T.Box3().setFromObject(model),room=bounds.getSize(new T.Vector3())
    const size=Math.min(.5/Math.max(room.x,room.y,room.z,.01),1)
    model.scale.setScalar(size)
    model.position.set(-2.4+(i%2)*1.5+(i>1?.6:0),(i>1?1.19:.54)-bounds.min.y*size,-D/2+.42)
    house.add(model)
  })
  // A bin for the trash by the door.
  mesh(house,new T.CylinderGeometry(.32,.26,.7,12),0x2fa866,-W/2+.8,.35,-D/2+.7)
  obstacles.push({x:shop.x-W/2+.8,z:shop.z-D/2+.7,r:.4,g:world})
  shade(shop.x,shop.z,W/2+.4,D/2+.4)
  const roof=new T.Group()
  house.add(roof)
  box(roof,cream,0,WALL+.05,0,W+.6,.12,D+.6)
  box(roof,teal,0,WALL+.3,0,W+.9,.38,D+.9)
  box(roof,teal,0,WALL+.62,0,W-1.2,.3,D-1.2)
  const label=document.createElement('canvas')
  label.width=720;label.height=220
  const c=label.getContext('2d')
  c.fillStyle='#157a78';c.strokeStyle='white';c.lineWidth=10
  c.beginPath();c.roundRect(8,8,704,204,60);c.fill();c.stroke()
  c.fillStyle='white';c.textAlign='center'
  c.font='bold 78px sans-serif';c.fillText('おもちゃこうぼう',360,104)
  c.font='bold 50px sans-serif';c.fillText('3Dプリンター ・ ただ',360,178)
  const map=new T.CanvasTexture(label)
  map.colorSpace=T.SRGBColorSpace
  const sign=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  sign.scale.set(3.6,1.1,1)
  sign.position.set(-W/2,WALL+1.25,0)
  house.add(sign)
  return {roof,sign}
}
export const toyById=id=>TOYS.find(toy=>toy.id===id)??TOYS[0]

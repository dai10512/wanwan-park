// The 3D printer on the beach: trash goes in at the top, and a toy grows on the plate layer by layer.
import {shore} from './paths.mjs'
import {TOYS,scrap,nextCost,use} from './toys.mjs'
import * as T from './three.mjs'

const FEED=1.5,PRINT=5,SHOW=1.6
const PLATE=.86
const place={x:-2.9,z:.4}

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
  const g=new T.Group()
  g.position.set(shore.x+place.x,0,shore.z+place.z)
  // The front faces the land, where the child comes from.
  g.rotation.y=Math.PI
  world.add(g)
  const teal=0x1f9e9a,cream=0xfff5dc,dark=0x3a4658,yellow=0xffc93d,metal=0xc9d3dc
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

  const label=document.createElement('canvas')
  label.width=640;label.height=144
  const c=label.getContext('2d')
  c.fillStyle='#157a78';c.strokeStyle='white';c.lineWidth=10
  c.beginPath();c.roundRect(8,8,624,128,60);c.fill();c.stroke()
  c.font='bold 72px sans-serif';c.fillStyle='white';c.textAlign='center'
  c.fillText('3Dプリンター',320,98)
  const map=new T.CanvasTexture(label)
  map.colorSpace=T.SRGBColorSpace
  const sign=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  sign.scale.set(3.1,.7,1)
  g.add(sign)
  shade(g.position.x,g.position.z,.75,.6)
  obstacles.push({x:g.position.x,z:g.position.z,r:.98,g})
  const spot=new T.Vector3(g.position.x,0,g.position.z-1.75)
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
  let job=null,visited=false,nudge=0,wasReady=nextCost()!==null&&scrap()>=nextCost()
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
    sign.visible=!job
    sign.position.set(0,3.65+(ready&&!job&&!still?.12*Math.abs(Math.sin(t*3)):0),0)
    if(job&&job.age>FEED+PRINT+SHOW)finish()
  }
  function update(t,dt,pos,free){
    // Away from the beach nobody watches: hand over the toy and stop.
    if(pos.z<shore.z-40){finish();visited=false;nudge=0;return}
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
    // A closer look while the toy grows, from beside the child so nobody stands in the way.
    look(camera){
      g.visible=true
      const far=Math.max(4.6,2.5/camera.aspect)
      target.set(g.position.x,1.55,g.position.z)
      eye.set(target.x+far*.66,1.55+far*.42,target.z-far*.62)
      camera.position.copy(eye)
      camera.lookAt(target)
    }}
}
export const toyById=id=>TOYS.find(toy=>toy.id===id)??TOYS[0]

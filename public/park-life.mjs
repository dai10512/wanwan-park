import * as T from './three.mjs'

// A shared soft contact shadow keeps the low-poly silhouettes crisp.
export function contact(world){
  const alpha=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const r=Math.hypot((i%64-31.5)/32,(Math.floor(i/64)-31.5)/32)
    alpha.set([255,255,255,Math.round(255*(1-T.MathUtils.smoothstep(r,.18,1)))],i*4)
  }
  const map=new T.DataTexture(alpha,64,64)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map,color:0x315055,transparent:true,opacity:.32,depthWrite:false})
  const plane=new T.PlaneGeometry(1,1)
  plane.rotateX(-Math.PI/2)
  return (x,z,w,d)=>{
    const blob=new T.Mesh(plane,mat)
    blob.scale.set(w*2.9,1,d*2.9)
    blob.position.set(x,.039,z)
    world.add(blob)
    return blob
  }
}

export function parkLife(world,oval){
  const colors=[0xff9d28,0xfc6891,0x8473ff,0xffed49]
  const butterflies=colors.map((color,i)=>{
    const body=new T.Group()
    world.add(body)
    const wings=[-1,1].map(side=>{
      const hinge=new T.Group()
      body.add(hinge)
      oval(hinge,color,.105*side,0,-.06,.118,.028,.113)
      oval(hinge,color,.08*side,0,.072,.08,.023,.074)
      return hinge
    })
    oval(body,0x4e3942,0,0,0,.026,.025,.13)
    return {body,wings,x:[3.7,-4.2,10,-9][i],z:[-4,4,6,1][i]}
  })
  const prints=Array.from({length:12},()=>{
    const paw=new T.Group()
    world.add(paw)
    paw.visible=false
    oval(paw,0xffdc64,0,0,.04,.114,.012,.09)
    for(let i=-1;i<=1;i++)oval(paw,0xfff5be,.108*i,0,-.1+.04*Math.abs(i),.045,.014,.055)
    return paw
  })
  let index=0,wasLeading=false
  const last=new T.Vector3()
  return (t,leading,pup,pos)=>{
    for(const [i,{body,wings,x,z}] of butterflies.entries()){
      const a=t*.74+i*2
      body.position.set(x+Math.sin(a)*1.85,1.12+.26*Math.cos(a*3)+.12*Math.sin(t*5),z+Math.cos(2*a)*.91)
      body.rotation.y=Math.atan2(-Math.cos(a),Math.sin(2*a))
      wings[0].rotation.z=-.33-.68*Math.sin(t*17+i)
      wings[1].rotation.z=-wings[0].rotation.z
    }
    if(!leading||!wasLeading){
      if(wasLeading)for(const paw of prints)paw.visible=false
      last.copy(pup)
    }
    wasLeading=leading
    if(!leading)return
    if(last.distanceTo(pup)>.39){
      const paw=prints[index++%prints.length]
      paw.visible=true
      paw.position.copy(last)
      paw.position.y=.082
      paw.rotation.y=Math.atan2(last.x-pup.x,last.z-pup.z)
      paw.translateX(index%2?.105:-.105)
      last.copy(pup)
    }
    for(const paw of prints)if(paw.visible&&paw.position.distanceTo(pos)<.56)paw.visible=false
  }
}

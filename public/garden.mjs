import * as T from './three.mjs'

export function garden({box,oval,mesh,makeDog,world}){
  const yard=new T.Group()
  yard.position.set(12,.04,0)
  world.add(yard)
  const cream=0xfff5db
  // Doghouse with a pitched roof and a round-topped doorway.
  const house=new T.Group()
  world.add(house)
  house.position.set(7.6,0,-2)
  house.rotation.y=.32
  box(house,0xffbb58,0,.85,0,2.5,1.7,2)
  for(const side of [-1,1]){
    box(house,0xe2543b,side*.73,2,0,1.85,.19,2.4).rotation.z=-side*.55
    box(house,cream,side*1.12,.85,1,.14,1.7,.1)
  }
  mesh(house,new T.CylinderGeometry(1,1,2,3),0xffbb58,0,1.47,0).rotation.x=Math.PI/2
  box(house,0x583b3a,0,.44,1.02,1.22,.88,.05)
  oval(house,0x583b3a,0,.86,1.03,.61,.6,.05)
  const animate=makeDog(0,0xe48a33,0x994320,0xf04537,yard)
  const shadow=oval(yard,0x65b459,0,.015,0,1.1,.02,.68)
  const snack=new T.Group()
  yard.add(snack)
  const biscuit=0xf5a341
  box(snack,biscuit,0,0,0,.65,.22,.16)
  for(const s of [-1,1]) for(const y of [-.105,.105])
    oval(snack,biscuit,s*.32,y,0,.14,.14,.105)
  const heart=new T.Group()
  yard.add(heart)
  for(const s of [-1,1])
    oval(heart,0xff4062,s*.105,0,0,.17,.28,.105).rotation.z=-s*.68
  const spots=[[0,0],[2,.48],[-1.65,.76],[1.1,-.65],[-.95,-.4]]
  let index=0,age=2,pending=false
  const target=new T.Vector3()
  function reset(){
    pending=false
    age=2
    index=0
  }
  function draw(t,dt,camera){
    age+=dt
    if(pending&&age>=1.65){
      index=Math.min(index+1,spots.length-1)
      pending=false
    }
    const [x,z]=spots[index]
    const [nx,nz]=spots[(index+1)%spots.length]
    const progress=T.MathUtils.smoothstep(age,.95,1.65)
    const moving=age>.95&&age<1.65&&index<spots.length-1
    const hop=Math.sin(Math.PI*T.MathUtils.clamp((age-.27)/.46,0,1))
    const px=moving?T.MathUtils.lerp(x,nx,progress):x
    const pz=moving?T.MathUtils.lerp(z,nz,progress):z
    shadow.position.set(px,.015,pz)
    const {dog,head}=animate(10,moving?1.1:0,t,dt)
    dog.position.set(px,.59+.48*hop+(moving?.09*Math.abs(Math.sin(t*14)):0),pz)
    dog.rotation.y=moving?(nx>x?-.32:-Math.PI+.32):-1.12-.19*px
    head.rotation.y=moving?0:-.4
    head.rotation.z=.1*Math.sin(t*3)+hop*.15
    yard.worldToLocal(head.localToWorld(target.set(.79,-.17,0)))
    snack.visible=age<.5
    const u=Math.min(1,age*2)
    snack.position.set(0,.35,5).lerp(target,u)
    snack.position.y+=1.35*4*u*(1-u)
    snack.rotation.z=u*Math.PI*2
    heart.visible=age>=.5&&age<1.2
    heart.position.set(px,2.65+(age-.5)*.8,pz)
    heart.scale.setScalar(1.25*Math.sin(Math.PI*(age-.5)/.7))
    camera.position.set(0,4.8,11)
    camera.lookAt(0,1.12,0)
    return {yard,head}
  }
  return {group:yard,reset,draw,start(){age=0;pending=true},get elapsed(){return age},duration:1.65,scoreAt:.5,goal:spots.length}
}

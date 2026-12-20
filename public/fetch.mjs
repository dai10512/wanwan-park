import * as T from './three.mjs'

export function fetchGame({yard,animate,shadow,oval}){
  const ball=new T.Group()
  yard.add(ball)
  oval(ball,0xff4433,0,0,0,.29,.29,.29)
  oval(ball,0xffed83,0,0,0,.305,.105,.305)
  const shade=oval(yard,0x64ae56,0,.02,0,.29,.012,.24)
  const mouth=new T.Vector3()
  let age=3,side=-1,range=2.7
  function start(){
    age=0
    side*=-1
    range=2.55+Math.random()*.48
  }
  function draw(t,dt,camera){
    age+=dt
    const smooth=(a,b)=>T.MathUtils.smoothstep(age,a,b)
    const out=smooth(.16,1.05),back=smooth(1.38,2.35)
    const run=out-back
    const moving=(out>0&&out<1)||(back>0&&back<1)
    const {dog,head}=animate(10,moving?1.55:0,t,dt)
    const dip=smooth(.92,1.13)-smooth(1.16,1.4)
    dog.position.set(side*(range-1.25)*run,.59+(moving?.12*Math.abs(Math.sin(t*15)):0),.55-run)
    dog.rotation.y=-Math.PI/2+side*(1.58*smooth(0,.36)-2.85*smooth(1.16,1.58)+1.27*smooth(2.05,2.4))
    head.rotation.y=0
    head.rotation.z=-.8*dip+.04*Math.sin(t*4)
    shadow.position.set(dog.position.x,.015,dog.position.z)
    yard.worldToLocal(head.localToWorld(mouth.set(.86,-.25,0)))
    if(age<1.14){
      const u=Math.min(1,age/.85)
      const bounce=age<.65?1.8*4*(age/.65)*(1-age/.65):.29*Math.sin(Math.PI*Math.min(1,(age-.65)/.2))
      ball.position.set(side*range*u,.3+bounce,2.65-3.1*u)
      ball.position.lerp(mouth,smooth(.98,1.14))
      ball.rotation.z=-side*7*u
    }else{
      ball.position.copy(mouth).lerp(new T.Vector3(0,.3,2.65),smooth(2.4,2.7))
    }
    shade.position.set(ball.position.x,.02,ball.position.z)
    camera.position.set(0,4.8,11)
    camera.lookAt(0,1.12,0)
    return {yard,head}
  }
  return {draw,start,reset(){age=3},get elapsed(){return age},duration:2.75,scoreAt:2.35,goal:5}
}

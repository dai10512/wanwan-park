import {earn,PAY} from './wallet.mjs'
import * as T from './three.mjs'

export function cleanup({world,oval,nav,say,reward}){
  const piles=Array.from({length:2},()=>{
    const pile=new T.Group()
    world.add(pile)
    oval(pile,0x754026,0,.14,0,.34,.145,.31)
    oval(pile,0x93512c,.015,.29,0,.25,.135,.23)
    oval(pile,0xad6436,-.03,.424,0,.14,.12,.14)
    oval(pile,0xad6436,-.085,.51,0,.065,.11,.07).rotation.z=.65
    pile.visible=false
    return {pile,age:0}
  })
  let wait=45,pose=0
  function update(dt,pos,pup,angle,free){
    for(const item of piles){
      const {pile}=item
      if(!pile.visible)continue
      item.age+=dt
      if(item.age>=90){pile.visible=false;continue}
      if(pos.distanceTo(pile.position)<.9){
        pile.visible=false
        earn(PAY.poop)
        say('✨ きれいに なったよ！　🦴+'+PAY.poop)
        reward.correct()
      }else pile.scale.setScalar(Math.min(1,item.age*4,(90-item.age)/2))
    }
    wait-=dt
    if(!free){pose=0;return 0}
    if(wait>0&&pose===0)return 0
    const previous=pose
    pose+=dt
    if(previous<.8&&pose>=.8){
      const item=piles.find(o=>!o.pile.visible)
      if(item){
        const {pile}=item
        pile.position.copy(pup)
        for(const offset of [0,.75,-.75,1.57,-1.57,3.14]){
          const x=pup.x-.92*Math.cos(angle+offset),z=pup.z+.92*Math.sin(angle+offset)
          if(nav.clear(x,z)&&Math.hypot(pos.x-x,pos.z-z)>1){
            pile.position.set(x,0,z)
            break
          }
        }
        item.age=0
        pile.visible=true
        pile.scale.setScalar(.1)
        say('💩 ちかくを とおって ひろおう！')
      }
      wait=45
    }
    if(pose>=1.15)pose=0
    return Math.min(1,pose/.3,(1.15-pose)/.3)
  }
  return {update}
}

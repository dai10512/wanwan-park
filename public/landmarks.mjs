import * as T from './three.mjs'
import {gates} from './paths.mjs'
export function landmarks(world,box,oval,mesh){
  const signs=[]
  for(const [id,p] of Object.entries(gates)){
    const color={pool:'#007eb5',food:'#e97624',play:'#078260'}[id]
    const label=document.createElement('canvas')
    label.width=512;label.height=144
    const c=label.getContext('2d')
    c.fillStyle=color;c.strokeStyle='white';c.lineWidth=10
    c.beginPath();c.roundRect(8,8,496,128,60);c.fill();c.stroke()
    c.font='bold 76px sans-serif';c.fillStyle='white';c.textAlign='center'
    c.fillText({pool:'プール',food:'ごはん',play:'ボール'}[id],256,99)
    const map=new T.CanvasTexture(label)
    map.colorSpace=T.SRGBColorSpace
    const marker=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
    marker.scale.set(3.5,1,1);marker.position.copy(p);marker.position.y=3.2
    world.add(marker)
    signs.push(marker)
    const hoop=mesh(world,new T.RingGeometry(1.12,1.35,48),color,p.x,.06,p.z)
    hoop.rotation.x=-Math.PI/2
  }
  mesh(world,new T.CylinderGeometry(.7,.86,.39,16),0xf56941,12,.21,-1)
  oval(world,0x7c4224,12,.41,-1,.61,.14,.61)
  for(let i=0;i<3;i++)oval(world,[0xf84737,0x12a6e8,0xffb617][i],-13+i*.84,.42,-2,.42,.42,.42)
  return signs
}

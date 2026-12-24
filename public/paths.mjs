// Route both the child and the dog around solid objects in the same park.
import {Vector3} from './three.mjs'
export const gates={pool:new Vector3(0,0,-8.5),food:new Vector3(12,0,2)}
// The beach lies right behind the park (+z): walk out through the gap in the fence, or let the menu take you in one hop.
// Sand runs from the park side (back) to the water's edge (front, +z); the sea itself is not walkable.
export const shore={x:0,z:50,width:20,back:-25,edge:5}
// The opening in the park fence and the sandy path that leads through it to the beach.
export const beachGate={half:5,from:20,to:shore.z+shore.back}
export const onShore=(x,z)=>Math.abs(x-shore.x)<=shore.width&&z>=shore.z+shore.back&&z<=shore.z+shore.edge
export function navigation(obstacles){
  function clear(x,z){
    return (Math.abs(x)<=20&&Math.abs(z)<=20&&!(Math.abs(x)<13.2&&z< -9)||onShore(x,z)||
      Math.abs(x)<=beachGate.half&&z>=beachGate.from&&z<=beachGate.to)&&
      obstacles.every(o=>(x-o.x)**2+(z-o.z)**2>=o.r**2)
  }
  // Keep the unobstructed component of a diagonal drive along a fence or trunk.
  function drive(point,dx,dz){
    const x=point.x+dx,z=point.z+dz
    if(clear(x,z))point.set(x,0,z)
    else if(Math.abs(dx)>.001&&clear(x,point.z))point.x=x
    else if(Math.abs(dz)>.001&&clear(point.x,z))point.z=z
    else return false
    return true
  }
  function straight(a,b){
    const n=Math.ceil(a.distanceTo(b)*6)
    for(let j=1;j<=n;j++){
      const k=j/n
      if(!clear(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k))return false
    }
    return true
  }
  function route(a,b){
    if(straight(a,b))return [b.clone()]
    const nodes=[{p:a,link:null}],seen=new Set()
    for(const node of nodes){
      if(straight(node.p,b)){
        const path=[b.clone()]
        for(let n=node;n.link;n=n.link)path.unshift(n.p.clone())
        return path
      }
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const x=Math.round(node.p.x*2+dx)/2,z=Math.round(node.p.z*2+dz)/2
        const key=x*1000+z
        if(seen.has(key)||!clear(x,z))continue
        const p=new Vector3(x,0,z)
        if(!straight(node.p,p))continue
        nodes.push({p,link:node})
        seen.add(key)
      }
    }
    return []
  }
  function throwTo(pos,yaw){
    let best=pos.clone(),score=0
    for(let i=0;i<=16;i++)for(const sign of [1,-1]){
      const angle=yaw+sign*i*Math.PI/16
      for(let d=6;d>=1;d-=.5){
        const p=new Vector3(pos.x-d*Math.sin(angle),0,pos.z-d*Math.cos(angle))
        if(clear(p.x,p.z)&&straight(pos,p)){
          if(d-i*.25>score){best=p;score=d-i*.25}
          break
        }
      }
      if(score===6)return best
    }
    return best
  }
  return {route,clear,throwTo,drive}
}

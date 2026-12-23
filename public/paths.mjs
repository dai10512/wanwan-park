// Route both the child and the dog around solid objects in the same park.
import {Vector3} from './three.mjs'
export const gates={pool:new Vector3(0,0,-8.5),food:new Vector3(12,0,2)}
// The beach lies far past the park, out of sight, and the menu takes you there in one hop.
// Sand runs from the cafe (behind) to the water's edge (front, +z); the sea itself is not walkable.
export const shore={x:0,z:300,width:16,back:-10,edge:5}
export const onShore=(x,z)=>Math.abs(x-shore.x)<=shore.width&&z>=shore.z+shore.back&&z<=shore.z+shore.edge
export function navigation(obstacles){
  function clear(x,z){
    return (Math.abs(x)<=20&&Math.abs(z)<=20&&!(Math.abs(x)<13.2&&z< -9)||onShore(x,z))&&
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

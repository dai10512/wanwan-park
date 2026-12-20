// level 0 is the gentlest pace, 3 is the original one.
export function opponents(level=3){
  const base=.8+level*.12,spread=.3+level*.083
  return [0,1].map(()=>({speed:base+Math.random()*spread,distance:0}))
}
export function advance(rivals,dt){
  for(const rival of rivals) rival.distance=Math.min(20,rival.distance+rival.speed*dt)
}
export function place(rivals){
  return 1+rivals.filter(r=>r.distance>=20).length
}

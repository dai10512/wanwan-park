export function opponents(){
  return [0,1].map(()=>({speed:1.17+Math.random()*.55,distance:0}))
}
export function advance(rivals,dt){
  for(const rival of rivals) rival.distance=Math.min(20,rival.distance+rival.speed*dt)
}
export function place(rivals){
  return 1+rivals.filter(r=>r.distance>=20).length
}

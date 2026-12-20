// Time advances only while the child and dog are together in the park.
export function bedtime(){
  const strokeInterval=1.25
  let active=false,strokes=0,wait=0,near=false
  return {
    start(){active=true;strokes=0;wait=0;near=false},
    stop(){active=false;near=false;strokes=0;wait=0},
    tick(dt,settled){
      near=settled
      wait=Math.max(0,wait-dt)
    },
    stroke(){
      if(!active||!near||strokes>=3||wait>0)return false
      strokes++
      wait=strokeInterval
      return true
    },
    get strokeMotion(){return wait>0?Math.sin(Math.PI*wait/strokeInterval):0},
    get count(){return strokes},
    get nearby(){return near},
    get ready(){return active&&near&&strokes<3&&wait===0},
    get asleep(){return active&&strokes===3}
  }
}

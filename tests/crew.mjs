// The students' beach clean: they wait, pick together, sort, pose, go home and come back.
import assert from 'node:assert/strict'
import {Group,Vector3} from '../public/three.mjs'
globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})}),querySelector:()=>null}
const {beach}=await import('../public/beach.mjs')
const {crew,LONG,REACH,LINES,LINE,COUNT}=await import('../public/crew.mjs')
const {bones,PAY}=await import('../public/wallet.mjs')
const {shore,navigation}=await import('../public/paths.mjs')
const part=(p,x,y,z,w=1,h=1,d=1)=>{const o=new Group();o.position.set(x,y,z);o.scale.set(w,h,d);o.material={clone(){return {}}};p.add(o);return o}
const box=(p,c,...a)=>part(p,...a),oval=box,mesh=(p,geo,c,...a)=>part(p,...a)
const DT=1/30
let t=0
function setup(){
  const world=new Group(),obstacles=[],log={said:[],stickers:[],finished:0,scrap:0}
  const shared={world,box,oval,mesh,shade:()=>new Group(),obstacles,say:s=>log.said.push(s),collect:id=>log.stickers.push(id),
    reward:{correct(){},finish(){log.finished++},happy(){}}}
  beach(shared)
  const nav=navigation(obstacles)
  const team=crew({...shared,nav,gather:n=>log.scrap+=n})
  const pos=new Vector3(shore.x,0,shore.z-3)
  let closest=Infinity
  const run=(seconds,canPick=true)=>{
    for(let i=0;i<seconds/DT;i++){
      team.update(t+=DT,DT,pos,canPick)
      if(team.state==='rest')continue
      const people=team.people
      people.forEach((p,a)=>{
        assert(nav.clear(p.x,p.z),`person ${a} is inside something or in the sea (${team.state} ${p.x},${p.z})`)
        for(let b=a+1;b<people.length;b++)closest=Math.min(closest,p.distanceTo(people[b]))
      })
    }
  }
  const join=()=>{pos.copy(team.spot);run(.1);for(let i=0;i<LINES.length;i++){run(.7);team.next()}run(.1)}
  return {team,nav,log,pos,run,join,get closest(){return closest}}
}

// They wait as long as it takes; walking past far from the ring does not start anything.
{
  const {team,nav,log,pos,run}=setup()
  run(200)
  assert.equal(team.state,'gather')
  assert(nav.clear(team.spot.x,team.spot.z),'the ring can be reached')
  assert.equal(team.reach,undefined)
  pos.copy(team.spot)
  run(1,false)
  assert.equal(team.state,'gather','not while busy with something else')
  run(.1)
  assert.equal(team.state,'brief','first somebody explains')
  assert.equal(team.talk,LINES[0])
  assert(team.scene(1.6)&&team.scene(.5)&&team.lens)
  assert(!team.geared)
  assert(team.held&&!team.posing,'only turning while listening')
  team.next()
  assert.equal(team.talk,LINES[0],'a tap that is still under way skips nothing')
  run(1);team.next()
  assert.equal(team.talk,LINES[1])
  run(LINE*2+.5)
  assert.equal(team.state,'pick','the lines go on by themselves')
  assert.equal(team.talk,'')
  assert(!team.held,'free to walk again')
  assert.equal(team.scene(1.6),null)
  assert.match(team.board,/⏰ \d:\d\d/)
  assert(team.geared)
  assert.equal(team.reach,REACH)
  assert.match(log.said.at(-1),/トング/)
}

// Together to the end: one bonus, one photo, the tools go back, and it starts over.
for(let round=0;round<8;round++){
  const s=setup(),{team,log,pos,run,join}=s
  join()
  const before=bones(),[near]=team.trash
  pos.set(near.x,0,near.z-REACH+.1)
  if(!s.nav.clear(pos.x,pos.z))pos.copy(near)
  run(.1)
  assert(log.scrap>=1,'the tongs reach further')
  assert(bones()-before>=PAY.trash)
  pos.set(shore.x+3,0,shore.z-6)
  run(LONG.pick-1)
  const everybody=team.count
  assert(everybody>=15,'the students pick a lot: '+everybody)
  assert.equal(team.trash.length,0,'nothing is left at the end')
  const paid=bones()
  run(LONG.sort-1)
  assert.equal(team.state,'sort')
  team.people.forEach((p,i)=>assert(Math.hypot(p.x-team.spot.x,p.z-team.spot.z)<4.2,'back at the meeting place: '+i))
  run(40)
  assert.equal(team.state,'call','they wait for the child, however long it takes')
  assert.equal(bones(),paid)
  assert.match(team.board,/きてね/)
  assert.equal(team.lens,null)
  pos.copy(team.spot)
  run(.1,false)
  assert.equal(team.state,'call','not while busy with something else')
  run(.1)
  assert.equal(team.state,'photo')
  assert(team.lens&&team.held&&team.posing&&team.lined)
  let shots=0
  team.develop(()=>shots++)
  assert.equal(shots,0,'not before the countdown')
  assert.equal(bones(),paid)
  assert.equal(team.countdown,'3')
  run(1.1)
  assert.equal(team.countdown,'2')
  if(round===0){
    pos.z+=1.4;run(.1)
    assert.equal(team.state,'call','stepping out stops the countdown')
    pos.copy(team.spot);run(LONG.call+.1)
    assert.equal(team.countdown,'3')
    run(1.1)
  }
  run(COUNT-1.1)
  assert.equal(team.countdown,'')
  team.people.forEach((p,i)=>assert(p.distanceTo(pos)<4.2,'lined up with the child: '+i))
  assert.equal(bones()-paid,PAY.crew)
  assert.deepEqual(log.stickers,['crew'])
  for(let i=0;i<3;i++)team.develop(camera=>{assert(camera.isPerspectiveCamera);shots++})
  assert.equal(shots,1,'one picture')
  run(LONG.photo-COUNT+.2)
  assert.equal(team.state,'leave')
  assert(!team.geared,'the tools go back')
  assert(!team.held&&!team.posing)
  run(LONG.leave)
  assert.equal(team.state,'rest')
  assert.equal(bones()-paid,PAY.crew,'paid once')
  assert.equal(log.finished,1)
  run(LONG.rest)
  assert.equal(team.state,'gather')
  run(12)
  assert.equal(team.state,'gather','standing in the ring since the photo does not start the next one')
  team.people.forEach(p=>assert(p.distanceTo(team.spot)<4.2,'gathered again'))
  assert(s.closest>.6,'nobody walks through a friend: '+s.closest)
}

// Leaving halfway gives the tools back; the students finish on their own, and there is no bonus.
{
  const {team,pos,run}=setup()
  pos.copy(team.spot)
  run(1)
  pos.set(0,0,3)
  run(.1)
  assert.equal(team.state,'gather','leaving during the talk calls it off')
  assert.equal(team.talk,'')
}
{
  const {team,log,pos,run,join}=setup()
  join()
  const start=bones()
  pos.set(0,0,3)
  run(LONG.pick+LONG.sort+LONG.call+1)
  assert(!team.geared)
  assert.equal(team.state,'photo')
  assert.equal(bones(),start)
  assert.deepEqual(log.stickers,[])
  assert.equal(team.board,'')
}
// Leaving the beach while they wait for the photo: they take it without the child.
{
  const {team,log,pos,run,join}=setup()
  join()
  pos.set(shore.x+3,0,shore.z-6)
  run(LONG.pick+LONG.sort+10)
  assert.equal(team.state,'call')
  pos.set(0,0,3)
  run(.2)
  assert.equal(team.state,'photo')
  assert.deepEqual(log.stickers,[])
}
console.log('crew OK')

// みんなで ビーチクリーン: five students meet in front of the cafe, pick up trash along the water together,
// sort it, pose for a photo and say goodbye. Step into the green ring to get tongs and a bag and join them.
// Picking trash alone (beach.mjs) keeps working all the time, with or without them.
import {earn,PAY} from './wallet.mjs'
import {shore,onShore} from './paths.mjs'
import {litter} from './beach.mjs'
import * as T from './three.mjs'

// Seconds for each part. しゅうごう waits for the child, then A explains the plan (LINES). call is the shortest time to line up
// for the photo: with a child who joined in, they wait until the child is back in the ring.
// The photo starts with a countdown from COUNT.
export const COUNT=3
export const LONG={pick:180,sort:15,call:3,photo:COUNT+3,leave:10,rest:60}
export const REACH=1.6
// What A tells the child who just came. Each line moves on by itself, or with a tap (not in the first moment, so a tap still under way skips nothing).
export const LINES=[
  'きてくれて ありがとう！ これから みんなで ビーチクリーンを するよ',
  '3ぷんかん、みんなで ゴミを あつめよう！',
  'おわったら、また ここに しゅうごう してね。さいごに みんなで しゃしんを とるよ！'
]
export const LINE=6
const GAP=.9,PIECES=3
// All places are on the beach's own axes (x along the water, z toward the sea).
const ring=[-8,.9],station=[-8,-.6],lens=[-7.05,3.95],stage=[-9.4,-.1]
// Where the child looks first in the photo: between the phone and the lens, so both the friend with the phone and the sea are in view.
const smile=[-6.64,3]
// Each person: where they wait, where they go home, and who carries what. A bag carrier follows a partner with tongs.
const PEOPLE=[
  {name:'A',home:[-10.6,-1.4],exit:[-18.5,-6],hair:'tail',bag:.2,follows:1},
  {name:'B',home:[-9.3,-1.6],exit:[-18,-11],hair:'short',tongs:true,lane:[-17,-9]},
  {name:'C',home:[-8,-1.8],exit:[-2,-17],hair:'hat',tongs:true,bag:.2,lane:[-5,2]},
  {name:'D',home:[-6.7,-1.6],exit:[1.5,-15],hair:'crop',tongs:true,lane:[5.5,14]},
  {name:'E',home:[-5.4,-1.4],exit:[5,-12],hair:'glasses',bag:.26,follows:3}
]
const SKIN=[0xffc293,0xf3b488,0xffcfa3,0xd99a6c,0xf0b184],HAIR=[0x4a2c22,0x2f2430,0x6b392a,0x241f28,0x3a2a24]
const GREEN=0x2fa866,DARK=0x29334b,CREAM=0xfff5dc,METAL=0xc9d3dc,BAG=0xf1f7ee

// Tongs and a bag hang from the hand at the end of an arm (the arm points down its own -y).
export function tongs(arm,{box}){
  const g=new T.Group()
  g.position.set(0,-.44,.04)
  g.rotation.x=-.5
  arm.add(g)
  for(const s of [-1,1])box(g,METAL,s*.045,-.3,0,.035,.62,.05).rotation.z=s*.06
  box(g,GREEN,0,-.02,0,.13,.1,.08)
  return g
}
export function sack(arm,{oval},size=.2){
  const g=new T.Group()
  g.position.set(0,-.45,0)
  arm.add(g)
  oval(g,BAG,0,-size*1.15,0,size,size*1.2,size*.85)
  oval(g,GREEN,0,-.02,0,.06,.05,.06)
  return g
}

const clock=s=>{const n=Math.max(0,Math.ceil(s));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}

// The photo pose, for the students and the child: both hands up and one foot kicked up behind.
export function cheer(limbs,t,quiet=1){
  for(const {s,leg,arm} of limbs){
    leg.rotation.x=s===1?1.35:0
    arm.rotation.x=0
    arm.rotation.z=s*(2.65+.12*quiet*Math.sin(t*6))
  }
}

export function crew({world,box,oval,mesh,shade,nav,obstacles,say,reward,collect,gather=()=>{},calm=()=>false}){
  const g=new T.Group()
  g.position.set(shore.x,0,shore.z)
  world.add(g)
  const make={box,oval,mesh}
  const at=([x,z])=>new T.Vector3(shore.x+x,0,shore.z+z)

  // The meeting place stays on the beach: a sign, a box of tongs and a box of bags.
  const stand=new T.Group()
  stand.position.set(station[0],0,station[1])
  g.add(stand)
  for(const s of [-1,1]){
    box(stand,s<0?GREEN:0x41b6e6,s*.36,.2,0,.62,.4,.5)
    box(stand,DARK,s*.36,.41,0,.5,.02,.38)
  }
  for(let i=0;i<3;i++)box(stand,METAL,-.5+i*.14,.55,0,.04,.42,.05).rotation.z=.12*(i-1)
  oval(stand,BAG,.36,.46,0,.22,.12,.17)
  shade(shore.x+station[0],shore.z+station[1],.7,.45)
  obstacles.push({...{x:shore.x+station[0],z:shore.z+station[1]},r:.6,g:stand})
  const label=document.createElement('canvas')
  label.width=640;label.height=128
  const c=label.getContext('2d')
  c.fillStyle='#1f7a4a';c.strokeStyle='white';c.lineWidth=10
  c.beginPath();c.roundRect(8,8,624,112,54);c.fill();c.stroke()
  c.font='bold 60px sans-serif';c.fillStyle='white';c.textAlign='center'
  c.fillText('🌿 ビーチクリーン',320,85)
  const map=new T.CanvasTexture(label)
  map.colorSpace=T.SRGBColorSpace
  const sign=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  sign.scale.set(3,.6,1)
  sign.position.set(station[0],3.1,station[1])
  g.add(sign)
  const hoop=mesh(g,new T.RingGeometry(.6,.78,32),GREEN,ring[0],.065,ring[1])
  hoop.rotation.x=-Math.PI/2
  const spot=at(ring)

  // The bags, sorted beside the boxes, for everybody to see.
  const sorted=[0,1,2].map(kind=>{
    const s=new T.Group()
    s.position.set(station[0]+[-1.5,1.25,2][kind],0,station[1]+.1)
    g.add(s)
    oval(s,BAG,0,.26,0,.3,.28,.26)
    const top=litter(s,kind,{oval,mesh})
    top.position.y=.5
    s.visible=false
    return s
  })
  // The students: the same round parts as the child, a little taller, all in green.
  const crowd=new T.Group()
  world.add(crowd)
  const members=PEOPLE.map((who,i)=>{
    const p=new T.Group(),body=new T.Group(),limbs=[]
    crowd.add(p)
    p.add(body)
    const skin=SKIN[i],hair=HAIR[i]
    oval(body,GREEN,0,1,0,.39,.48,.29)
    oval(body,CREAM,0,1.12,.27,.12,.1,.03)
    oval(body,hair,0,1.76,-.055,.49,.52,.47)
    oval(body,skin,0,1.66,.13,.43,.42,.385)
    oval(body,hair,0,1.99,.13,.42,.17,.33)
    if(who.hair==='tail'){
      oval(body,0xffc93d,0,1.95,-.5,.1,.1,.08)
      oval(body,hair,0,1.65,-.62,.15,.36,.14)
    }else if(who.hair==='short'){
      for(const s of [-1,1])oval(body,hair,s*.4,1.56,.02,.13,.28,.24)
    }else if(who.hair==='hat'){
      oval(body,0xffe9b8,0,2.06,0,.5,.26,.48)
      oval(body,0xffe9b8,0,1.98,0,.74,.05,.74)
      for(const s of [-1,1])oval(body,hair,s*.36,1.4,-.12,.13,.36,.15)
    }else if(who.hair==='glasses'){
      for(const s of [-1,1]){
        const rim=mesh(body,new T.TorusGeometry(.105,.022,6,14),DARK,s*.17,1.69,.5)
        rim.rotation.y=s*.2
      }
      box(body,DARK,0,1.7,.53,.13,.025,.025)
    }
    for(const s of [-1,1]){
      oval(body,DARK,s*.165,1.69,.475,.042,.06,.04)
      oval(body,0xfa847a,s*.24,1.57,.44,.065,.03,.02)
      const leg=new T.Group(),arm=new T.Group()
      leg.position.set(s*.17,.69,0)
      arm.position.set(s*.38,1.23,0)
      body.add(leg,arm)
      oval(leg,DARK,0,-.27,0,.135,.34,.14)
      oval(leg,CREAM,0,-.57,.06,.15,.11,.22)
      oval(arm,GREEN,0,-.12,0,.13,.2,.14)
      oval(arm,skin,0,-.36,0,.105,.22,.11)
      limbs.push({s,leg,arm})
    }
    p.scale.setScalar(1.25)
    const bag=who.bag?sack(limbs[1].arm,make,who.bag):null
    const grip=who.tongs?tongs(limbs[0].arm,make):null
    p.position.copy(at(who.home))
    return {who,p,limbs,body,bag,grip,load:0,path:[],goal:null,item:null,wait:0,stride:i,shade:shade(p.position.x,p.position.z,.56,.4),moved:false}
  })

  // The photo is a selfie: everybody squeezes in around the child in the ring, and D, the one with long arms, steps forward from the end of the row, crouches and holds the phone out.
  const taker=members[3],phone=new T.Group()
  phone.position.set(0,-.52,.03)
  taker.limbs[0].arm.add(phone)
  box(phone,DARK,0,0,0,.2,.05,.36)
  box(phone,0x8fdcff,0,.03,0,.17,.01,.31)
  const flash=oval(phone,0xffffff,.05,.05,.12,.03,.03,.03)
  phone.visible=false
  // Without the child, A and B move up and close the gap.
  const POSE=[[-9.75,.7],[-8.88,.45],[-7.1,.4],[-5.95,1.7],[-6.25,.3]]
  let held=false,joined=false,snapped=false,taken=false
  // What the phone sees: everybody close together, a little from above, as at the end of an arm.
  const camera=new T.PerspectiveCamera(60,1.5,.1,400)
  camera.position.set(shore.x+lens[0],3.1,shore.z+lens[1])
  camera.lookAt(shore.x-7.55,1.45,shore.z+.7)
  const pose=i=>at([POSE[i][0]+(joined||i>1?0:.88),POSE[i][1]])

  // Trash for the students, apart from the five pieces in beach.mjs, so those keep their own count.
  const trash=members.filter(m=>m.who.lane).flatMap(owner=>Array.from({length:PIECES},(_,i)=>{
    const p=litter(g,i%3,{oval,mesh})
    p.visible=false
    return {p,owner,age:0,again:0}
  }))
  function wash(item){
    const [from,to]=item.owner.who.lane
    for(let i=0;i<12;i++){
      const x=from+Math.random()*(to-from),z=.7+Math.random()*3.3
      // Nothing lands right by the ring, or it is picked up in the moment the child takes the tools.
      if(Math.hypot(x-ring[0],z-ring[1])<REACH+1.2)continue
      if(trash.some(o=>o!==item&&o.p.visible&&Math.hypot(o.p.position.x-x,o.p.position.z-z)<1.3))continue
      if(!nav.clear(shore.x+x,shore.z+z))continue
      item.p.position.set(x,0,z)
      item.p.rotation.y=Math.random()*Math.PI*2
      item.p.visible=true
      item.age=0
      return
    }
    item.again=1
  }
  const place=item=>new T.Vector3(shore.x+item.p.position.x,0,shore.z+item.p.position.z)

  // stayed: the child still stands in the ring after the photo, and has to step out before the next clean starts.
  let state='gather',age=0,geared=false,stayed=false,count=0,reached=0,greeted=false,here=false
  let line=0,lineAge=0
  const waiting=()=>state==='gather'||state==='pick'&&!geared
  const calling=()=>state==='call'&&geared

  function goTo(m,goal){
    if(m.goal?.distanceTo(goal)<.05&&(m.path.length||m.p.position.distanceTo(goal)<.5))return
    if(!nav.clear(goal.x,goal.z))return
    m.goal=goal.clone()
    m.path=nav.route(m.p.position,goal)
  }
  function face(m,x,z,dt){
    const turn=Math.atan2(x-m.p.position.x,z-m.p.position.z)-m.p.rotation.y
    m.p.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*8)
  }
  const step=new T.Vector3()
  function advance(m,dt,speed){
    let left=speed*dt
    m.moved=false
    while(left>0&&m.path.length){
      const next=m.path[0]
      step.subVectors(next,m.p.position).setY(0)
      const far=step.length()
      if(far<.02){m.path.shift();continue}
      const go=Math.min(left,far)
      step.multiplyScalar(go/far)
      const x=m.p.position.x+step.x,z=m.p.position.z+step.z
      // Pushed aside by a friend, the straight line may be blocked now: look for the way again.
      if(!nav.clear(x,z)){m.path=nav.route(m.p.position,m.goal);break}
      face(m,next.x,next.z,dt)
      m.p.position.set(x,0,z)
      m.moved=true
      left-=go
    }
  }
  function shove(m,x,z){
    const p=m.p.position
    if(nav.clear(p.x+x,p.z+z))p.set(p.x+x,0,p.z+z)
  }
  // Nobody walks through anybody: people closer than GAP slide past each other, and everyone makes room for the child.
  function spread(pos,room){
    for(let n=0;n<3;n++)for(let i=0;i<members.length;i++){
      const a=members[i]
      for(let j=i+1;j<=members.length;j++){
        const b=members[j],other=b?b.p.position:pos
        let x=a.p.position.x-other.x,z=a.p.position.z-other.z
        const d=Math.hypot(x,z)
        if(d>=room)continue
        if(d<.01){x=1;z=0}else{x/=d;z/=d}
        const push=(room-d)*(b?.5:1)+.002,side=push*.35
        shove(a,x*push-z*side,z*push+x*side)
        if(b)shove(b,-x*push+z*side,-z*push-x*side)
      }
    }
  }

  function enter(next){
    state=next
    age=0
    for(const m of members){m.item=null;m.wait=0}
    if(next==='gather'){
      count=0
      greeted=false
      for(const m of members){
        m.p.position.copy(at(m.who.exit))
        m.goal=null
        m.path=[]
        m.load=0
      }
    }
    if(next==='brief'){line=0;lineAge=0}
    if(next==='pick')trash.forEach(wash)
    if(next==='sort'){
      for(const item of trash)item.p.visible=false
      if(here)say('⏰ しゅうごう！ ペットボトル・カン・ふくろに わけよう')
    }
    if(next==='call'&&geared)say('🤳 しゃしんを とるよ！ みどりの わに きてね')
    if(next==='photo'){
      snapped=taken=false
      stayed=true
    }
    if(next==='leave'){
      geared=false
      if(here)say('🌿 おつかれさま！ またね')
    }
  }
  // The shutter, at the end of the countdown.
  function snap(){
    snapped=true
    if(geared){
      earn(PAY.crew)
      collect('crew')
      reward.finish()
    }
    if(here)say('🤳 うみが ぴかぴか！'+(geared?'　🦴+'+PAY.crew:''))
  }
  function takeTools(){
    geared=true
    reward.happy()
    say('🌿 トングと ふくろを もったよ！'+(state==='pick'?'':' よーい スタート！'))
    if(state!=='pick')enter('pick')
  }
  function next(){
    if(state!=='brief'||lineAge<.6)return
    lineAge=0
    if(++line>=LINES.length)takeTools()
  }
  // The child picked something up (one of these pieces, or one of beach.mjs).
  function picked(){
    if(state==='pick')count++
    if(geared)reached=.45
  }

  function work(m,dt,t){
    if(m.who.follows!==undefined){
      const lead=members[m.who.follows]
      const goal=lead.item?place(lead.item):lead.p.position.clone()
      goal.x-=1.3
      goal.z=Math.max(goal.z-.8,shore.z-.4)
      if(lead.item||m.p.position.distanceTo(lead.p.position)>2.6)goTo(m,goal)
      advance(m,dt,1.9)
      if(!m.moved)face(m,lead.p.position.x,lead.p.position.z,dt)
      return
    }
    if(m.item&&!m.item.p.visible){m.item=null;m.wait=0;m.path=[]}
    if(!m.item){
      const mine=trash.filter(o=>o.owner===m&&o.p.visible)
      m.item=mine.sort((a,b)=>place(a).distanceTo(m.p.position)-place(b).distanceTo(m.p.position))[0]??null
      m.moved=false
      if(!m.item)return
      goTo(m,place(m.item))
    }
    const target=place(m.item)
    if(m.wait>0){
      m.moved=false
      face(m,target.x,target.z,dt)
      m.wait-=dt
      if(m.wait<=0){
        m.item.p.visible=false
        m.item.again=3
        m.item=null
        count++
        const keeper=m.bag?m:members.find(o=>members[o.who.follows]===m)
        keeper.load++
        if(here&&count%10===0)say('🌿 みんなで '+count+'こ！ いいちょうし！')
      }
    }else if(m.p.position.distanceTo(target)<1){
      m.wait=.9
      m.path=[]
    }else{
      goTo(m,target)
      advance(m,dt,1.9)
    }
  }

  function update(t,delta,pos,canPick){
    // A long pause (another tab) must not throw anybody across the sand.
    const dt=Math.min(delta,.1)
    here=onShore(pos.x,pos.z)
    age+=dt
    reached=Math.max(0,reached-dt)
    if(!here){
      geared=false
      greeted=false
      if(state==='brief')enter('gather')
    }
    const near=pos.distanceTo(spot)
    if(near>2)stayed=false
    if(near<1.1&&!stayed&&waiting()&&canPick){
      if(state==='gather')enter('brief')
      else takeTools()
    }
    else if(state==='gather'&&here&&near<4.5&&!greeted){
      greeted=true
      say('🌿 ビーチクリーンの しゅうごう ばしょだよ')
    }
    if(state==='brief'&&(lineAge+=dt)>=LINE)next()
    if(state==='call')joined=geared
    if(state==='photo'&&!snapped){
      // Stepping out during the countdown stops it: nobody is left out of the picture.
      if(geared&&near>1.3)enter('call')
      else if(age>=COUNT)snap()
    }
    // The child who joined in is never left out of the photo; leaving the beach gives the tools back and ends the wait.
    if(LONG[state]&&age>=LONG[state]&&!(calling()&&!(canPick&&near<.8)))enter({pick:'sort',sort:'call',call:'photo',photo:'leave',leave:'rest',rest:'gather'}[state])

    // In the ring the child stands still and only turns: while A explains, and from lining up to the photo.
    held=state==='brief'||geared&&canPick&&near<.8&&(state==='call'||state==='photo')

    // Far away in the park nobody can see them, so they are not drawn.
    crowd.visible=state!=='rest'&&pos.z>shore.z-42
    hoop.visible=waiting()||calling()||state==='brief'&&line===LINES.length-1
    const quiet=calm()?.3:1
    hoop.scale.setScalar(1+.06*quiet*Math.sin(t*3))
    const posing=state==='photo',lined=state==='call'||posing,done=state==='sort'&&age>LONG.sort-5||lined
    sorted.forEach(s=>s.visible=done)
    phone.visible=posing
    flash.scale.setScalar(posing&&age>COUNT-.1&&age<COUNT+.2?(calm()?.05:.12):.03)

    for(const [i,m] of members.entries()){
      if(state==='rest'){m.shade.visible=false;continue}
      if(state==='pick')work(m,dt,t)
      else{
        goTo(m,lined?pose(i):at(state==='leave'?m.who.exit:state==='brief'&&i===0?stage:m.who.home))
        // Wave first, then walk away.
        if(state==='leave'&&age<1.5){m.path=[];m.goal=null}
        advance(m,dt,state==='sort'?2.8:2.1)
        if(!m.moved){
          if(posing)face(m,shore.x+lens[0],shore.z+lens[1],dt)
          else if(here)face(m,pos.x,pos.z,dt)
          else face(m,m.p.position.x,shore.z+8,dt)
        }
      }
    }
    if(state!=='rest')spread(pos,lined?.8:GAP)

    for(const [i,m] of members.entries()){
      if(state==='rest')continue
      m.stride+=m.moved?dt*9:0
      const swing=m.moved?.55*quiet*Math.sin(m.stride):0
      const waving=state==='leave'&&age<1.5||state==='gather'&&!m.moved&&m===members[0]&&here&&near<6||state==='brief'&&!m.moved&&i===0&&line===0
      m.body.position.y=m.moved?.06*quiet*Math.abs(Math.sin(m.stride)):.012*Math.sin(3*t+m.stride)
      for(const {s,leg,arm} of m.limbs){
        leg.rotation.x=s*swing
        arm.rotation.x=-s*swing*.6
        arm.rotation.z=0
        arm.scale.y=1
        if(waving&&s===(m.who.tongs?1:-1)&&!(m.who.tongs&&m.bag&&!done)){
          arm.rotation.x=0
          arm.rotation.z=s*(2.5+.35*quiet*Math.sin(t*8+m.stride))
        }
      }
      if(state==='brief'&&!m.moved&&i===0&&line>0){
        // Talking with both hands.
        m.limbs.forEach(({s,arm})=>{
          arm.rotation.x=-1-.25*quiet*Math.sin(t*5+s)
          arm.rotation.z=s*.35
        })
      }
      m.body.rotation.z=0
      if(posing&&!m.moved){
        // Heads together: the ones on the outside lean toward the middle.
        m.body.rotation.z=(POSE[i][0]-lens[0])*.05
        cheer(m.limbs,t+i,quiet)
        if(m===taker){
          const {arm}=m.limbs[0]
          arm.rotation.x=-2.3
          arm.rotation.z=-.05
        }
      }
      if(m.wait>0){
        const bend=Math.sin(Math.PI*Math.min(1,m.wait/.9))
        m.limbs[0].arm.rotation.x=-.9*bend
        m.body.rotation.x=.3*bend
      }else m.body.rotation.x=0
      if(posing&&!m.moved){
        // Looking up at the phone; the one in front crouches so that nobody behind is hidden.
        m.body.rotation.x=-.14
        if(m===taker){
          m.body.position.y=-.48
          m.limbs[0].arm.scale.y=1.6
          for(const {s,leg} of m.limbs)leg.rotation.x=s*1.25
        }
      }
      if(m.grip)m.grip.visible=!lined
      if(m.bag){
        m.bag.visible=!done
        m.bag.scale.setScalar(1+Math.min(.5,m.load*.05))
      }
      // At the end of the walk home they wave from far away and are gone.
      const size=state==='leave'?Math.min(1,Math.max(.01,(LONG.leave-age)*2)):state==='gather'?Math.min(1,.01+age*2):1
      m.p.scale.setScalar(1.25*size)
      m.shade.visible=crowd.visible&&size>.5
      m.shade.position.set(m.p.position.x,.04,m.p.position.z)
    }

    for(const item of trash){
      if(!item.p.visible){
        // No new pieces near the end, so the beach is clean when they stop.
        if(state==='pick'&&age<LONG.pick-15&&(item.again-=dt)<=0)wash(item)
        continue
      }
      item.age+=dt
      item.p.scale.setScalar(Math.min(1,.2+item.age*2))
      if(state==='pick'&&canPick&&place(item).distanceTo(pos)<(geared?REACH:.95)){
        item.p.visible=false
        item.again=3
        earn(PAY.trash)
        gather(1)
        reward.correct()
        picked()
        say('✨ ひろった！ みんなで '+count+'こ　🦴+'+PAY.trash+' ♻️+1')
      }
    }
  }
  // Once per photo, at the shutter: draw(camera) keeps the picture. The phone itself is not in it.
  function develop(draw){
    if(state!=='photo'||!snapped||taken||!geared)return
    taken=true
    phone.visible=false
    draw(camera)
    phone.visible=true
  }
  // While A explains, the screen shows A and the friends over the child's shoulder. A tall screen steps back to keep them in.
  const eye=new T.Vector3(),look=at([-8.4,-.5]).setY(1.35),back=new T.Vector3(.1,1.5,5.3)
  function scene(aspect){
    if(state!=='brief')return null
    return {eye:eye.copy(back).multiplyScalar(Math.min(1.5,Math.max(1,.95/aspect))).add(look),look}
  }
  return {update,picked,spot,develop,next,scene,
    get state(){return state},
    get geared(){return geared},
    get count(){return count},
    // How far the child can pick from, and how far the arm with the tongs is stretched (0 to 1).
    get reach(){return geared?REACH:undefined},
    get stretch(){return Math.sin(Math.PI*reached/.45)},
    // The line A is saying now, and the number to call out before the photo.
    get talk(){return state==='brief'?LINES[line]:''},
    get countdown(){return here&&state==='photo'&&!snapped?String(Math.max(1,Math.ceil(COUNT-age))):''},
    // Where the child looks: at A while A explains, at the phone for the photo.
    get lens(){return state==='brief'?members[0].p.position.clone():held||state==='photo'&&geared?at(smile):null},
    // The child stays in the ring and only turns; posing: hands up for the photo; lined: the tools are put down.
    get held(){return held},
    get posing(){return state==='photo'&&held},
    get lined(){return state==='call'&&held||state==='photo'},
    // The line over the park while everybody is picking and sorting, and while they wait for the child.
    get board(){return here&&calling()?'🤳 みどりの わに きてね':here&&(state==='pick'||state==='sort')?'🌿 みんなで '+count+'こ'+(state==='pick'?'　⏰ '+clock(LONG.pick-age):''):''},
    // For the tests: where everybody stands and what is still on the sand.
    get people(){return members.map(m=>m.p.position.clone())},
    get trash(){return trash.filter(o=>o.p.visible).map(place)}}
}

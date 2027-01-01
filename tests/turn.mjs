// The 「よこに してね」 screen: the button only where the browser can turn the screen, and a refusal leaves it as it was.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setupTurn,UPRIGHT} from '../public/turn.mjs'

function park({fullscreen=true,lock}={}){
  const button={hidden:true,addEventListener(type,run){this.press=run}}
  const calls=[]
  const doc={fullscreenElement:null,querySelector:()=>button,documentElement:{},exitFullscreen:async()=>{calls.push('exit');doc.fullscreenElement=null}}
  if(fullscreen)doc.documentElement.requestFullscreen=async()=>{calls.push('full');doc.fullscreenElement=doc.documentElement}
  const screen={orientation:lock?{lock:async way=>{calls.push(way);await lock()}}:{}}
  return {button,calls,doc,screen}
}

// iPhone: no fullscreen, no lock.
let p=park({fullscreen:false})
assert.equal(setupTurn(p.doc,p.screen),false)
assert.equal(p.button.hidden,true)

// Android: fullscreen first, then sideways.
p=park({lock:async()=>{}})
assert.equal(setupTurn(p.doc,p.screen),true)
assert.equal(p.button.hidden,false)
await p.button.press()
assert.deepEqual(p.calls,['full','landscape'])

// Refused: fullscreen is given back and the button goes away.
p=park({lock:async()=>{throw new Error('refused')}})
setupTurn(p.doc,p.screen)
await p.button.press()
assert.deepEqual(p.calls,['full','landscape','exit'])
assert.equal(p.button.hidden,true)

// The game stops exactly when the screen is covered.
assert(readFileSync(new URL('../public/park.css',import.meta.url),'utf8').includes(`@media${UPRIGHT}{`),'park.css and turn.mjs must use the same query')
console.log('turn: ok')

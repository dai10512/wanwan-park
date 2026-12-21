// The menu module with a fake DOM: open, close, keys and the walk-only shortcut.
import assert from 'node:assert/strict'
import {setupMenu} from '../public/menu.mjs'

function target(){
  const handlers={}
  return {
    handlers,
    addEventListener(name,f){(handlers[name]??=[]).push(f)},
    fire(name,event){for(const f of handlers[name]??[])f(event)}
  }
}
const tiles=['pool','book','close'].map(name=>({name,offsetParent:{},focus(){doc.activeElement=this}}))
const clicked=[]
const menu=Object.assign(target(),{querySelectorAll:()=>tiles,open:false,showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({left:10,right:310,top:10,bottom:410})})
const opener=target(),closer=target(),win=target()
const classes=new Set(['walking'])
const doc={
  body:{classList:{contains:name=>classes.has(name)}},
  querySelector(q){
    if(q==='#menu')return menu
    if(q==='#menuButton')return opener
    if(q==='#closeMenu')return closer
    if(q==='dialog[open]')return menu.open?menu:null
    if(q==='#book'||q==='#dress')return {click:()=>clicked.push(q)}
    return null
  }
}
const control=setupMenu(doc,win)
const key=code=>{
  const e={code,repeat:false,prevented:false,stopped:false,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true}}
  win.fire('keydown',e)
  return e
}

opener.fire('click',{})
assert(control.isOpen,'the menu button opens the menu')
opener.fire('click',{})
assert(!control.isOpen,'pressing it again closes the menu')

let e=key('KeyM')
assert(control.isOpen&&e.prevented&&e.stopped,'M opens the menu on the walk')
e=key('ArrowUp')
assert(e.stopped&&control.isOpen,'arrows do not reach the dog while the menu is open')
assert.equal(doc.activeElement.name,'close','with nothing picked, up starts from the last tile')
doc.activeElement=null
key('ArrowDown')
assert.equal(doc.activeElement.name,'pool','the first arrow picks the first tile')
key('ArrowRight');key('ArrowDown')
assert.equal(doc.activeElement.name,'close')
assert.equal(doc.activeElement.name,'close','with nothing picked, up starts from the last tile')
doc.activeElement=null
key('ArrowDown')
assert.equal(doc.activeElement.name,'pool','arrows wrap around')
key('ArrowUp')
assert.equal(doc.activeElement.name,'close')
key('KeyZ')
assert(!control.isOpen&&clicked.at(-1)==='#book','Z opens the sticker book from the menu')
control.open()
key('KeyK')
assert(!control.isOpen&&clicked.at(-1)==='#dress','K opens the closet from the menu')
control.open()
e=key('Tab')
assert(!e.stopped,'Tab still moves between menu buttons')
e=key('Escape')
assert(!control.isOpen&&e.prevented&&e.stopped,'Escape closes the menu without leaving the race')

classes.delete('walking')
e=key('KeyM')
assert(!control.isOpen&&!e.stopped,'in the race M stays a letter to type')
classes.add('walking')

control.open()
menu.fire('click',{target:{closest:q=>q==='a,button'?{}:null}})
assert(!control.isOpen,'choosing a tile closes the menu')
control.open()
menu.fire('click',{target:menu,clientX:100,clientY:100})
assert(control.isOpen,'a tap on the menu padding keeps it open')
menu.fire('click',{target:menu,clientX:400,clientY:600})
assert(!control.isOpen,'a tap on the backdrop closes it')
control.open()
closer.fire('click',{})
assert(!control.isOpen,'とじる closes it')
console.log('menu ok')

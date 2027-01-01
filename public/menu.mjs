// The menu gathers places and things to open (プール・ごはん・おさんぽ・うみ, ずかん, きせかえ, おもちゃ),
// so the bottom of the screen keeps only the buttons for playing with the dog.
export function setupMenu(doc=document,target=globalThis){
  const menu=doc.querySelector('#menu')
  const opener=doc.querySelector('#menuButton')
  const close=()=>{if(menu.open)menu.close()}
  const open=()=>{if(!menu.open)menu.showModal()}
  opener.addEventListener('click',()=>menu.open?close():open())
  doc.querySelector('#closeMenu').addEventListener('click',close)
  menu.addEventListener('click',event=>{
    // A tap on the dimmed backdrop lands on the dialog itself, outside its box.
    if(event.target===menu){
      const r=menu.getBoundingClientRect()
      const inside=event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom
      if(!inside)close()
      return
    }
    // Picking a place or a setting closes the menu so the chosen screen shows at once.
    // The button's own handler has already run, so a dialog it opened stays open.
    if(event.target.closest?.('a,button'))close()
  })
  // Runs before the game's keys: while the menu is open, arrows and letters must not move the dog.
  target.addEventListener('keydown',event=>{
    if(menu.open){
      if(event.code==='Escape'){event.preventDefault();close()}
      // Arrows walk through the tiles, so the whole menu works without a mouse.
      const move={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.code]
      if(move){
        event.preventDefault()
        const tiles=[...menu.querySelectorAll('a,button')].filter(tile=>tile.offsetParent!==null)
        const at=tiles.indexOf(doc.activeElement)
        if(tiles.length)tiles[at<0?(move>0?0:tiles.length-1):(at+move+tiles.length)%tiles.length].focus()
      }
      const direct={KeyZ:'#book',KeyK:'#dress',KeyO:'#toys'}[event.code]
      if(direct&&!event.repeat&&doc.body.classList.contains('walking')){
        event.preventDefault()
        close()
        doc.querySelector(direct).click()
      }
      if(event.code!=='Tab')event.stopImmediatePropagation()
      return
    }
    if(event.code!=='KeyM'||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return
    // In the race, M can be the letter to type, so the shortcut only works on the walk.
    if(!doc.body.classList.contains('walking')||doc.querySelector('dialog[open]'))return
    event.preventDefault()
    event.stopImmediatePropagation()
    open()
  },true)
  return {open,close,get isOpen(){return menu.open}}
}
if(globalThis.document?.querySelector?.('#menu'))setupMenu()
// The round button that gathers the walk's buttons on a touch screen (dial.mjs).
if(globalThis.document?.querySelector?.('#dial'))import('./dial.mjs').catch(console.warn)
// The button that turns an Android phone sideways (turn.mjs).
if(globalThis.document?.querySelector?.('#turnButton'))import('./turn.mjs').catch(console.warn)

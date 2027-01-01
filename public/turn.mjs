// The park is played sideways on a phone: held upright, the browser's own buttons sit under the thumbs.
// park.css shows #turn over the park while a phone is upright, and pool.mjs stops the clock meanwhile.
// The same query as in park.css; tablets and computers are wide enough either way.
export const UPRIGHT='(pointer:coarse) and (orientation:portrait) and (max-width:600px)'

// Android can hide the browser's buttons and turn the screen itself, but only from a tap.
// iPhones have neither, so there the button stays away and the note about the Home Screen shows.
export function setupTurn(doc=document,screen=globalThis.screen){
  const button=doc.querySelector('#turnButton')
  const page=doc.documentElement
  const able=!!(page?.requestFullscreen&&screen?.orientation?.lock)
  button.hidden=!able
  button.addEventListener('click',async()=>{
    try{
      await page.requestFullscreen({navigationUI:'hide'})
      await screen.orientation.lock('landscape')
    }catch{
      // Refused: give the browser back as it was; turning the phone by hand still works.
      if(doc.fullscreenElement)await doc.exitFullscreen().catch(()=>{})
      button.hidden=true
    }
  })
  return able
}
if(globalThis.document?.querySelector?.('#turnButton'))setupTurn()

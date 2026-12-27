// The selfie at the end of the beach clean: one real picture of the park, taken from where the phone is.
const SIZE=[900,600],SECONDS=8
export function photo(renderer,resize){
  const card=document.querySelector('#photo'),paper=document.querySelector('#photoPaper'),day=document.querySelector('#photoDay')
  let timer
  function close(){
    clearTimeout(timer)
    card.hidden=true
  }
  card.onclick=close
  // Drawn on the game's own canvas and copied at once; the same frame then draws the park again, so nothing flickers.
  function take(world,camera){
    paper.width=SIZE[0]
    paper.height=SIZE[1]
    renderer.setSize(...SIZE,false)
    renderer.render(world,camera)
    paper.getContext('2d').drawImage(renderer.domElement,0,0,...SIZE)
    resize()
    const now=new Date()
    day.textContent=now.getFullYear()+'.'+(now.getMonth()+1)+'.'+now.getDate()
    card.hidden=false
    clearTimeout(timer)
    timer=setTimeout(close,SECONDS*1000)
  }
  return {take,close}
}

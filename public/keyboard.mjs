// MacBook JIS typing rows. Widths are relative to a letter key.
const rows=[
  ['1ぬ 2ふ 3あ 4う 5え 6お 7や 8ゆ 9よ 0わ -ほ ^へ ¥ー',['delete',1.5]],
  [['tab',1.25],'Qた Wて Eい Rす Tか Yん Uな Iに Oら Pせ @゛ [゜',['↵',1.25]],
  [['control',1.5],'Aち Sと Dし Fは Gき Hく Jま Kの Lり ;れ :け ]む',['',1]],
  [['shift',2],'Zつ Xさ Cそ Vひ Bこ Nみ Mも ,ね .る /め _ろ',['shift',1.5]],
  [['caps',1],['⌥',1],['⌘',1.25],['英数',1.25],['',3.5],['かな',1.25],['⌘',1.25],['fn',1],['←',1],['↑ ↓',1],['→',1]]
]
// A phone has no keys to press, so tapping a key on the screen types it: `type` gets the letter.
export function keyboard(board,type=()=>{}){
  const keys=new Map()
  for(const row of rows){
    const line=document.createElement('article')
    board.append(line)
    for(const item of row){
      const special=Array.isArray(item)
      for(const label of special?[item[0]]:item.split(' ')){
        const key=document.createElement('b')
        key.style.flexGrow=special?item[1]:1
        if(special){
          key.className='modifier'
          key.textContent=label
        }else{
          if(label[0]==='0'){
            const zero=document.createElement('span')
            zero.className='zero'
            zero.textContent='0'
            key.append(zero)
          }else key.textContent=label[0]
          const kana=document.createElement('small')
          kana.textContent=label[1]
          key.append(kana)
          if(/^[A-Z0-9]/.test(label)){
            keys.set(label[0],key)
            key.addEventListener('pointerdown',event=>{
              event.preventDefault()
              if(!event.button)type(label[0])
            })
          }
          if(/^[A-Z]/.test(label))key.className='letter'
        }
        line.append(key)
      }
    }
  }
  let active
  const timers=new Map()
  function clear(key){
    clearTimeout(timers.get(key))
    timers.delete(key)
    key.classList.remove('miss','hit')
  }
  function press(letter){
    const key=keys.get(letter)
    if(!key) return false
    const correct=key===active
    clear(key)
    void key.offsetWidth
    key.classList.add(correct?'hit':'miss')
    timers.set(key,setTimeout(()=>clear(key),correct?380:850))
    return correct
  }
  function highlight(letter){
    active?.classList.remove('target')
    active=keys.get(letter)
    if(active) clear(active)
    else timers.forEach((_,key)=>clear(key))
    active?.classList.add('target')
    board.setAttribute('aria-label',active?'つぎのキー '+letter:'日本語キーボード')
  }
  return {highlight,press}
}

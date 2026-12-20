// Short puppy bark: a breathy attack, rising pitch, then a nasal tail.
export function barkSamples(rate){
  const samples=new Float32Array(Math.round(rate*.265))
  let phase=0,peak=0
  const bell=x=>Math.exp(-x*x)
  for(let i=0;i<samples.length;i++){
    const t=i/rate
    const open=bell((t-.084)/.079)
    const pitch=240+236*bell((t-.065)/.064)-210*t
    const noise=Math.random()*2-1
    phase+=2*Math.PI*pitch*(1+.06*noise+.024*Math.sin(191*t))/rate
    let sound=0
    for(let h=1;h<=14;h++){
      const f=h*pitch
      const resonance=.22/h+bell((f-420-540*open)/300)
        +.58*bell((f-980-640*open)/380)+.16*bell((f-3200)/490)
      sound+=resonance*Math.sin(h*phase+.32*h*h)
    }
    const envelope=Math.min(1,t/.009)*Math.exp(-Math.max(0,t-.086)*18)*Math.min(1,(.265-t)/.04)
    samples[i]=envelope*(sound+noise*(.055+.45*Math.exp(-t*90)))
    peak=Math.max(peak,Math.abs(samples[i]))
  }
  return samples.map(v=>v/peak)
}

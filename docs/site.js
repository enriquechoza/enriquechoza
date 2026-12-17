const mode=document.querySelector('#night')
const moon=mode.innerHTML
function toggleSky(){
  night=!night
  document.body.classList.toggle('night',night)
  mode.setAttribute('aria-pressed',night)
  mode.innerHTML=night?'<svg viewBox="0 0 24 24"><path d="M11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4zM3 3h3v3H3zM18 18h3v3h-3zM3 18h3v3H3zM18 3h3v3h-3zM9 6h6v2h3v8h-3v2H9v-2H6V8h3z"/></svg>':moon
  scene.setAttribute('aria-label','A pixel art traveler looks out across a mountain lake '+(night?'under the stars.':'at sunset.'))
  draw()
}
mode.onclick=toggleSky
const clock=document.querySelector('time')
function tick(){
  const now=new Date()
  clock.dateTime=now.toISOString()
  clock.textContent='MX · '+now.toLocaleTimeString('en-US',{timeZone:'America/Monterrey',hour:'2-digit',minute:'2-digit'})
}
tick()
setInterval(tick,10000)

// A quiet pentatonic loop generated only after a click.
const sound=document.querySelector('#sound')
let audio,timer
sound.onclick=()=>{
  if(audio){
    clearInterval(timer)
    audio.close()
    audio=null
  }else{
    audio=new AudioContext()
    const notes=[0,7,12,14,16,14,7,4,-3,4,9,12,16,19,14,7]
    let step=0
    function play(){
      const t=audio.currentTime
      for(const shift of step%4===0?[-12,0]:[0]){
        const wave=audio.createOscillator(),amp=audio.createGain()
        wave.frequency.value=220*2**((notes[step]+shift)/12)
        amp.gain.setValueAtTime(0,t)
        amp.gain.linearRampToValueAtTime(.045,t+.08)
        amp.gain.exponentialRampToValueAtTime(.0001,t+3)
        wave.connect(amp).connect(audio.destination)
        wave.start(t);wave.stop(t+3)
      }
      step=(step+1)%notes.length
    }
    play();timer=setInterval(play,540)
  }
  sound.lastChild.textContent=audio?'Sound on':'Sound off'
  sound.setAttribute('aria-pressed',Boolean(audio))
}


// A little place to come home to at the end of the trail.
function drawCabin(){
  c=document.querySelector('#cabin').getContext('2d')
  const ink='#191936', light='#ffcb76', timber='#c66044'
  seed=512
  oval(69,34,22,22,'#ffb17f')
  for(const [x,h] of [[17,42],[27,54],[88,49],[98,32],[7,23]])pine(x,67,h,ink,'#504066')
  rect(5,66,101,2,ink)
  rect(17,68,75,1,ink)
  rect(31,69,52,2,ink)
  rect(65,23,7,18,ink)
  rect(64,22,9,3,ink)
  rect(32,43,48,23,ink)
  rect(34,46,27,20,timber)
  rect(63,46,15,20,'#803f49')
  for(let i=0;i<7;i++)rect(34,46+i*3,27,1,'#a34436')
  for(let j=0;j<21;j++){
    rect(47-j,24+j,24+2*j,3,ink)
    rect(50+j,26+j,17,1,j%3?'#bd4535':'#f86a3b')
    if(j>3)rect(47-j+4,26+j,j*2-6,1,timber)
  }
  rect(43,38,8,6,ink);rect(45,39,4,4,light)
  rect(43,51,10,15,ink);rect(45,53,6,13,'#664058')
  rect(49,59,1,1,light)
  for(const x of [35,54,67]){
    rect(x,51,7,9,ink)
    rect(x+1,52,5,7,light)
    rect(x+3,52,1,7,ink);rect(x,55,7,1,ink)
  }
  for(let i=0;i<4;i++)rect(42-i*3,67+i*3,12+i,1,'#b56951')
}
drawCabin()

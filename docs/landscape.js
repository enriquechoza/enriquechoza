const scene=document.querySelector('#scene')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let night=false, layers=[], W,H,c,seed
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
}
function oval(x,y,r,h,color){
  for(let i=-h;i<=h;i++){
    const d=Math.round(Math.sqrt(1-i*i/h/h)*r)
    rect(x-d,y+i,2*d+1,1,color)
  }
}
function plane(){
  const el=document.createElement('canvas')
  el.width=W;el.height=H;scene.append(el)
  layers.push(el);c=el.getContext('2d')
}
function cloud(x,y,s){
  const tones=night?['#5b568d','#45497c','#363e72']:['#fff6db','#ffe5c2','#ffc1ab']
  for(let i=0;i<19;i++){
    const t=rand()*2-1,r=Math.ceil(s*(.09+rand()*.21)*(1-.6*Math.abs(t)))
    const X=x+t*s,Y=y-r*.45
    oval(X,Y,r*1.34,r,tones[0])
    oval(X+1,Y+2,r*1.4,r-1,tones[1])
    oval(X+2,Y+4,r*1.5,Math.max(1,r-2),tones[2])
  }
  for(let i=0;i<18;i++)rect(x+s*(rand()*2.6-1.4),y+rand()*s*.14,s*rand()*.53,1,tones[i%3])
}
function pine(x,y,h,color,lit){
  rect(x,y-h,Math.max(1,h*.036),h,color)
  for(let i=1;i<h*.92;i++){
    const n=i/h
    const r=(.008+n*.25)*h*(.44+((i*6/h)%1)*.47)*(.7+rand()*.45)
    rect(x-r,y-h+i,2*r,1,color)
    if(lit && rand()>.48)rect(x-r,y-h+i,r*.38,1,lit)
    if(h>24 && rand()>.65)rect(x+r,y-h+i,1,2,color)
  }
}
// Interpolate a skyline and layer increasingly fine irregularities over the slopes.
function ridge(points,base,light,shade,rough,trees=0){
  const line=[]
  for(let x=0;x<W;x++){
    const t=x/W*(points.length-1),k=Math.floor(t)
    line[x]=H*(points[k]+(points[k+1]-points[k])*(t-k))
  }
  for(let step=32;step>=1;step/=2){
    let a=rand()-.5,b=rand()-.5
    for(let x=0;x<W;x++){
      if(x%step===0){a=b;b=rand()-.5}
      line[x]+=(a+(b-a)*(x%step)/step)*Math.pow(step,.72)*rough
    }
  }
  for(let x=0;x<W;x++){
    const y=Math.round(line[x])
    rect(x,y,1,H,base)
    const slope=(line[Math.min(W-1,x+4)]-line[Math.max(x-4,0)])*(x<W/2?1:-1)
    const depth=Math.max(0,slope*1.7+rand()*3)
    rect(x,y,1,depth,light)
    for(let i=0;i<depth;i+=2)if(rand()>.45)rect(x,y+depth+i*1.5,1,rand()*3,light)
    if(slope<-2)rect(x,y,1,-slope*2,shade)
    if(trees && rand()>.42)pine(x,y+2,2+rand()*trees,base)
  }
}
const traveler=[
'     kkkkkk',
'    kdddddkk',
'   kddkkddddk',
'   kkdddddkkk',
'  kddkkkkddkk',
'   ksssskkdk',
'   ksksskkk',
'   kssssoorr',
'    kooooorrk',
'   koorrrrrkkk',
'   krrokbbbbbk',
'  koorkbtttttbk',
'  korbkbtbbbttk',
'  krrbkbbbbbbbk',
'  krrbkbtttttbk',
'   kskbtttbttbk',
'   kkkbbbbbbbk',
'   kddkkkkkkk',
'   kdddkdddk',
'  kdddk kddk',
'  kddk  kddk',
'  kkkk  kkkk',
' kbbbk  kbbbk',
'kkkkkk kkkkkk']
function hiker(x,y,z){
  const palette={k:'#161431',d:'#363054',s:'#ffb172',o:'#ff9b37',r:'#ef472b',b:'#762f35',t:'#ce6132'}
  traveler.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(palette[ch])rect(x+(i-7)*z,y+(j-traveler.length)*z,z,z,palette[ch])
  }))
  for(let i=0;i<16*z;i++)rect(x+4*z+i,y-16*z+Math.sin(i/z*.44)*z-i*.21,1,2*z,i<5*z?'#d93429':'#ff542c')
}
function draw(){
  seed=9123
  const scale=Math.max(1.7,scene.clientHeight/295,scene.clientWidth/550)
  W=Math.round(scene.clientWidth/scale);H=Math.round(scene.clientHeight/scale)
  const phone=W/H<.8
  scene.replaceChildren();layers=[]
  plane()
  const sky=c.createLinearGradient(0,0,0,H*.7)
  const colors=night?['#111532','#303567','#67589a','#bd7398']:['#87b9ee','#ffd4be','#ffb18d','#ff865f']
  colors.forEach((v,i)=>sky.addColorStop([0,.58,.8,1][i],v))
  rect(0,0,W,H,sky)
  if(night)for(let i=0;i<W;i++){
    const x=rand()*W,y=rand()*H*.58
    if(y<H*.12 || (y<H*(phone?.485:.45) && x>W*.12 && x<W*.88))continue
    rect(x,y,1,1,'#ffffdbab')
    if(i%26===0){rect(x-1,y,3,1,'#fff7dc');rect(x,y-1,1,3,'#fff7dc')}
  }
  seed=8492
  const sx=W*.49,sy=H*(phone?.606:.582),r=Math.round(H*.087)
  for(let j=6;j>0;j--)oval(sx,sy,r+j*5,r+j*5,night?'#c7deff09':'#ffeb9e18')
  oval(sx,sy,r,r,night?'#e1f6ff':'#fff9ce')
  plane()
  for(const [x,y,size] of [[.01,.2,.15],[.94,.155,.12],[.84,.19,.04],[.1,.39,.1],[.98,.41,.16],[.3,.53,.06],[.64,.49,.04],[.08,.54,.21],[.87,.56,.16]]){
    cloud(x*W,y*H,size*Math.min(W,H*1.7))
  }
  for(let j=0;j<50;j++)rect(rand()*W,(.52+rand()*.14)*H,rand()*W*.09,1,night?'#c28dbd77':'#ffe3af96')
  for(const [x,y,s] of [[.25,.47,2],[.28,.45,1],[.305,.48,1],[.69,.42,2],[.73,.4,1]]){
    if(phone && y<.45)continue
    const X=x*W,Y=(y+(phone?.055:0))*H
    rect(X,Y,s,1,'#423453');rect(X-s,Y-1,s,1,'#423453');rect(X+s,Y-1,s,1,'#423453')
  }
  plane()
  const mountain=(pts,day,dusk,rough,trees)=>ridge(pts,...(night?dusk:day),rough,trees)
  mountain([.48,.51,.44,.55,.51,.56,.63,.6,.65,.61,.63,.54,.51,.46,.55,.48,.43],
    ['#d78081','#ffa380','#c47281'],['#70528a','#aa719e','#614b83'],1.35)
  mountain([.54,.46,.56,.62,.57,.64,.67,.69,.66,.61,.59,.49,.53,.45,.48],
    ['#9c607c','#e78a7a','#845578'],['#483e75','#81548c','#423d70'],1.7)
  plane()
  mountain([.51,.55,.59,.65,.66,.705,.69,.67,.64,.56,.53],
    ['#664b71','#985d79','#5c486f'],['#322e61','#59447c','#292856'],1,4)
  const water=Math.round(.707*H)
  const lake=c.createLinearGradient(0,water,0,H)
  lake.addColorStop(0,night?'#997db4':'#ffbb92');lake.addColorStop(1,night?'#353768':'#6365a1')
  rect(0,water,W,H,lake)
  for(let j=0;j<W*1.5;j++)rect(rand()*W,water+rand()*H*.28,rand()*13,1,j%2?'#ffe0ce44':'#594d932e')
  for(let j=0;j<130;j++){
    const t=rand()
    rect(sx-5+(rand()-.5)*(14+t*48),water+t*H*.22,rand()*12,1,night?'#daf6ffaf':'#fff2b7bb')
  }
  plane()
  for(const side of [0,1]){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    const length=W*(side?.39:.425)
    for(let x=0;x<length;x++){
      const t=x/length,y=H*(.575+.18*t+.018*Math.sin(t*10)+side*.026)
      const bottom=H*(.81-.063*t+side*.02)
      rect(x,y,1,Math.max(1,bottom-y),'#39345b')
      pine(x,y+2,2+rand()*H*.075*(1-t),'#39345b')
      rect(x,bottom,rand()*7,1,'#494064')
    }
    c.restore()
  }
  plane()
  const ink='#191936',anchor=Math.round(W*(phone?.73:.735)),ground=Math.round(H*.777)
  for(let x=0;x<W;x++){
    const t=x/W
    const cliff=x>anchor-W*.074
    const y=cliff?ground+Math.round(2*Math.sin(t*31)+1+rand()*2):H*(.78+.15*Math.sin(t*4.2)+.008*Math.cos(t*46))
    if(cliff){
      rect(x,y,1,H,'#453052')
      rect(x,y,1,rand()*3,night?'#927094':'#ff9a58')
      rect(x,y+3,1,rand()*5,'#8e4354')
      if(rand()>.6)rect(x,y+6,1,rand()*12,'#67405a')
    }
    rect(x,y+(cliff?9+rand()*6:0),1,H,ink)
    if(!cliff && t<.4)pine(x,y+2,rand()*H*.17*(1-t*2.5),ink)
    if(cliff && t>.83)pine(x,y+3,rand()*H*.075,ink)
  }
  for(let i=0;i<17;i++)rect(anchor-W*.074-i*.6,ground+5+i,4+i,2,i<9?'#473052':ink)
  for(const [x,y,h] of [[.01,.84,.37],[.08,.86,.25],[.14,.91,.21],[.2,.91,.12],[.98,.79,.43],[.91,.8,.3],[.856,.79,.16]]){
    pine(x*W,y*H,h*H*(phone?.72:1),ink,'#30274c')
  }
  hiker(anchor,ground+4,Math.max(1,Math.round(H/205)))
  for(let i=0;i<76;i++){
    const x=rand()*W,y=(.845+rand()*.14)*H
    if(x>W*.26&&x<W*.79)continue
    rect(x,y,1,3,'#684063')
    rect(x,y,1,1,night?'#9dacec':'#ff965a')
  }
  updateDepth()
}
function updateDepth(){
  const d=reduced.matches?0:Math.min(scrollY,scene.clientHeight)
  layers.forEach((el,i)=>el.style.transform='translateY('+d*[.65,.53,.39,.26,.14,0][i]+'px)')
  document.querySelector('.intro').style.transform='translateY('+d*.34+'px)'
}
new ResizeObserver(draw).observe(scene)
addEventListener('scroll',updateDepth,{passive:true})
reduced.addEventListener('change',updateDepth)
draw()

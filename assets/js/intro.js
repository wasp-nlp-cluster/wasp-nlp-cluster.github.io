(function () {
const root=document.getElementById('cl-intro');if(!root)return;
const $=s=>document.querySelector(s),TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const hash=i=>{const s=Math.sin(i*91.7+13.1)*43758.5453;return s-Math.floor(s)};
const F=JSON.parse(root.getAttribute('data-fields')).map(f=>[f.name.toLowerCase(),f.color,f.id]);
const PROMPT=['What','does','this','cluster','work','on','?'];
let C={};
/* colors and type come from CSS, so a change of look repaints the model */
function theme(){
  const s=getComputedStyle(document.documentElement),v=(n,d)=>(s.getPropertyValue(n).trim()||d).replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3');
  C={ink:v('--cl-ink','#15181c'),card:v('--cl-card','#ffffff'),wire:v('--cl-wire','#d5dbe1'),dot:v('--cl-dot','#c9d0d7'),line:v('--cl-field','#cfd6dd'),mute:v('--cl-mute','#8a929b'),cut:v('--cl-cut','#e4572e'),mono:v('--cl-mono','monospace')};
  F.forEach(f=>{f[1]=v('--f-'+f[2],f[1])});
}
theme();

const cv=$('#cl-canvas'),g=cv.getContext('2d');
let W=0,H=0,T=0,off=F.map(()=>false),ropes=[],toks=[],neurons=[],feats=[],outs=[];
const lens={x:-300,y:0,r:90,held:false,tx:0,ty:0,user:false};

const btns=F.map(([name,col],k)=>{const b=document.createElement('button');b.type='button';b.className='cl-out cl-wait';b.textContent=name;b.style.setProperty('--c',col);b.setAttribute('aria-pressed','false');b.onclick=()=>ablate(k);$('#cl-stage').append(b);return b});

function layout(){
  const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  const thin=W<660,m=thin?12:W*.035,cols=thin?11:20,layerY=l=>H*(.22+l*.115);
  lens.r=clamp(W*.12,62,Math.min(108,H*.23));
  const tw=Math.min(W-2*m,500)/PROMPT.length;
  toks=PROMPT.map((w,i)=>({w,x:W/2+(i-3)*tw,y:H*.07,width:tw-6}));
  neurons=[];for(let l=0;l<5;l++)for(let c=0;c<cols;c++)neurons.push({x:m+c*(W-2*m)/(cols-1)+(hash(l*40+c)-.5)*10,y:layerY(l)+(hash(c*7+l)-.5)*14,tint:Math.floor(hash(l*31+c*3)*F.length)});
  /* the area buttons sit in one row, or in as few even rows as their names need */
  const wide=btns.map(b=>b.offsetWidth),room=W-2*m,all=F.map((_,k)=>k),sum=r=>r.reduce((s,k)=>s+wide[k],0);
  let rows,count=0;
  do{const per=Math.ceil(F.length/++count);rows=[];for(let i=0;i<F.length;i+=per)rows.push(all.slice(i,i+per))}
  while(count<F.length&&rows.some(r=>sum(r)+8*(r.length-1)>room));
  outs=[];rows.forEach((r,i)=>{const space=(room-sum(r))/r.length;let x=m+space/2;
    r.forEach(k=>{outs[k]={x:x+wide[k]/2,y:H-36-(rows.length-1-i)*31};x+=wide[k]+space})});
  btns.forEach((b,k)=>{b.style.left=outs[k].x+'px';b.style.top=outs[k].y+'px'});
  feats=F.map((_,k)=>({x:m+(k+.5)*room/F.length+(hash(k+5)-.5)*(thin?6:30),y:layerY(k%2?3:2)}));
  ropes=F.map((_,k)=>{
    const t=toks[Math.round(k*(PROMPT.length-1)/(F.length-1))],f=feats[k];
    const top=[[t.x,t.y+14],[lerp(t.x,f.x,.25)+(hash(k)-.5)*90,layerY(0)],[lerp(t.x,f.x,.7)+(hash(k+9)-.5)*70,layerY(1)],[f.x,f.y]];
    const n=14,len=Math.hypot(outs[k].x-f.x,outs[k].y-f.y)*1.04/(n-1);
    const pts=Array.from({length:n},(_,i)=>{const u=i/(n-1),x=lerp(f.x,outs[k].x,u),y=lerp(f.y,outs[k].y,u);return{x,y,px:x,py:y}});
    return{top,pts,len,path:null};
  });
}
/* smooth line through the upper anchors, sampled once per frame for drawing and pulses */
function smooth(a){const out=[];for(let i=0;i<a.length-1;i++){const [x0,y0]=a[i],[x1,y1]=a[i+1];for(let s=0;s<10;s++){const u=s/10,e=u*u*(3-2*u);out.push([lerp(x0,x1,e),lerp(y0,y1,u)])}}out.push(a.at(-1));return out}
/* the lower half is a rope: cut it (switch the feature off) and it swings free */
function physics(){
  ropes.forEach((r,k)=>{
    const p=r.pts,n=p.length,f=feats[k],o=outs[k];
    for(let i=1;i<n;i++){const q=p[i],vx=(q.x-q.px)*.97,vy=(q.y-q.py)*.97;q.px=q.x;q.py=q.y;q.x+=vx;q.y+=vy+(calm?0:.45);
      if(!off[k]&&!calm)q.x+=Math.sin(T*.0012+i*.4+k)*.02;
      const dx=q.x-lens.x,dy=q.y-lens.y,d=Math.hypot(dx,dy);if(lens.held&&d<34&&d>0)q.x+=dx/d*2.5}
    for(let it=0;it<14;it++){
      p[0].x=f.x;p[0].y=f.y;
      if(!off[k]){const e=p[n-1];e.x=lerp(e.x,o.x,.25);e.y=lerp(e.y,o.y,.25)}
      for(let i=0;i<n-1;i++){const a=p[i],b=p[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,s=(d-r.len*(off[k]?.68:1))/d*.5;
        if(i>0){a.x+=dx*s;a.y+=dy*s}if(i<n-2||off[k]){b.x-=dx*s;b.y-=dy*s}}
    }
    r.path=smooth(r.top);
  });
}
const poly=(pts,col,w,upto=1)=>{const n=Math.max(1,Math.ceil((pts.length-1)*upto));g.strokeStyle=col;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<=n;i++)g.lineTo(...pts[i]);g.stroke()};
const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const square=(x,y,s,col)=>{g.fillStyle=col;g.fillRect(x-s/2,y-s/2,s,s)};
const label=(s,x,y,size,col,weight=700)=>{g.font=`${weight} ${size}px ${C.mono}`;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};

/* the same model drawn twice: opaque outside the lens, readable inside it */
function scene(inside){
  const flow=clamp((T-1300)/1600,0,1);
  if(flow<=0&&!inside)return;
  for(const q of neurons){if(flow*5*.115+.15<q.y/H)continue;
    const on=inside&&!off[q.tint],wave=calm?0:Math.sin(T*.002-q.y*.03+q.x*.01);
    dot(q.x,q.y,inside?3.6+wave*1.2:2.4,on?F[q.tint][1]+'99':C.dot)}
  ropes.forEach((r,k)=>{
    const col=inside?(off[k]?C.line:F[k][1]):C.wire,w=inside?2.5:1.25,low=r.pts.map(p=>[p.x,p.y]);
    poly(r.path,col,w,flow);
    if(flow>=1)poly(low,col,w,clamp((T-2900)/600,0,1));
    if(off[k]){const e=r.pts.at(-1),o=outs[k];dot(e.x,e.y,3.5,C.cut);dot(o.x,o.y-4,3.5,C.cut)}
    if(!off[k]&&!calm&&T>2900){const all=r.path.concat(low),u=((T*.00028+hash(k))%1)*(all.length-1),i=Math.floor(u),a=all[i],b=all[Math.min(i+1,all.length-1)];dot(lerp(a[0],b[0],u-i),lerp(a[1],b[1],u-i),inside?4.5:2.5,inside?F[k][1]:C.mute)}
  });
  if(flow<.6)return;
  feats.forEach((f,k)=>{
    const rule=F[k][2]==='neurosymbolic';
    if(!inside)return rule?square(f.x,f.y,12,C.dot):dot(f.x,f.y,6.5,C.dot);
    const col=off[k]?C.line:F[k][1];
    if(rule){
      /* a rule, drawn crisp among the soft features: two facts lead to one conclusion */
      for(const side of[-1,1]){poly([[f.x,f.y],[f.x+side*22,f.y+22]],col,2);square(f.x+side*22,f.y+22,10,col)}
      square(f.x,f.y,18,col);square(f.x,f.y,6,C.card);
    }else{dot(f.x,f.y,10,col);dot(f.x,f.y,3,C.card)}
    label(off[k]?F[k][0]+' off':F[k][0],f.x,f.y-21,13,off[k]?C.mute:F[k][1],700);
  });
}
function draw(){
  g.clearRect(0,0,W,H);
  toks.forEach((t,i)=>{
    const u=calm?1:clamp((T-i*130)/520,0,1);if(!u)return;
    const e=u<.7?(u/.7)**2:1-Math.sin((u-.7)/.3*Math.PI)*.12,y=lerp(-30,t.y,e);
    g.font=`600 13px ${C.mono}`;const w=Math.min(t.width,g.measureText(t.w).width+18);
    g.fillStyle=C.card;g.strokeStyle=C.line;g.lineWidth=1;g.beginPath();g.roundRect(t.x-w/2,y-13,w,26,7);g.fill();g.stroke();label(t.w,t.x,y+1,W<660?11.5:13,C.ink,600);
  });
  scene(false);
  if(lens.x>-200){
    g.save();g.beginPath();g.arc(lens.x,lens.y,lens.r,0,TAU);g.clip();g.fillStyle=C.card;g.fillRect(lens.x-lens.r,lens.y-lens.r,lens.r*2,lens.r*2);scene(true);g.restore();
    g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.arc(lens.x,lens.y,lens.r,0,TAU);g.stroke();
    g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(lens.x+lens.r*.72,lens.y+lens.r*.72);g.lineTo(lens.x+lens.r*.98,lens.y+lens.r*.98);g.stroke();
  }
}

function tell(){
  const gone=F.filter((_,k)=>off[k]).map(f=>f[0]);
  if($('#cl-cap').animate)$('#cl-cap').animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease'});
  $('#cl-cap').textContent=!gone.length?'We study, build and question language models, across all of these.'
    :off[F.findIndex(f=>f[2]==='safety')]?'You switched off safety. Catching that kind of change is why we look inside.'
    :`Without ${gone.join(', ')}, the answer changes. Tap again to restore.`;
}
function ablate(k){off[k]=!off[k];btns[k].setAttribute('aria-pressed',off[k]);
  const p=ropes[k].pts.at(-1);if(off[k]){p.px=p.x+(k%2?16:-16);p.py=p.y+6}
  lens.user=true;lens.tx=feats[k].x;lens.ty=feats[k].y;tell()}


const at=e=>{const r=cv.getBoundingClientRect();lens.tx=e.clientX-r.left;lens.ty=e.clientY-r.top;lens.user=true};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);lens.held=true;const fresh=lens.x<-200;at(e);if(fresh){lens.x=lens.tx;lens.y=lens.ty}};
/* the lens stays where it was put: it only moves while the pointer is pressed */
cv.onpointermove=e=>{if(lens.held)at(e)};
cv.onpointerup=cv.onpointercancel=()=>lens.held=false;

let shown=false;
function update(dt){
  const before=T;T+=dt;
  btns.forEach((b,k)=>b.classList.toggle('cl-wait',T<3100+k*110));
  if(T>=4000&&!$('#cl-cap').textContent)tell();
  if(!lens.user){
    if(T<3800)return;
    /* one slow pass across the features, then rest until someone takes over */
    const u=calm?1:clamp((T-3800)/3200,0,1),e=u*u*(3-2*u);
    lens.x=lerp(-lens.r,W*.66,e);lens.y=H*.5+Math.sin(e*Math.PI*2)*H*.04;lens.tx=lens.x;lens.ty=lens.y;return;
  }
  const s=calm?1:1-Math.pow(.82,dt/16);lens.x+=(lens.tx-lens.x)*s;lens.y+=(lens.ty-lens.y)*s;
}
let lastSize='';new ResizeObserver(()=>{const s=cv.clientWidth+'x'+cv.clientHeight;if(s===lastSize)return;lastSize=s;layout()}).observe(cv);
layout();if(calm)T=9000;
addEventListener('cl-look',()=>{theme();btns.forEach((b,k)=>b.style.setProperty('--c',F[k][1]));layout()});
if(document.fonts)document.fonts.addEventListener('loadingdone',()=>layout());
let visible=true,last=performance.now();
new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(cv);
(function frame(now){const dt=Math.min(40,now-last);last=now;if(visible){update(dt);physics();draw();$('#cl-stage').classList.add('cl-ready')}requestAnimationFrame(frame)})(last);
})();

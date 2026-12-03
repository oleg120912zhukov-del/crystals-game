/* Звук: эффекты на Web Audio API, без внешних файлов.
   Подключается обычным <script> (без ES-модулей); порядок: storage, sound, logic, render, main. */
let ac=null;
function AC(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function tn(f,d,t='sine',v=.12,o=0,f2){
  if(!ac||!S.snd)return;
  try{const a=ac.currentTime+o,x=ac.createOscillator(),g=ac.createGain();x.type=t;x.frequency.setValueAtTime(f,a);
    if(f2)x.frequency.exponentialRampToValueAtTime(f2,a+d);
    g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+d);x.connect(g);g.connect(ac.destination);x.start(a);x.stop(a+d)}catch(e){}
}
function sfx(k,n=1){
  if(k==='swap')tn(380,.09,'triangle',.1,0,520);
  else if(k==='no')tn(160,.18,'sawtooth',.08,0,110);
  else if(k==='match')[0,4,7].forEach((s,i)=>tn(440*2**((s+2*Math.min(n,6))/12),.18,'sine',.1,i*.05));
  else if(k==='boom')tn(140,.35,'square',.12,0,40);
  else if(k==='born')tn(660,.25,'triangle',.1,0,1320);
  else if(k==='win')[0,4,7,12].forEach((s,i)=>tn(523*2**(s/12),.3,'triangle',.12,i*.12));
  else if(k==='lose')[7,4,0].forEach((s,i)=>tn(330*2**(s/12),.35,'sine',.12,i*.18));
  else if(k==='hint')tn(880,.12,'sine',.05);
}

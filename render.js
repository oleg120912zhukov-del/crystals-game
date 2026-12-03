/* Отрисовка: DOM-кристаллы, HUD, всплывающий счёт, подсказка, пауза и обучение.
   Подключается обычным <script> (без ES-модулей); порядок: storage, sound, logic, render, main. */
function skin(g){g.el.className='g '+(g.s===2?'s2':'t'+g.t)+(g.s===1?' s1':'')}
function mkg(g){g.el=document.createElement('div');g.el.innerHTML='<i class="i"></i>';skin(g);return g}
function put(g,r,c,d=.22){g.r=r;g.c=c;const s=g.el.style;s.transitionDuration=d+'s';s.setProperty('--x',c);s.setProperty('--y',r)}
function swapG(a,b){const x=G[a.r][a.c],y=G[b.r][b.c];G[a.r][a.c]=y;G[b.r][b.c]=x;put(x,b.r,b.c);put(y,a.r,a.c)}

function ui(){$('lv').textContent=lvl;$('gl').textContent=goal;$('mv').textContent=moves;$('mv').classList.toggle('low',moves<=3)}
function setScore(){
  const f=shown,t0=performance.now(),id=gid;
  const step=t=>{if(id!==gid)return;const k=Math.min(1,(t-t0)/450);shown=Math.round(f+(score-f)*k);
    $('sc').textContent=shown;$('md').style.setProperty('--p',Math.min(100,shown/goal*100));$('bs').textContent=Math.max(S.best,shown);if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
function shake(){bd.classList.remove('shake');void bd.offsetWidth;bd.classList.add('shake')}
function float(txt,r,c){
  const p=document.createElement('div');p.className='pt';p.innerHTML=txt;
  p.style.left=Math.min(82,Math.max(18,(c+.5)*12.5))+'%';p.style.top=(r+.5)*12.5+'%';
  bd.appendChild(p);setTimeout(()=>p.remove(),1000);
}
function toast(t){const e=$('tt');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1500)}

function select(p){sel=p;G[p.r][p.c].el.classList.add('sel')}
function unsel(){if(sel){G[sel.r][sel.c]?.el.classList.remove('sel');sel=null}}

let idle=Date.now(),paused=false,hinted=null,pick=1;
function unhint(){if(hinted){hinted.forEach(g=>g&&g.el.classList.remove('hn'));hinted=null}}
setInterval(()=>{
  if(busy||paused){idle=Date.now();return}
  if(!hinted&&Date.now()-idle>5000){const m=findMove();
    if(m){hinted=m.map(p=>G[p.r][p.c]);hinted.forEach(g=>g.el.classList.add('hn'));sfx('hint')}}
},400);
function show(t,s,p,b1,f1,b2,f2){
  $('ot').textContent=t;$('os').innerHTML=s;$('op').textContent=p;
  $('ob').textContent=b1;$('ob').onclick=f1;
  const b=$('ob2');b.hidden=!b2;if(b2){b.textContent=b2;b.onclick=f2}
  $('pk').hidden=true;paused=true;$('ov').classList.add('on');
}
const hide=()=>{paused=false;$('ov').classList.remove('on')};
function pause(){
  if(paused)return;pick=lvl;
  const draw=()=>{$('lp').textContent='Уровень '+pick;$('ob').textContent=pick===lvl?'Продолжить':'Играть уровень '+pick};
  show('Пауза','❚❚','Рекорд: '+S.best+'. Открыто уровней: '+S.lvl+' из 1000','Продолжить',()=>pick===lvl?hide():start(pick),'Как играть',()=>tut(0));
  $('pk').hidden=false;draw();
  $('lm').onclick=()=>{pick=Math.max(1,pick-1);draw()};
  $('lr').onclick=()=>{pick=Math.min(S.lvl,pick+1);draw()};
}
const mg=c=>'<span class="mini '+c+'"><i class="i"></i></span>';
const TUT=[
['Меняйте соседние',mg('t0')+'⇄'+mg('t3'),'Коснитесь двух соседних кристаллов или проведите пальцем. Ход без совпадения отменяется.'],
['Три и больше в ряд',mg('t2')+mg('t2')+mg('t2'),'Ряд исчезает, сверху падают новые. Каскады умножают очки.'],
['Особые кристаллы',mg('t1 s1')+mg('s2'),'Четыре в ряд дают бомбу со взрывом 3×3, пять — радужный кристалл: поменяйте его с любым, и исчезнут все кристаллы этого цвета.'],
['Цель уровня',mg('t4')+mg('t5'),'Наберите нужный счёт, пока не кончились ходы. Нет ходов — поле перемешается. Не знаете, что делать, — через 5 секунд появится подсказка.']];
function tut(i){
  const[t,s,p]=TUT[i],last=i===TUT.length-1;
  show(t,s,p,last?'Играть':'Дальше',()=>last?(S.tut=1,store(),hide()):tut(i+1),i?'Назад':'',()=>tut(i-1));
}

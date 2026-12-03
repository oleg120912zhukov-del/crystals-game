/* Логика: поле 8×8, поиск совпадений, каскады, особые кристаллы, ходы, уровни, перемешивание.
   Подключается обычным <script> (без ES-модулей); порядок: storage, sound, logic, render, main. */
const N=8,K=6,$=i=>document.getElementById(i),bd=$('bd');
let G=[],lvl=1,goal=0,moves=0,score=0,shown=0,busy=true,sel=null,gid=0,down=null;
const wait=ms=>{const id=gid;return new Promise(r=>setTimeout(()=>id===gid&&r(),ms))};
const rnd=n=>Math.random()*n|0;
function findMatches(hint=[]){
  const set=new Set(),make=[];
  const run=cur=>{cur.forEach(g=>set.add(g));
    if(cur.length>=4)make.push({g:cur.find(g=>hint.includes(g))||cur[cur.length>>1],s:cur.length>=5?2:1})};
  for(let d=0;d<2;d++)for(let i=0;i<N;i++){
    let cur=[];
    for(let j=0;j<=N;j++){
      const g=j<N?(d?G[j][i]:G[i][j]):null;
      if(g&&g.t>=0&&cur.length&&cur[0].t===g.t)cur.push(g);
      else{if(cur.length>=3)run(cur);cur=g&&g.t>=0?[g]:[]}
    }
  }
  return{set,make};
}
const hasMoves=()=>!!findMove();
function findMove(){
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(G[r][c].s===2)return[{r,c},{r:r+(r<N-1?1:-1),c}];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[i,j]of[[0,1],[1,0]]){
    if(r+i>=N||c+j>=N)continue;
    const A=G[r][c],B=G[r+i][c+j];G[r][c]=B;G[r+i][c+j]=A;
    const ok=findMatches().set.size>0;G[r][c]=A;G[r+i][c+j]=B;
    if(ok)return[{r,c},{r:r+i,c:c+j}];
  }
  return null;
}
function fill(){
  do{const T=[];
    for(let r=0;r<N;r++){T[r]=[];for(let c=0;c<N;c++){let t;
      do t=rnd(K);while(c>1&&T[r][c-1]===t&&T[r][c-2]===t||r>1&&T[r-1][c]===t&&T[r-2][c]===t);
      T[r][c]=t}}
    G=T.map(a=>a.map(t=>({t,s:0})));
  }while(!hasMoves());
  G.forEach(a=>a.forEach(g=>{mkg(g);bd.appendChild(g.el)}));
  G.forEach((a,r)=>a.forEach((g,c)=>put(g,r-N,c,0)));
  void bd.offsetWidth;
  G.forEach((a,r)=>a.forEach((g,c)=>put(g,r,c,.3+(N-r)*.05)));
}
async function clear({set,make},combo){
  make.forEach(x=>set.delete(x.g));
  const q=[...set];
  while(q.length){const g=q.pop();
    if(g.s===1)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const h=G[g.r+i]?.[g.c+j];if(h&&!set.has(h)){set.add(h);q.push(h)}}}
  const born=make.filter(x=>!set.has(x.g));
  const gain=set.size*10*combo;score+=gain;setScore();sfx('match',combo);if([...set].some(g=>g.s===1))sfx('boom');if(born.length)sfx('born');
  let sr=0,sc=0;set.forEach(g=>{sr+=g.r;sc+=g.c;g.el.classList.add('pop')});
  float('+'+gain+(combo>1?'<small>Каскад ×'+combo+'</small>':''),sr/set.size,sc/set.size);
  born.forEach(x=>{x.g.s=x.s;if(x.s===2)x.g.t=-1;skin(x.g);x.g.el.classList.add('born')});
  if(set.size>=8)shake();
  await wait(280);
  set.forEach(g=>{g.el.remove();G[g.r][g.c]=null});
}
async function collapse(){
  const nw=[];let md=0;
  for(let c=0;c<N;c++){
    let w=N-1;
    for(let r=N-1;r>=0;r--)if(G[r][c]){const g=G[r][c];
      if(w!==r){G[w][c]=g;G[r][c]=null;put(g,w,c,.16+.06*(w-r));md=Math.max(md,w-r)}w--}
    for(let r=w;r>=0;r--){const g=mkg({t:rnd(K),s:0});G[r][c]=g;bd.appendChild(g.el);put(g,r-w-1,c,0);nw.push([g,r,c,w+1])}
  }
  void bd.offsetWidth;
  nw.forEach(([g,r,c,k])=>{put(g,r,c,.16+.06*k);md=Math.max(md,k)});
  await wait(md*60+220);
}
async function resolve(forced,hint){
  let combo=0,f=forced;
  for(;;){
    const m=findMatches(hint);hint=[];
    if(f){f.forEach(g=>m.set.add(g));m.make=m.make.filter(x=>!f.has(x.g));f=null}
    if(!m.set.size)break;
    await clear(m,++combo);await collapse();
  }
}
async function shuffle(){
  toast('Нет ходов — перемешиваем!');await wait(900);
  const gs=G.flat();let n=0;
  do{for(let i=gs.length-1;i>0;i--){const j=rnd(i+1);[gs[i],gs[j]]=[gs[j],gs[i]]}
    G=[...Array(N)].map((_,r)=>gs.slice(r*N,r*N+N));n++;
  }while(n<300&&(findMatches().set.size||!hasMoves()));
  G.forEach((a,r)=>a.forEach((g,c)=>put(g,r,c,.5)));
  await wait(650);
}
async function turn(a,b){
  busy=true;unsel();idle=Date.now();sfx('swap');
  swapG(a,b);await wait(230);
  const ga=G[a.r][a.c],gb=G[b.r][b.c];let forced=null;
  if(ga.s===2||gb.s===2){
    forced=new Set();const o=ga.s===2?gb:ga;
    G.flat().forEach(g=>{if(o.s===2||g.t===o.t||(g.s===2&&(g===ga||g===gb)))forced.add(g)});
  }
  const m=findMatches([ga,gb]);
  if(!forced&&!m.set.size){
    sfx('no');ga.el.classList.add('no');gb.el.classList.add('no');swapG(a,b);await wait(300);
    ga.el.classList.remove('no');gb.el.classList.remove('no');busy=false;return;
  }
  moves--;ui();
  await resolve(forced,[ga,gb]);
  if(score>=goal)return end(true);
  if(moves<=0)return end(false);
  if(!hasMoves())await shuffle();
  busy=false;
}
async function end(win){
  await wait(500);
  const st=1+(moves>=3)+(moves>=7),rec=score>S.best;S.best=Math.max(S.best,score);if(win)S.lvl=Math.min(1000,Math.max(S.lvl,lvl+1));store();sfx(win?'win':'lose');paused=true;
  $('ot').textContent=win?'Уровень '+lvl+' пройден!':'Ходы закончились';
  $('os').innerHTML=win?[0,1,2].map(i=>'<span class="'+(i<st?'':'off')+'" style="animation-delay:'+(.3+i*.2)+'s">★</span>').join(''):'😢';
  $('op').textContent=(rec?'Новый рекорд! ':'')+(win?'Счёт: '+score+'. Осталось ходов: '+moves:'Набрано '+score+' из '+goal+'. Попробуйте ещё раз!');
  $('ob').textContent=win?'Следующий уровень':'Играть снова';
  $('ob').onclick=()=>start(win?Math.min(1000,lvl+1):lvl);$('ob2').hidden=true;$('pk').hidden=true;
  $('ov').classList.add('on');
}
function start(l){
  gid++;lvl=l;moves=25-(l/200|0);goal=Math.round(moves*(45+65*(l/1000)**.7)/50)*50;hinted=null;paused=false;score=shown=0;busy=true;sel=null;down=null;
  $('ov').classList.remove('on');$('tt').classList.remove('on');bd.innerHTML='';
  $('sc').textContent=0;$('md').style.setProperty('--p',0);$('bs').textContent=S.best;
  fill();ui();wait(900).then(()=>busy=false);
}

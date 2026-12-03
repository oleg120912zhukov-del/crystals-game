/* Точка входа: управление мышью и свайпами, кнопки, запуск игры.
   Подключается обычным <script> (без ES-модулей); порядок: storage, sound, logic, render, main. */
const cellAt=e=>{const R=bd.getBoundingClientRect(),s=R.width/N,k=v=>Math.min(N-1,Math.max(0,v|0));
  return{r:k((e.clientY-R.top)/s),c:k((e.clientX-R.left)/s),s}};
bd.addEventListener('pointerdown',e=>{AC();idle=Date.now();unhint();if(busy)return;down={x:e.clientX,y:e.clientY,p:cellAt(e),done:false};bd.setPointerCapture(e.pointerId)});
bd.addEventListener('pointermove',e=>{
  if(!down||down.done||busy)return;
  const dx=e.clientX-down.x,dy=e.clientY-down.y,p=down.p;
  if(Math.max(Math.abs(dx),Math.abs(dy))<p.s*.4)return;
  const q=Math.abs(dx)>Math.abs(dy)?{r:p.r,c:p.c+Math.sign(dx)}:{r:p.r+Math.sign(dy),c:p.c};
  down.done=true;
  if(q.r>=0&&q.r<N&&q.c>=0&&q.c<N)turn({r:p.r,c:p.c},q);
});
bd.addEventListener('pointerup',()=>{
  if(!down)return;const d=down;down=null;if(d.done||busy)return;
  const p={r:d.p.r,c:d.p.c};
  if(!sel)return select(p);
  if(sel.r===p.r&&sel.c===p.c)return unsel();
  if(Math.abs(sel.r-p.r)+Math.abs(sel.c-p.c)===1)turn({r:sel.r,c:sel.c},p);
  else{unsel();select(p)}
});
bd.addEventListener('pointercancel',()=>down=null);
$('rs').onclick=()=>start(lvl);$('pz').onclick=pause;
const snd=()=>{$('sn').textContent=S.snd?'🔊':'🔇'};
$('sn').onclick=()=>{AC();S.snd=S.snd?0:1;store();snd();sfx('swap')};
snd();start(S.lvl);if(!S.tut)tut(0);

/* Хранение: прогресс, рекорд и настройки в localStorage (с защитой от ошибок).
   Подключается обычным <script> (без ES-модулей); порядок: storage, sound, logic, render, main. */
let S={lvl:1,best:0,snd:1,tut:0};
try{const d=JSON.parse(localStorage.getItem('crystals.v2'));if(d&&typeof d==='object')Object.assign(S,d)}catch(e){}
S.lvl=Math.min(1000,Math.max(1,S.lvl|0));S.best=Math.max(0,S.best|0);
const store=()=>{try{localStorage.setItem('crystals.v2',JSON.stringify(S))}catch(e){}};

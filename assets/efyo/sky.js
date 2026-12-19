/* Один короткий след в свободном поле страницы. Между пролётами нет цикла отрисовки. */
function efyoSky(panel, topInset = () => 0) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 1119px)');
  const between = (min,max) => min + Math.random() * (max-min);
  let timer=0, cleanup=0, star=null, active=false;
  function clearStar(){
    clearTimeout(cleanup);
    if(star) star.remove();
    star=null;
  }
  function stop(){
    clearTimeout(timer);
    clearStar();
  }
  function shoot(sample=false){
    if (document.hidden || !panel || (!sample && (reduced.matches || narrow.matches))) return false;
    clearStar();
    const box=panel.getBoundingClientRect();
    const edge=topInset();
    const width=document.documentElement.clientWidth;
    const free=Math.min(box.left,width-box.right);
    const small=free<54 || innerHeight-edge<120;
    if(small && !sample)return false;
    const left=Math.random()<.5;
    let x,y,dx,dy;
    if(small){
      x=width*.84; y=edge+8;
      dx=-Math.min(190,width*.59); dy=22;
    }else{
      const near=between(7,free*.26);
      const far=between(free*.62,free-6);
      const outward=Math.random()<.64;
      const start=outward?far:near;
      const end=outward?near:far;
      x=left?start:width-start;
      dx=(end-start)*(left?1:-1);
      const room=innerHeight-edge-32;
      dy=Math.min(between(96,248),room*.73);
      y=edge+12+between(0,Math.max(0,room-dy));
    }
    const length=Math.min(Math.hypot(dx,dy)*.6,between(58,125));
    const duration=between(760,1250);
    const el=document.createElement('span');
    el.className='efyo-meteor'+(sample?' sample':'');
    el.setAttribute('aria-hidden','true');
    Object.assign(el.style,{left:(x-length)+'px',top:y+'px',width:length+'px',animationDuration:duration+'ms'});
    el.style.setProperty('--dx',dx+'px');
    el.style.setProperty('--dy',dy+'px');
    el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
    el.addEventListener('animationend',()=>{ if(el===star) clearStar() },{once:true});
    document.body.append(el);
    star=el;
    cleanup=setTimeout(clearStar,duration+130);
    return true;
  }
  function schedule(first){
    clearTimeout(timer);
    if(!active||document.hidden||reduced.matches||narrow.matches)return;
    timer=setTimeout(()=>{shoot();schedule(false)},first?between(2500,4600):between(11000,28000));
  }
  function refresh(){stop();schedule(true)}
  document.addEventListener('visibilitychange',refresh);
  narrow.addEventListener('change',refresh);
  reduced.addEventListener('change',refresh);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',refresh);
  return {set(on){active=on;refresh()},show(){return shoot(true)},stop};
}

(() => { efyoSky(document.querySelector('main.main-content')).set(true) })();

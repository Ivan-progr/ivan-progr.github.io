const $=s=>document.querySelector(s), menu=$('.menu'),nav=$('nav'),d=$('dialog');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
$('header').onclick=e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded',false)}};
const projects=[
['StockTech Inova','Sistema web · Estoque e dados','#ed5261','Desenvolvi com Ugo um sistema de gestão de almoxarifado para a Inova e a Urbaniza. A equipe pode registrar movimentações por veículo, consultar saldos e identificar materiais com menos de três unidades em estoque.',['Estoque','Relatórios','Indicadores']],
['Finora','Sistema web · Finanças pessoais','#b49af5','Desenvolvi o Finora para reunir receitas, despesas, cartões e assinaturas em um único painel. Ao selecionar um mês, o usuário pode comparar o que recebeu e gastou, consultar faturas pendentes e planejar metas financeiras.',['Controle financeiro','Planejamento','Relatórios']],
['Sr. Moustache','Barbearia · Site','#805032','Desenvolvi o site da Sr. Moustache, barbearia com duas unidades no Lagomar, em Macaé. Organizei os serviços, as avaliações e os endereços para que o cliente possa escolher uma unidade e agendar pelo WhatsApp.',['Desenvolvimento web','Design responsivo']],
['Nhac by Miranda','Site · Gastronomia','#a34485','Criei uma página para apresentar os cookies artesanais da Nhac by Miranda. Combinei fotografias, tipografia e animações de entrada para destacar os produtos e contar a história da marca.',['Interface','Animações']]];
projects.forEach(([name,type,color,info,tags],i)=>{
const b=document.createElement('button');b.className='project';
const file=['stock','finora','barber','cookies'][i];
const alt=['Seleção de empresas no StockTech','Painel mensal do Finora com dados fictícios','Página inicial da barbearia Sr. Moustache','Seção de cookies da Nhac by Miranda'][i];
const shot=(file,alt)=>'<img src="'+file+'.jpg" alt="'+alt+'" width="1200" height="675" draggable="false">';
const cover='<div class="cover" aria-hidden="true">'+shot(file,alt)+'</div>';
const zoom=(file,alt,label)=>'<a class="zoom" target="_blank" rel="noopener" href="'+file+'.jpg">'+shot(file,alt)+'<span>'+label+'</span></a>';
b.innerHTML=cover+'<div class="row"><strong>'+name+'</strong><b aria-hidden="true">+</b></div><small>'+type+'</small>';
b.onclick=e=>{if(e.detail&&blocked||d.open)return;const origin=b.getBoundingClientRect();select(i);$('#preview').innerHTML=zoom(file,alt,'Ampliar imagem')+(i===3?zoom('nhac','Abertura da Nhac by Miranda','Ampliar capa'):'');d.scrollTop=0;$('#title').textContent=name;$('dialog p').textContent=info;$('.tags').innerHTML=tags.map(t=>'<span>'+t+'</span>').join('');d.showModal();d.scrollTop=0;animateCard(origin,false)};
$('.grid').append(b);
});
let closing=false;
function animateCard(rect,reverse){
 if(paused||reduced.matches)return;
 const x=rect.left+rect.width/2-innerWidth/2,y=rect.top+rect.height/2-innerHeight/2;
 const small={transform:'translate('+x+'px,'+y+'px) scale('+Math.min(.93,rect.width/d.offsetWidth,rect.height/d.offsetHeight)+')',opacity:.14};
 const full={transform:'none',opacity:1};
 return d.animate(reverse?[full,small]:[small,full],{duration:reverse?190:320,easing:'cubic-bezier(.2,.76,.25,1)'});
}
async function collapse(){
 if(closing||!d.open)return;
 closing=true;
 const anim=animateCard(cards[selected].getBoundingClientRect(),true);
 if(anim)await anim.finished.catch(()=>{});
 d.close();closing=false;cards[selected].focus({preventScroll:true});
}
d.querySelectorAll('button').forEach(btn=>btn.onclick=collapse);
d.oncancel=e=>{e.preventDefault();collapse()};
d.onclick=e=>{if(e.target===d&&!d.matches(':hover'))collapse();else if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)collapse()}};

const reduced=matchMedia('(prefers-reduced-motion: reduce)'),hero=$('#inicio');
let paused=reduced.matches;
function toggle(){
 hero.classList.toggle("still",paused);
 $('#motion').innerHTML=paused?'<b>▷</b> Ativar efeitos':'<b>Ⅱ</b> Pausar efeitos';
}
toggle();
const sections=[...document.querySelectorAll('section')];function active(){let current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop();nav.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.hash==='#'+current?.id))}
onscroll=active;active();
if(!paused){let ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!paused)e.target.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:550});ob.unobserve(e.target)}}));document.querySelectorAll('article,.project,h2').forEach(el=>ob.observe(el))}
const grid=$('.grid'),cards=[...grid.children],n=cards.length;
let selected=0,drag=null,blocked=false;
const pages=cards.map((b,i)=>{
 const dot=document.createElement('button');dot.setAttribute('aria-label',projects[i][0]);dot.onclick=()=>select(i);$('#pages').append(dot);return dot;
});
function layout(delta=0){
 cards.forEach((b,i)=>{
 let x=(i-selected+n)%n+delta;
 if(x>n/2)x-=n;
 if(x< -n/2)x+=n;
 const a=Math.abs(x), side=Math.min(1,a);
 b.style.visibility=a>=1.83?'hidden':'visible';
 b.style.zIndex=Math.round(100-a*40);
 b.style.opacity=Math.min(1,Math.max(0,(1.83-a)*1.3));
 b.style.filter='brightness('+(1-side*.44)+')';
 b.style.transform='translateX('+(x*(innerWidth<=850?43:54))+'%) scale('+(1-side*.18)+') rotateY('+(-x*15)+'deg)';
 b.style.pointerEvents=a>1.5?'none':'auto';
 b.tabIndex=i===selected?0:-1;
 b.setAttribute('aria-hidden',a>1.5);b.setAttribute('aria-haspopup','dialog');
 pages[i].setAttribute('aria-current',i===selected);
 });
}
function select(i){selected=(i+n)%n;layout();$('.hint').textContent=(selected+1)+' de '+n+' · Arraste para navegar ou toque para abrir'}
select(0);
$('#prev').onclick=()=>select(selected-1);$('#next').onclick=()=>select(selected+1);
$('.gallery').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));cards[selected].focus({preventScroll:true})}};
grid.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||drag)return;
 blocked=false;
 const target=e.target.closest('.project')||grid;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,offset:0,target};
 target.setPointerCapture(e.pointerId);
};
grid.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!blocked&&(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)))return;
 blocked=true;
 grid.classList.add('grabbing');
 const step=cards[selected].offsetWidth*(innerWidth<=850?.43:.54);
 drag.offset=Math.max(-1,Math.min(1,dx/step));
 layout(drag.offset);
};
function finishSwipe(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {x,y,time,offset}=drag;
 drag=null;
 grid.classList.remove('grabbing');
 const dx=e.clientX-x,dy=e.clientY-y;
 const moves=e.type==='pointerup'&&Math.abs(dx)>Math.abs(dy)&&
 (Math.abs(offset)>.24||Math.abs(dx)>Math.min(64,grid.clientWidth*.10)||(Math.abs(dx)>18&&e.timeStamp-time<230));
 blocked=blocked||moves||Math.abs(dy)>12;
 select(selected-(moves?Math.sign(dx):0));
}
grid.onpointerup=grid.onpointercancel=finishSwipe;
grid.onlostpointercapture=e=>{if(drag?.target===e.target)finishSwipe(e)};
addEventListener('resize',()=>layout());
const bg=$('#fundo'),portrait=matchMedia('(orientation: portrait)');
let attempt=0,heroVisible=true;
function playback(){
 const id=++attempt;
 toggle();
 if(paused||document.hidden||!heroVisible){bg.pause();return}
 bg.muted=true;
 bg.play().catch(()=>{if(attempt===id&&!document.hidden){paused=true;toggle()}});
}
function orientationChanged(){
 const src=portrait.matches?'fundo1':'fundo0';
 bg.poster=src+'.jpg';
 bg.src=src+'.mp4';
 playback();
}
orientationChanged();
portrait.addEventListener('change',orientationChanged);
$('#motion').onclick=()=>{paused=!paused;playback()};
document.addEventListener('visibilitychange',playback);
reduced.addEventListener('change',e=>{paused=e.matches;playback()});
new IntersectionObserver(([entry])=>{
 if(heroVisible!==entry.isIntersecting){
  heroVisible=entry.isIntersecting;
  playback();
 }
}).observe(hero);
document.querySelectorAll('.contact-icon').forEach(link=>{
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||paused||reduced.matches)return;
  e.preventDefault();
  if(link.classList.contains('launch'))return;
  link.classList.add('launch');
  setTimeout(()=>{
   link.classList.remove('launch');
   location.assign(link.href);
  },470);
 });
});

let px=0,py=0,tx=0,ty=0,frame=0;
function follow(){
 if(paused||!heroVisible||document.hidden)tx=ty=0;
 px+=(tx-px)*.085;
 py+=(ty-py)*.085;
 const done=Math.abs(px-tx)+Math.abs(py-ty)<.002;
 hero.style.setProperty('--x',done?tx:px);
 hero.style.setProperty('--y',done?ty:py);
 frame=done?0:requestAnimationFrame(follow);
}
function aim(x=0,y=0){
 tx=x;ty=y;
 if(!frame)frame=requestAnimationFrame(follow);
}
hero.addEventListener('pointermove',e=>{
 if(paused||!heroVisible)return;
 const b=hero.getBoundingClientRect();
 aim((e.clientX-b.left)*2/b.width-1,(e.clientY-b.top)*2/b.height-1);
});
for(const event of ['pointerleave','pointercancel','pointerup'])hero.addEventListener(event,()=>aim());
$('#motion').addEventListener('click',()=>aim());
reduced.addEventListener('change',()=>aim());

// A radial displacement map bends the backdrop inward at the glass rim.
function installLens(){
 const size=58,map=document.createElement('canvas');
 map.width=map.height=size;
 const ctx=map.getContext('2d'),pixels=ctx.createImageData(size,size);
 for(let i=0;i<size*size;i++){
  const x=(i%size+.5)/29-1,y=(Math.floor(i/size)+.5)/29-1;
  const power=195*Math.sqrt(Math.max(0,1-x*x-y*y));
  pixels.data.set([128-power*x,128-power*y,128,255],i*4);
 }
 ctx.putImageData(pixels,0,0);
 hero.insertAdjacentHTML('beforeend','<svg style="position:absolute;pointer-events:none" width="0" height="0" aria-hidden="true"><defs><filter id="refraction" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="'+map.toDataURL()+'" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg><span class="glass-drop" aria-hidden="true"></span>');
 const lens=$('.glass-drop'),photo=$('.portrait img'),surface=photo.parentElement;
 let x,y,pending;
 function paint(){
  pending=0;
  const box=photo.getBoundingClientRect(),b=hero.getBoundingClientRect();
  lens.style.transform='translate3d('+(x-b.left)+'px,'+(y-b.top)+'px,0)';
  surface.style.setProperty('--lx',100*(x-box.left)/box.width+'%');
  surface.style.setProperty('--ly',100*(y-box.top)/box.height+'%');
  hero.classList.add('lit');
 }
 function hide(){
  cancelAnimationFrame(pending);pending=0;
  hero.classList.remove('lit');
 }
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||paused||reduced.matches||scrollY>1||e.target.closest('button,a'))return hide();
  x=e.clientX;y=e.clientY;
  if(!pending)pending=requestAnimationFrame(paint);
 });
 for(const event of ['pointerleave','pointercancel'])hero.addEventListener(event,hide);
 for(const event of ['scroll','blur','resize'])window.addEventListener(event,hide,{passive:true});
 $('#motion').addEventListener('click',hide);
 reduced.addEventListener('change',hide);
}
installLens();

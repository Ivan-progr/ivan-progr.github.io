(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #projetos,#tecnologias,#contato{position:relative}
 .secret{position:absolute;right:1%;top:clamp(13px,3.8vw,68px);width:62px;height:62px;touch-action:manipulation;border-radius:50%;opacity:.8;transition:opacity .3s;z-index:1}
 .secret canvas{width:100%;height:100%;display:block}
 .secret:hover,.secret:focus-visible{opacity:1;background:radial-gradient(closest-side,#8756ff32,transparent)}
 #tecnologias .secret{left:0;right:auto;top:auto;bottom:clamp(4px,1.2vw,20px)}
 #contato .secret{width:55px;height:55px}
 @media(max-width:850px){.secret,#contato .secret{width:54px;height:54px;top:20px}#tecnologias .secret{bottom:6px}}
 #tecnologias .secret,#contato .secret{width:90px;height:90px;opacity:.94}
 #tecnologias .secret{bottom:1px}
 #tecnologias{padding-bottom:max(98px,9vw)}
 #contato .secret{top:1px;width:106px;height:106px}
 @media(max-width:650px){#tecnologias .secret,#contato .secret{width:78px;height:78px}}
 `;
 document.head.append(style);
 // Cada linha descreve cortes de um volume. Os membros têm pivôs próprios.
 const colors={K:0x17132e,B:0x1651df,H:0x319aff,N:0x09268e,W:0xfffaff,C:0xa2c9e8,
 G:0x42df95,S:0xffbe86,T:0xc46d47,R:0xf13249,D:0xa31e45,Y:0xffce44,P:0x993fde,L:0xdb9aff};
 const {sin,cos,PI}=Math;
 function stage(ctx){
  const image=ctx.createImageData(240,240),depth=new Float32Array(240*240);
  let project;
  function begin(size,yaw,tilt,roll,bob){
   image.data.fill(0);depth.fill(-Infinity);
   const scale=240/size;
   project=(x,y,z)=>{
    const u=x*cos(yaw)+z*sin(yaw),d=z*cos(yaw)-x*sin(yaw),v=y*cos(tilt)-d*sin(tilt);
    return [120+scale*(u*cos(roll)-v*sin(roll)),120+scale*(bob+u*sin(roll)+v*cos(roll)),d*cos(tilt)+y*sin(tilt)];
   };
  }
  // Rasterização ortográfica com teste de profundidade por pixel.
  function face(o,u,v,rgb,light){
   const ax=u[0]-o[0],ay=u[1]-o[1],bx=v[0]-o[0],by=v[1]-o[1],det=ax*by-ay*bx;
   if(Math.abs(det)<.01)return;
   const xmin=Math.max(0,Math.floor(o[0]+Math.min(0,ax)+Math.min(0,bx))),xmax=Math.min(240,o[0]+Math.max(0,ax)+Math.max(0,bx));
   const ymin=Math.max(0,Math.floor(o[1]+Math.min(0,ay)+Math.min(0,by))),ymax=Math.min(240,o[1]+Math.max(0,ay)+Math.max(0,by));
   for(let y=ymin;y<ymax;y++)for(let x=xmin;x<xmax;x++){
    const dx=x-o[0],dy=y-o[1],a=(dx*by-dy*bx)/det,b=(dy*ax-dx*ay)/det;
    if(a<-.003||a>1.003||b<-.003||b>1.003)continue;
    const k=y*240+x,z=o[2]+a*(u[2]-o[2])+b*(v[2]-o[2]);
    if(z<depth[k])continue;
    depth[k]=z;
    const shade=light*(a<.036||b<.04?1.09:1);
    image.data[k*4]=(rgb>>16)*shade;image.data[k*4+1]=((rgb>>8)&255)*shade;
    image.data[k*4+2]=(rgb&255)*shade;image.data[k*4+3]=255;
   }
  }
  function part(x,y,z,d,art,rotation=0,cx=0,cy=0){
   const rows=art.split('/'),c=cos(rotation),s=sin(rotation);
   function point(i,j,k){return project(x+cx+(i-cx)*c-(j-cy)*s,y+cy+(j-cy)*c+(i-cx)*s,z+k)}
   for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let i=0;i<row.length;i++){
     const color=colors[row[i]];if(!color)continue;
     const h=Math.min(d,2+Math.min(i,row.length-1-i,j,rows.length-1-j)*1.35)/2;
     const a=point(i,j,h),b=point(i+1,j,h),e=point(i,j+1,h),f=point(i+1,j+1,h);
     face(a,b,e,color,.98);
     if(a[2]>b[2])face(a,e,point(i,j,-h),color,.78);
     else face(b,f,point(i+1,j,-h),color,.63);
     if(a[2]>e[2])face(a,b,point(i,j,-h),color,1.18);
     else face(e,f,point(i,j+1,-h),color,.58);
    }
   }
  }
  // Grade das referências de miçangas. Coordenadas locais para os pivôs.
  function sonic(t,boost){
   const phase=t%4.6;
   const ease=n=>(1-cos(PI*Math.max(0,Math.min(1,n))))/2;
   const look=Math.max(boost,ease((phase-.6)/.48)-ease((phase-3.2)/.55));
   const tap=Math.pow(Math.max(0,sin(15*t)),1.5)*(phase<3.9?1:0);
   begin(37,.13+.11*sin(t*1.5)+boost*.16,.08,0,0);
   const stamp=(x,y,z,d,rows,...move)=>part(x-13,y-17,z,d,rows,...move);
   stamp(6,14,-2,6,'....KBBBBK/...KBBSSSSK/..KBBBSSSSSK/.KNBBBBSSSSK/KNNNBBBBSSTK/.KNNNBBBBSTK/..KNNNBBBTK/...KNNBBBK/....KNBBK/....KNBK/..KKNNK/..KNNK/.KNNK/KNNK');
   stamp(14,21,-1,3,'KBBK/KBNK/.KBNK/.KBNK/.KNNK/.KKKK');
   stamp(3,25,0,5,'..KKKKK/..KWWWCK/.KRCWCCK/KWWWWWWK/KRRRRRRK/KDRRRRRK/KDRRRRRK/KCCCCCCK/.KKKKKK');
   stamp(12,25,1,5,'..KKKKK/.KWWWWK/.KCCCCK/.KRRWWKKK/KDRRWWRRRK/KDRWWRRRRRK/KDRWWRRRRRRK/KCCCCCCCCCCK/.KKKKKKKKKK',-.265*tap,2,7);
   stamp(3,15,2,5,'....KKKSSSK/..KKWWKSTK/.KWWCKSSK/KWWCKKSSK/KWCCCCKK/.KCCCCWWK/KWWWWKKWK/KWWWWCKK/KCCCCWCK/.KCCWCK/..KKKK');
   // Testa, orelhas e espinhos formam uma única silhueta articulada.
   const angle=.105*look-.035;
   const head=(x,y,z,d,art)=>stamp(x,y,z,d,art,angle,12-x,12-y);
   head(0,0,1,8,'.......KBBBBBB/....KKHHHKBBBBBBB....K/...KBBHHHKBKBBBBBBB.KB/..KBBBBHHKBSSBBBBBBBKSK/....KNNBBKBSSKHHHHBBBSK/...KBBBBBKBSSSKHHHBBKK/..KBHHHHHBBBBBBBBHBBK/.KBHHHHHHBBBBBBBBHBBK/.KHHBBNBHHHBBBBBBBHBK/KBBBNNBBHHBBBBBBBBBBK/KNNKKBBHHHBBBBBBBBBK/KK..KBBHHBBBBBBBBNBK/K..KNBHHBBBBBBBBBNK/...KBBHBBBBBBBBBNK/..KNBHBBBNBBBBBBK/..KBBBBBNKKKKKKK/..KBBBNNK/..KBNNKK/..KNNK/...KK');
   head(11,8,5.1,1.6,'.NCC/.NWWW/.WWWWW/.WWWWGC/WWWWWGK/.WWWWGGW');
   head(15,10+look*.8,6.1,1,'GG/GK/GK');
   head(10,11,6,1.5,'..SS/.SSSS/SSSSSSSS/SSSSSSSSS/.TTSSSSSS/...TTTTT');
   head(18,13,7,1,'KK/K');
   head(12,14,7,1,'T..K/.KK');
   // Antebraço e luva giram juntos até o relógio atingir a linha dos olhos.
   function hand(x,y,z,d,art){stamp(x,y,z,d,art,-.29*look,15-x,18-y)}
   hand(14,16,2,3,'SSSSSS/SSSSSS/TTTSSS/.TTT');
   hand(18,15,3,4,'.KKKKK/KWWWWWKK/KWCKWWWWK/KWCCWWKWK/KWCCWCKCK/KCCCWCCK/.KKKKKK');
   hand(17,15,8.3,2,'.KK./YYYY/YKKY/YKKY/YYYY/.KK.');
   hand(18,17,10,1,'G./GG');
  }
  function luffy(t,boost){
   const pulse=sin(10*t),laugh=(pulse+1)/2;
   begin(70,-.12+.17*sin(1.6*t),.095,.08*sin(t*2.3)+.12*boost,2.4*sin(2.6*t)-3*boost+.5*pulse);
   const stamp=(x,y,z,d,art,...p)=>part(x-32,y-26,z,d,art,...p);
   const kick=.115*sin(3.2*t)+boost*.19;
   stamp(0,36,0,5,'................KKK/...............KSSSK/..............KSSSSSK/..KKKKK......KSSSSSTK/.KKSSSKK....KSSSSSTK/KKKKKSSKK..KSSSSSTK/KWWKKSSKKKKSSSSSTK/KWWWWKKKKSSSSSSTK/KWWWWWKKSSSSSTKK/.KWWWWCKSSSTKK/..KCWWCKSTTK/...KCCCC.KK/....KCCCK/.....KCCK/......KK',-kick,18,2);
   stamp(43,32,0,5,'..............KKKK/.............KSSSKK/.KKKK........KSSKWK/KSSSSKK......KSKCWK/KSSSSSSKK...KKSKCWK/KSSSSSSSSKKKSSSKCWK/KTTSSSSSSSSSSSKCWK/.KKKTTSSSSSSSSKCWK/....KKKTTTTSSSKCK/.......KKKKKKKCCK/.............KCK/..............K',kick,2,5);
   stamp(32,29,-3,3,'PPPK/.PPPK/..PPPK/...PPPK/...KPPPK/....KPPPK/.....KPPPK/.....KPLLPK/......KPLPK/.......KPPK/.......KPPK/........KPK/........KPK/.........K',.13*sin(t*3));
   stamp(13,29,0,8,'.........KPPPPPPPPPPPK/........KPLLLLLLLLPPPPK/.......KPPPPPPPPPPPPPPPK/....KKKKKKKKKKKKKKKKKKKKKKKKKK/..KKWWWWWWWWWWWWWWWWWWWWWWWWWWKK/.KWWWWWWCCCCWWWWWWWWWWWWWWWWWCCWK/KWWWWCCCCWWWWCCCCCCWWWWWWWWCCCWWK/KCCCCWWCCCCCCCCCCCCCCCCCWWCCWWCK/KCSTTCWWCCCCCCCKKKKKCCCCCCCWWCK/KSSSSSWWCCCCKKK.....KKKKCCCWCCK/KSSSSSTWCCKK............KKCCCCK/.KSSSSTKCK................KKKK/..KKKKKKK');
   stamp(22,29,6,2,'..PPPPPPPPPP/.PLLLLLLLLLPP/PPPPPPPPPPPPPP');
   stamp(35,38,3,2,'PP/PPP/.PPP/..PPP/...PPP/....PP/....PP/.....P',.15*sin(t*3));
   const rock=-.06+.055*pulse;
   const upper=(x,y,z,d,art)=>stamp(x,y,z,d,art,rock,26-x,29-y);
   upper(13,7,-2,5,'.......SSSS/......SSSS/....SSSSS/...SSSSS/..SSSSS/.SSSSS/KSSSSK/KCSSK/KCCCCK/KCCCCCWW/KCCCCCWWWW/KCCCCCCWWWWW/.CCCCCCCWWWWW/..KKKKCCCWWWW/......KKKCWWWW');
   upper(5,4,-4,3,'...........WWWWW/........WWWWWW/......WWWWWCC/.....WWWWCC/....WWCCC/...WWCC/..WWCC/.WWWCC/.WWWC/WWWWC/WWWWCC/.WWWCCC/..CCCCCC/...CCC');
   upper(29,4,-3,3,'WW/WWWW/CWWWW/.CWWWW/..CWWWWW/...CCWWWW/....CCCWWW/......CWCC/......WWCC/.....WWCC/....WWWCC/...WWWCC/..WWWC/.WWWC/WWWC/WWC/WC');
   upper(17,13,1,6,'...SSSSSS/...SSSSSS/..SSSSSSS/.WWWSSSSSS/WWWWWSSSSS/CCWWWWSSSSS/.CCWWWWSSSSS/..CCWWWWSSSSSS/...CCWWWWSSSSSSS/....CCWWWSSSSTSSSS/.....CWWWSSSTSSSSST/.....CWWWSSSSSTSSSTT/.....WWWWSTTSSSSSSSTT/....WWWWWSSSSTTSSSSSWW/...WWWWWCSSSSSSSTTSSSWW/..WWWWWCSSSSSSSSSSSTWWWW/.WWWCCCPLLLLLLLPPPPKCCWWW');
   upper(2,27,2,2,'...................WWWW/................WWWWWW/......WWWWWW..WWWWWW/....WWWWCCCCWWWWWW/...WWCC...CCCCCC/..WWCC/.WWCC/WWCC/WCC');
   upper(39,23,0,2,'......WW/....WWWWW/..WWWWCWWW/.WWCC...CCW/WWC......CC/WC');
   upper(25,21,5,4,'.......KKKKKK/....KKKWWWWWWK/..KSSSSSSSSSSSK/.KSSSSSSSSSSSSK/KSSSTTTTTTTSSSK/KTTTKKKKKKTTSSK/.KKK......KTTK/...........KK');
   const facePart=(x,y,z,d,art)=>stamp(x,y-pulse*.75,z,d,art,rock-.07,26-x,21-y);
   facePart(14,0,2,7,'.........W/........WWW..W/....W..WWWW.WW/....WWWWWWWWWW/...WWWWKKKKWWWW/WWWWWWKTSSSKWWW..W/WWWWWKSSSSSSKWWWWW/.WWWKSSSKKKSSKWWWW/..WKSSKKSSSSSSKWW/...SSSSSSSSSSSKWW/...SSSSSSSSSSSKWC/....SSSSSSSSSSKW/....SSSSSSSSSSK/....TSSSSSSSSSK/.....TSSSSSSSSK/......TTSSSSSS/.......TSSSSS/........TTTT');
   facePart(20,7,6,2,'....KKK/...KSSSK/..KK...K/.K');
   facePart(18.7,9,7,2,laugh>.42?'..KWWWWWWK/.KWWWWWWWWK/KRKKKKKKKKK/KKKKKKKKKKK/KKKKKKKKKKK/KRRRRRRRKKK/.KRRRRRRRK/..WWWWWWW/....TTTT':'..KWWWWWWK/.KWWWWWWWWK/KKKKKKKKKKK/KRRRRRRRKKK/.KRRRRRRRK/..WWWWWWW/...TTTTTT');
   facePart(12,6,8,2,'.........SS/........SS/.......SS/......SS/....SSS/...SSS/..SSS/.CSS/CCC');
  }
  return (kind,t,jump)=>{(kind==='sonic'?sonic:luffy)(t,jump);ctx.putImageData(image,0,0)};
 }
 // Marca impressa na superfície curva da caneca.
 const mark=document.createElement('canvas');mark.width=mark.height=100;
 const ink=mark.getContext('2d');
 ink.fillStyle='#141629';
 ink.fill(new Path2D('M35 5 L62 13 Q83 19 82 41 Q81 59 62 53 V28 Q62 22 56 22 V90 L35 83 Z M30 54 L10 61 Q-9 69 13 76 L30 81 V73 L22 71 Q17 70 24 67 L30 65 Z M60 62 Q79 56 94 63 Q106 69 91 75 L60 86 V77 L79 70 Q83 67 75 67 L60 71 Z'));
 function mug(ctx,t,jump){
  ctx.clearRect(0,0,240,240);ctx.save();
  ctx.translate(104,137-14*jump);ctx.rotate(-.15*jump);
  const yaw=.22*Math.sin(t*1.25)+.4*jump,tilt=.23+.04*Math.cos(t);
  const grad=ctx.createLinearGradient(-60,0,60,0);
  ['#9694bd','#fbfbff','#fff','#d6d7ed','#9293bb','#eeeaff'].forEach((v,i)=>grad.addColorStop([0,.17,.37,.72,.95,1][i],v));
  ctx.lineWidth=17;ctx.strokeStyle='#c3c2df';ctx.beginPath();ctx.moveTo(50,-32);ctx.bezierCurveTo(121*Math.cos(yaw),-56,117*Math.cos(yaw),35,48,35);ctx.stroke();
  ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke();
  // Projeção dos anéis de porcelana
  ctx.fillStyle=grad;
  for(let y=54;y>=-52;y--){
   const r=60-Math.max(0,y-46)**2*.14;
   ctx.beginPath();ctx.ellipse(0,y,r,r*tilt,0,0,7);ctx.fill();
  }
  for(const [r,y,color] of [[60,-52,'#fff'],[54,-52,'#a099a3'],[53,-49,'#502916'],[47,-48,'#29150f']]){
   ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,y,r,r*tilt,0,0,7);ctx.fill();
  }
  for(let i=0;i<100;i++){
   const a=yaw+(i-50)*.012;
   ctx.drawImage(mark,i,0,1,100,60*Math.sin(a),-29+60*Math.cos(a)*tilt,1.2,68);
  }
  for(let i=-1;i<=1;i++){
   const fog=ctx.createLinearGradient(0,-54,0,-118);
   fog.addColorStop(0,'#fff2');fog.addColorStop(.45,'#fff9');fog.addColorStop(1,'#dbcbff00');
   ctx.strokeStyle=fog;ctx.lineWidth=5+2*jump;ctx.beginPath();
   for(let j=0;j<70;j++)ctx.lineTo(i*18+Math.sin(j*.095-t*2+i)*(3+j*.09),-52-j);
   ctx.stroke();
  }
  ctx.restore();
 }
 function mini(selector,kind,title){
  const btn=document.createElement('button'),canvas=document.createElement('canvas');
  canvas.width=canvas.height=240;
  btn.type='button';btn.className='secret';
  btn.title=title;
  btn.setAttribute('aria-label',btn.title);
  btn.append(canvas);document.querySelector(selector).append(btn);
  const ctx=canvas.getContext('2d');
  const paint=kind==='mug'?null:stage(ctx);
  let visible=false,start=-2000,raf,last=-100;
  function draw(time){
   const motion=!paused&&!reduced.matches;
   if(motion&&visible)raf=requestAnimationFrame(draw);
   if(motion&&time-last<40)return;
   last=time;
   const t=motion?time/1000:0,p=Math.min(1,(time-start)/950),jump=motion?4*p*(1-p):0;
   if(kind==='mug')return mug(ctx,t,jump);
   paint(kind,t,jump);
  }
  function resume(){cancelAnimationFrame(raf);last=-100;if(visible)draw(performance.now())}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()}).observe(btn);
  btn.onclick=()=>{
   if(paused||reduced.matches){btn.style.background='radial-gradient(closest-side,#56e3bd55,transparent)';setTimeout(()=>btn.style.background='',650);return}
   start=performance.now();resume();
  };
  new MutationObserver(resume).observe(hero,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',resume);
 }
 mini('#projetos','mug','Brindar com a caneca de café PlayStation');
 mini('#tecnologias','sonic','Sonic confere o relógio e bate o pé');
 mini('#contato','luffy','Luffy ri enquanto flutua');
})();

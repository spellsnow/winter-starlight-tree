/* Luminous ice-field / snow-disc ground layer.
   The expensive frost texture, orbital tracks and golden halos are rendered once to an
   offscreen canvas; the animation loop only blits it and adds a few cheap light layers. */
(function(){
  const canvas=document.getElementById('groundField'),stage=document.getElementById('stage'),tree=document.getElementById('tree');
  if(!canvas||!stage||!tree)return;
  const ctx=canvas.getContext('2d');
  let dpr=1,W=0,H=0,cx=0,cy=0,rx=0,ry=0,baseY=0,lastStageW=0,lastStageH=0,lastWinW=0,lastWinH=0,staticCanvas=null,staticScale=1;
  function rng(seed){return function(){let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
  function makeTex(){
    const c=document.createElement('canvas');c.width=c.height=640;
    const g=c.getContext('2d');
    const rg=g.createRadialGradient(320,320,8,320,320,320);
    rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.14,'rgba(255,255,255,.99)');rg.addColorStop(.32,'rgba(248,251,255,.97)');
    rg.addColorStop(.5,'rgba(233,242,253,.92)');rg.addColorStop(.67,'rgba(212,226,245,.76)');rg.addColorStop(.82,'rgba(184,202,230,.48)');rg.addColorStop(.93,'rgba(153,174,208,.19)');rg.addColorStop(1,'rgba(124,146,182,0)');
    g.fillStyle=rg;g.beginPath();g.arc(320,320,320,0,6.283);g.fill();
    g.save();g.beginPath();g.arc(320,320,318,0,6.283);g.clip();
    const rnd=rng(20261224);
    for(let i=0;i<95;i++){
      const a=rnd()*6.283,rr=Math.sqrt(rnd())*300,x=320+Math.cos(a)*rr,y=320+Math.sin(a)*rr,rad=12+rnd()*64;
      const b=rnd(),col=b<.28?'255,255,255':b<.58?'238,246,255':b<.8?'216,231,250':b<.95?'197,216,243':'255,244,214';
      const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,'rgba('+col+','+(.04+rnd()*.12)+')');q.addColorStop(1,'rgba('+col+',0)');
      g.fillStyle=q;g.beginPath();g.arc(x,y,rad,0,6.283);g.fill();
    }
    g.globalCompositeOperation='source-over';
    for(let i=0;i<46;i++){
      const a=rnd()*6.283,rr=70+rnd()*235,x=320+Math.cos(a)*rr*.82,y=320+Math.sin(a)*rr*.82,len=18+rnd()*80,ang=a+(rnd()-.5)*1.4;
      g.strokeStyle='rgba(132,160,203,'+(.05+rnd()*.09)+')';g.lineWidth=.6+rnd()*1.5;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(ang)*len*.55+(rnd()-.5)*18,y+Math.sin(ang)*len*.55+(rnd()-.5)*18,x+Math.cos(ang)*len,y+Math.sin(ang)*len);g.stroke();
    }
    for(let i=0;i<190;i++){
      const a=rnd()*6.283,rr=Math.sqrt(rnd())*300,x=320+Math.cos(a)*rr,y=320+Math.sin(a)*rr,r=.45+rnd()*1.5;
      g.fillStyle=rnd()<.28?'rgba(208,158,72,'+(.26+rnd()*.38)+')':'rgba(112,148,202,'+(.18+rnd()*.36)+')';
      g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
    }
    g.restore();return c;
  }
  const iceTex=makeTex();
  const sparkSeeds=(()=>{const r=rng(411),a=[];for(let i=0;i<58;i++)a.push({ang:r()*6.283,rad:Math.sqrt(r())*.92,size:.38+r()*.65,sp:.6+r()*1.6,ph:r()*6.283});return a})();
  const halos=[[-.6,.34,.075],[.51,.46,.058],[-.18,-.47,.047],[.75,.16,.045],[-.81,.05,.05],[.25,.68,.036],[-.32,.7,.028]];

  function buildStatic(){
    const sc=staticScale;
    const c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);
    const g=c.getContext('2d');g.scale(sc,sc);
    // frozen lake
    g.save();g.translate(cx,cy);g.scale(rx/320,ry/320);g.drawImage(iceTex,-320,-320);g.restore();
    // soft snow drifts
    g.globalCompositeOperation='source-over';
    for(let i=0;i<3;i++){
      const ox=Math.sin(i*2.1)*rx*.16,oy=Math.cos(i*1.7)*ry*.12;
      g.save();g.translate(cx+ox,cy+oy);g.scale(1,ry/rx*.9);
      const q=g.createRadialGradient(0,0,0,0,0,rx*(.58+i*.08));q.addColorStop(0,i===1?'rgba(205,224,247,.26)':'rgba(255,255,255,.32)');q.addColorStop(.5,'rgba(222,235,251,.12)');q.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=q;g.beginPath();g.arc(0,0,rx*(.58+i*.08),0,6.283);g.fill();g.restore();
    }
    // orbital tracks
    g.save();g.translate(cx,cy);g.scale(1,ry/rx);
    const trk=[
      {r:rx*.97,lw:1.05,col:'rgba(187,141,52,.38)',dash:[2,9],blur:6},
      {r:rx*.8,lw:1,col:'rgba(113,143,188,.32)',dash:[1,7],blur:4},
      {r:rx*.65,lw:1.3,col:'rgba(190,144,56,.4)',dash:[],blur:6},
      {r:rx*.5,lw:1.05,col:'rgba(118,148,194,.34)',dash:[7,10],blur:5},
      {r:rx*.34,lw:1.1,col:'rgba(198,151,58,.42)',dash:[],blur:6}
    ];
    for(const k of trk){g.save();g.setLineDash(k.dash);g.lineWidth=k.lw;g.strokeStyle=k.col;g.shadowColor=k.col;g.shadowBlur=k.blur;g.beginPath();g.arc(0,0,k.r,0,6.283);g.stroke();g.restore()}
    for(let i=0;i<3;i++){
      const r=rx*(.42+i*.21),a0=i*1.8+.4,a1=a0+.55+i*.22;
      g.save();g.strokeStyle='rgba(215,169,82,.42)';g.lineWidth=1.5;g.shadowColor='rgba(236,188,92,.55)';g.shadowBlur=9;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke();g.restore();
    }
    // golden halo rings
    for(let i=0;i<halos.length;i++){
      const h=halos[i],hx=h[0]*rx,hy=h[1]*rx,hr=Math.max(11,h[2]*rx);
      g.save();g.strokeStyle='rgba(239,187,86,.82)';g.lineWidth=1.5;g.shadowColor='rgba(246,195,88,.85)';g.shadowBlur=14;
      g.beginPath();g.arc(hx,hy,hr,0,6.283);g.stroke();
      g.strokeStyle='rgba(250,216,146,.58)';g.lineWidth=.8;g.shadowBlur=8;g.beginPath();g.arc(hx,hy,hr*1.45,0,6.283);g.stroke();
      const q=g.createRadialGradient(hx,hy,0,hx,hy,hr*1.2);q.addColorStop(0,'rgba(255,221,151,.26)');q.addColorStop(1,'rgba(255,197,95,0)');g.fillStyle=q;g.beginPath();g.arc(hx,hy,hr*1.2,0,6.283);g.fill();g.restore();
    }
    // static ground dust
    for(let i=0;i<sparkSeeds.length;i++){const p=sparkSeeds[i],a=p.ang,rad=p.rad*rx,x=Math.cos(a)*rad,y=Math.sin(a)*rad;g.globalAlpha=.3+.36*((i*7)%10)/10;g.fillStyle=i%5===0?'#cfa057':'#6f92c7';g.beginPath();g.arc(x,y,p.size,0,6.283);g.fill()}
    g.globalAlpha=1;g.restore();
    staticCanvas=c;
  }

  function measure(){
    const sr=stage.getBoundingClientRect(),tr=tree.getBoundingClientRect();
    const sw=stage.clientWidth,sh=stage.clientHeight+48;
    if(!sw||!sh)return;
    dpr=Math.min(window.devicePixelRatio||1,1.6);
    W=sw;H=sh;staticScale=Math.min(dpr,1.5);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    cx=W*.5;baseY=(tr.top-sr.top)+tr.height*.874;rx=W*.47;ry=rx*.375;cy=baseY+8;
    if(cy+ry>H-4)cy=H-4-ry;
    lastStageW=stage.clientWidth;lastStageH=stage.clientHeight;lastWinW=innerWidth;lastWinH=innerHeight;
    buildStatic();
  }
  function drawFrame(now){
    requestAnimationFrame(drawFrame);
    if(stage.clientWidth!==lastStageW||innerHeight!==lastWinH||innerWidth!==lastWinW||!W)measure();
    if(!W||!staticCanvas)return;
    const t=now*.001;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(staticCanvas,0,0,W,H);
    ctx.save();ctx.globalCompositeOperation='lighter';
    // slow drifting mist (one cheap radial gradient)
    const ox=Math.sin(t*.09)*rx*.17,oy=Math.cos(t*.07)*ry*.14;
    ctx.save();ctx.translate(cx+ox,cy+oy);ctx.scale(1,ry/rx*.9);
    const q=ctx.createRadialGradient(0,0,0,0,0,rx*.6);q.addColorStop(0,'rgba(255,255,255,.13)');q.addColorStop(.45,'rgba(196,218,247,.06)');q.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=q;ctx.beginPath();ctx.arc(0,0,rx*.6,0,6.283);ctx.fill();ctx.restore();
    // twinkling ice dust (cheap small arcs)
    for(let i=0;i<sparkSeeds.length;i+=2){
      const p=sparkSeeds[i],a=p.ang,rad=p.rad*rx,tw=.25+.75*Math.pow(Math.max(0,Math.sin(t*(.7+p.sp)+p.ph)),4);
      ctx.globalAlpha=(.2+.55*tw);ctx.fillStyle=i%8===0?'#ffd67a':'#7fa2d6';ctx.beginPath();ctx.arc(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad+p.size*.5,p.size*.8,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
    // snow-light around roots, driven by real accumulation state
    const sn=Math.max(0,Math.min(1,window.treeState?.snow??0));
    if(sn>.02){
      ctx.save();ctx.translate(cx,cy+ry*.045);ctx.scale(1,ry/rx*.58);
      const rr=rx*(.34+.15*sn),sg=ctx.createRadialGradient(0,0,0,0,0,rr);
      sg.addColorStop(0,'rgba(255,253,244,'+(.42+.3*sn)+')');sg.addColorStop(.34,'rgba(255,245,220,'+(.28+.24*sn)+')');sg.addColorStop(.7,'rgba(250,228,183,'+(.12+.13*sn)+')');sg.addColorStop(1,'rgba(255,222,166,0)');
      ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,rr,0,6.283);ctx.fill();
      ctx.globalAlpha=.4+.3*sn;ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(0,0,rr*.36,0,6.283);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  window.addEventListener('resize',measure);measure();requestAnimationFrame(drawFrame);
})();

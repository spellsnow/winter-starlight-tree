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
    rg.addColorStop(0,'rgba(248,251,255,.96)');rg.addColorStop(.12,'rgba(224,236,255,.86)');rg.addColorStop(.29,'rgba(181,199,255,.66)');
    rg.addColorStop(.48,'rgba(122,141,239,.48)');rg.addColorStop(.68,'rgba(64,76,183,.29)');rg.addColorStop(.86,'rgba(24,29,93,.12)');rg.addColorStop(1,'rgba(6,8,30,0)');
    g.fillStyle=rg;g.beginPath();g.arc(320,320,320,0,6.283);g.fill();
    g.save();g.beginPath();g.arc(320,320,318,0,6.283);g.clip();
    const rnd=rng(20261224);
    for(let i=0;i<95;i++){
      const a=rnd()*6.283,rr=Math.sqrt(rnd())*300,x=320+Math.cos(a)*rr,y=320+Math.sin(a)*rr,rad=12+rnd()*64;
      const b=rnd(),col=b<.3?'255,252,246':b<.56?'214,230,255':b<.76?'170,168,255':b<.9?'105,121,244':'255,225,170';
      const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,'rgba('+col+','+(.05+rnd()*.13)+')');q.addColorStop(1,'rgba('+col+',0)');
      g.fillStyle=q;g.beginPath();g.arc(x,y,rad,0,6.283);g.fill();
    }
    g.globalCompositeOperation='lighter';
    for(let i=0;i<46;i++){
      const a=rnd()*6.283,rr=70+rnd()*235,x=320+Math.cos(a)*rr*.82,y=320+Math.sin(a)*rr*.82,len=18+rnd()*80,ang=a+(rnd()-.5)*1.4;
      g.strokeStyle='rgba(224,236,255,'+(.04+rnd()*.09)+')';g.lineWidth=.6+rnd()*1.5;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(ang)*len*.55+(rnd()-.5)*18,y+Math.sin(ang)*len*.55+(rnd()-.5)*18,x+Math.cos(ang)*len,y+Math.sin(ang)*len);g.stroke();
    }
    for(let i=0;i<190;i++){
      const a=rnd()*6.283,rr=Math.sqrt(rnd())*300,x=320+Math.cos(a)*rr,y=320+Math.sin(a)*rr,r=.45+rnd()*1.5;
      g.fillStyle=rnd()<.25?'rgba(255,232,175,'+(.25+rnd()*.45)+')':'rgba(235,244,255,'+(.16+rnd()*.45)+')';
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
    // drifting mist base
    g.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){
      const ox=Math.sin(i*2.1)*rx*.16,oy=Math.cos(i*1.7)*ry*.12;
      g.save();g.translate(cx+ox,cy+oy);g.scale(1,ry/rx*.9);
      const q=g.createRadialGradient(0,0,0,0,0,rx*(.58+i*.08));q.addColorStop(0,i===1?'rgba(153,165,255,.1)':'rgba(232,229,255,.075)');q.addColorStop(.5,'rgba(118,137,255,.035)');q.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=q;g.beginPath();g.arc(0,0,rx*(.58+i*.08),0,6.283);g.fill();g.restore();
    }
    // orbital tracks
    g.save();g.translate(cx,cy);g.scale(1,ry/rx);
    const trk=[
      {r:rx*.97,lw:1.05,col:'rgba(247,222,164,.35)',dash:[2,9],blur:8},
      {r:rx*.8,lw:1,col:'rgba(195,214,255,.3)',dash:[1,7],blur:5},
      {r:rx*.65,lw:1.3,col:'rgba(244,222,167,.36)',dash:[],blur:7},
      {r:rx*.5,lw:1.05,col:'rgba(187,207,255,.32)',dash:[7,10],blur:6},
      {r:rx*.34,lw:1.1,col:'rgba(255,229,166,.38)',dash:[],blur:7}
    ];
    for(const k of trk){g.save();g.setLineDash(k.dash);g.lineWidth=k.lw;g.strokeStyle=k.col;g.shadowColor=k.col;g.shadowBlur=k.blur;g.beginPath();g.arc(0,0,k.r,0,6.283);g.stroke();g.restore()}
    for(let i=0;i<3;i++){
      const r=rx*(.42+i*.21),a0=i*1.8+.4,a1=a0+.55+i*.22;
      g.save();g.strokeStyle='rgba(255,232,181,.28)';g.lineWidth=1.5;g.shadowColor='rgba(255,214,140,.8)';g.shadowBlur=10;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke();g.restore();
    }
    // golden halo rings
    for(let i=0;i<halos.length;i++){
      const h=halos[i],hx=h[0]*rx,hy=h[1]*rx,hr=Math.max(11,h[2]*rx);
      g.save();g.strokeStyle='rgba(255,224,152,.58)';g.lineWidth=1.5;g.shadowColor='rgba(255,202,102,.95)';g.shadowBlur=17;
      g.beginPath();g.arc(hx,hy,hr,0,6.283);g.stroke();
      g.strokeStyle='rgba(255,238,193,.32)';g.lineWidth=.8;g.shadowBlur=9;g.beginPath();g.arc(hx,hy,hr*1.45,0,6.283);g.stroke();
      const q=g.createRadialGradient(hx,hy,0,hx,hy,hr*1.2);q.addColorStop(0,'rgba(255,226,156,.15)');q.addColorStop(1,'rgba(255,197,95,0)');g.fillStyle=q;g.beginPath();g.arc(hx,hy,hr*1.2,0,6.283);g.fill();g.restore();
    }
    // static ground dust
    for(let i=0;i<sparkSeeds.length;i++){const p=sparkSeeds[i],a=p.ang,rad=p.rad*rx,x=Math.cos(a)*rad,y=Math.sin(a)*rad;g.globalAlpha=.28+.35*((i*7)%10)/10;g.fillStyle=i%5===0?'#ffe4a4':'#eaf3ff';g.beginPath();g.arc(x,y,p.size,0,6.283);g.fill()}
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
    const q=ctx.createRadialGradient(0,0,0,0,0,rx*.6);q.addColorStop(0,'rgba(226,230,255,.07)');q.addColorStop(.45,'rgba(135,151,255,.035)');q.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=q;ctx.beginPath();ctx.arc(0,0,rx*.6,0,6.283);ctx.fill();ctx.restore();
    // twinkling ice dust (cheap small arcs)
    for(let i=0;i<sparkSeeds.length;i+=2){
      const p=sparkSeeds[i],a=p.ang,rad=p.rad*rx,tw=.25+.75*Math.pow(Math.max(0,Math.sin(t*(.7+p.sp)+p.ph)),4);
      ctx.globalAlpha=(.12+.5*tw);ctx.fillStyle=i%8===0?'#ffe5a7':'#eef5ff';ctx.beginPath();ctx.arc(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad+p.size*.5,p.size*.8,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
    // snow-light around roots, driven by real accumulation state
    const sn=Math.max(0,Math.min(1,window.treeState?.snow??0));
    if(sn>.02){
      ctx.save();ctx.translate(cx,cy+ry*.045);ctx.scale(1,ry/rx*.58);
      const rr=rx*(.34+.15*sn),sg=ctx.createRadialGradient(0,0,0,0,0,rr);
      sg.addColorStop(0,'rgba(253,254,255,'+(.36+.28*sn)+')');sg.addColorStop(.34,'rgba(228,240,255,'+(.26+.24*sn)+')');sg.addColorStop(.7,'rgba(170,196,255,'+(.11+.12*sn)+')');sg.addColorStop(1,'rgba(140,165,250,0)');
      ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,rr,0,6.283);ctx.fill();
      ctx.globalAlpha=.35+.35*sn;ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(0,0,rr*.36,0,6.283);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  window.addEventListener('resize',measure);measure();requestAnimationFrame(drawFrame);
})();

/* High-value interactive features: gesture mirror, friend replies, fortune slips,
   personalised letters, and the starlight sleigh. */
(function(){
  const $ = s => document.querySelector(s);
  /* Netlify injects a fixed 'Powered by' iframe in production; reserve room for it on phones. */
  (function watchNetlifyBadge(){
    const mark=()=>{if(document.getElementById('nl-badge-frame')&&!document.body.classList.contains('has-nl-badge')){document.body.classList.add('has-nl-badge');requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}};
    mark();
    try{new MutationObserver(mark).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
    window.addEventListener('load',mark);
    [600,1600,3200,6000].forEach(ms=>setTimeout(mark,ms));
  })();
  const msg = () => $('#message');
  const allModals = () => [...document.querySelectorAll('.feature-modal.open')];
  function openFeature(id){
    const m=document.getElementById(id); if(!m)return;
    document.querySelectorAll('.feature-modal.open').forEach(x=>{if(x!==m)closeFeature(x.id)});
    m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');
  }
  function closeFeature(id){
    const m=document.getElementById(id); if(!m)return;
    m.classList.remove('open');m.setAttribute('aria-hidden','true');
    if(id==='gestureModal')stopGesture();
    if(!document.querySelector('.feature-modal.open,.guest-modal.open'))document.body.classList.remove('modal-open');
  }
  document.querySelectorAll('.feature-modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeFeature(m.id)}));
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeFeature(b.dataset.close)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const list=allModals();if(list.length){e.stopImmediatePropagation();list.forEach(m=>closeFeature(m.id))}}},true);

  /* ---------------- Friend's letters / replies ---------------- */
  const replyList=$('#replyList'),replyAuthor=$('#replyAuthor'),replyMessage=$('#replyMessage'),replySubmit=$('#replySubmit');
  let repliesCache=[];
  function replyTime(v){const d=new Date(v);return isNaN(d)?'':d.toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}
  function makeReplyCard(r){
    const card=document.createElement('article');card.className='reply-card';
    const head=document.createElement('div');head.className='rhead';
    const author=document.createElement('strong');author.textContent='✦ '+(r.author||'星光旅人');
    const time=document.createElement('time');time.textContent=replyTime(r.createdAt);
    head.append(author,time);
    const p=document.createElement('p');p.textContent=r.message||'';
    card.append(head,p);return card;
  }
  function renderReplies(items){
    replyList.innerHTML='';
    if(!items.length){const e=document.createElement('p');e.className='reply-empty';e.textContent='还没有回信，写下第一封吧。';replyList.append(e);return}
    items.forEach(r=>replyList.append(makeReplyCard(r)));
  }
  async function loadReplies(){
    replyList.innerHTML='<p class="reply-empty">正在读取树下的回信…</p>';
    try{const r=await fetch('/api/replies',{cache:'no-store'});if(!r.ok)throw new Error('http');const items=await r.json();repliesCache=Array.isArray(items)?items:[];renderReplies(repliesCache)}
    catch(e){replyList.innerHTML='<p class="reply-empty">回信服务正在赶来的路上，稍后再试。</p>'}
  }
  function openReplies(){openFeature('repliesModal');loadReplies();setTimeout(()=>replyAuthor&&replyAuthor.focus({preventScroll:true}),320)}
  if(replySubmit)replySubmit.onclick=async()=>{
    const author=replyAuthor.value.trim()||'星光旅人',text=replyMessage.value.trim();
    if(!text){msg().textContent='请先写下回信内容。';replyMessage.focus();return}
    replySubmit.disabled=true;const old=replySubmit.textContent;replySubmit.textContent='正在火漆封存…';
    try{
      const r=await fetch('/api/replies',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({author,message:text})});
      if(!r.ok)throw new Error(await r.text());
      const item=await r.json();repliesCache=[item,...repliesCache];renderReplies(repliesCache);replyAuthor.value='';replyMessage.value='';
      msg().textContent='回信已封存在树下，等风把它读给冬夜听。';
    }catch(e){msg().textContent='回信寄出失败：'+e.message}
    finally{replySubmit.disabled=false;replySubmit.textContent=old}
  };

  /* ---------------- Fortune slips (tap a gift) ---------------- */
  const FORTUNES=[
    {title:'冬夜暖炉签',good:'围炉夜话',item:'暖灯热茶',copy:'把这一年的故事，慢慢讲给愿意听的人。'},
    {title:'星河如愿签',good:'许愿成真',item:'口袋里的星星糖',copy:'你悄悄许下的愿望，已经有星星在替你对答案。'},
    {title:'松枝来信签',good:'拥抱久别的人',item:'一枝常青松',copy:'有些温暖不必赶路，它一直在你回家的方向。'},
    {title:'初雪相逢签',good:'在雪里散步',item:'一双毛绒手套',copy:'第一片雪落下时，记得给自己留一点慢慢走的时间。'},
    {title:'极光好运签',good:'抬头看夜空',item:'一杯热可可',copy:'你已经走过很远的路，今晚的星光专门为你亮着。'},
    {title:'铃铛回响签',good:'送出一个小礼物',item:'旧铜铃铛',copy:'让一声轻轻的问候，替你敲开某个人的好心情。'},
    {title:'圣诞树下签',good:'把心愿挂上树',item:'一颗金色星愿球',copy:'愿望说出来的时候，就已经开始朝你走来了。'},
    {title:'冬夜星光签',good:'早睡一个好觉',item:'窗边的一点星光',copy:'今夜的雪会替你把疲惫轻轻收好。'}
  ];
  let lastFortune=-1;
  function drawFortune(){
    let i=Math.floor(Math.random()*FORTUNES.length);if(i===lastFortune)i=(i+1)%FORTUNES.length;lastFortune=i;
    const f=FORTUNES[i];$('#fortuneTitle').textContent=f.title;$('#fortuneGood').textContent=f.good;$('#fortuneItem').textContent=f.item;$('#fortuneCopy').textContent=f.copy;
    openFeature('fortuneModal');msg().textContent='你轻轻碰了一下礼物，抽到了「'+f.title+'」。';
  }
  const fortuneAccept=$('#fortuneAccept');if(fortuneAccept)fortuneAccept.onclick=()=>{closeFeature('fortuneModal');msg().textContent='收下这句冬夜祝福，愿它一路生花。'};

  /* ---------------- Wish lightbox: tap any tree/nebula wish card ---------------- */
  const wishLightbox=$('#wishLightbox'),wishLightboxAuthor=$('#wishLightboxAuthor'),wishLightboxPhoto=$('#wishLightboxPhoto'),wishLightboxImg=$('#wishLightboxImg'),wishLightboxMessage=$('#wishLightboxMessage'),wishLightboxMeta=$('#wishLightboxMeta');
  if(wishLightboxImg)wishLightboxImg.addEventListener('error',()=>{if(wishLightboxPhoto)wishLightboxPhoto.hidden=true});
  function openWishLightbox(item){
    if(!item||!wishLightbox)return;
    const author=(item.author||'冬夜来信').trim()||'冬夜来信',text=(item.message||'愿你被星光温柔以待').trim();
    if(wishLightboxAuthor)wishLightboxAuthor.textContent=author;
    if(wishLightboxMessage){
      wishLightboxMessage.textContent='';
      if(/^https?:\/\/\S+$/i.test(text)){const a=document.createElement('a');a.href=text;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;wishLightboxMessage.append(a)}
      else wishLightboxMessage.textContent=text;
    }
    if(wishLightboxPhoto&&wishLightboxImg){
      if(item.photo){wishLightboxPhoto.hidden=false;wishLightboxImg.alt=author+'的星愿照片';wishLightboxImg.src=(typeof wishImageSrc==='function'?wishImageSrc(item.photo):item.photo)}
      else{wishLightboxPhoto.hidden=true;wishLightboxImg.removeAttribute('src')}
    }
    if(wishLightboxMeta){let date='';try{const d=new Date(item.createdAt);if(!isNaN(d))date=d.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})}catch(e){}wishLightboxMeta.textContent=(date?'许愿于 '+date+' · ':'')+'北极邮局 · 树下的星光'}
    openFeature('wishLightbox');
  }
  window.openWishLightbox=openWishLightbox;
  function wishHitAt(x,y){
    const wh=window.treeState&&window.treeState.wishHits;if(!wh||!wh.length)return null;
    for(let i=wh.length-1;i>=0;i--){const h=wh[i],dx=x-h.x,dy=y-h.y;let lx=dx,ly=dy;if(h.rot){const co=Math.cos(-h.rot),si=Math.sin(-h.rot);lx=dx*co-dy*si;ly=dx*si+dy*co}if((lx/h.rx)*(lx/h.rx)+(ly/h.ry)*(ly/h.ry)<=1)return h}
    return null;
  }

  // non-drag tap on a projected gift / tree wish card
  let press=null,moved=false;
  const stageEl=$('#stage'),treeCanvasEl=$('#particleTree');
  if(stageEl){
    stageEl.addEventListener('selectstart',e=>e.preventDefault());
    stageEl.addEventListener('dragstart',e=>e.preventDefault());
    stageEl.addEventListener('pointerdown',e=>{if(e.target.closest('#star,#nebulaWishes')){press=null;return}press={x:e.clientX,y:e.clientY};moved=false});
    stageEl.addEventListener('pointermove',e=>{
      if((window.treeState&&window.treeState.dragging)||e.target.closest('#star,#nebulaWishes'))return;
      const wh=window.treeState&&window.treeState.wishHits;
      if(!wh||!wh.length){if(stageEl.style.cursor==='pointer')stageEl.style.cursor='';return}
      const rect=treeCanvasEl.getBoundingClientRect();if(!rect.width)return;
      const x=(e.clientX-rect.left)*(window.treeState.w/rect.width),y=(e.clientY-rect.top)*(window.treeState.h/rect.height);
      const over=!!wishHitAt(x,y);
      stageEl.style.cursor=over?'pointer':'';
    });
    stageEl.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7)moved=true});
    stageEl.addEventListener('pointercancel',()=>{press=null});
    stageEl.addEventListener('pointerup',e=>{
      const p=press;press=null;
      if(!p||moved||e.target.closest('#star')||e.target.closest('#nebulaWishes'))return;
      const rect=treeCanvasEl.getBoundingClientRect();if(!rect.width)return;
      const x=(e.clientX-rect.left)*(window.treeState.w/rect.width),y=(e.clientY-rect.top)*(window.treeState.h/rect.height);
      const wh=window.treeState&&window.treeState.wishHits;
      if(wh&&wh.length){const hit=wishHitAt(x,y);if(hit){openWishLightbox(hit.item);return}}
      const hits=window.treeState&&window.treeState.giftHits;if(!hits||!hits.length)return;
      if(hits.some(h=>Math.hypot(x-h.x,y-h.y)<=h.r))drawFortune();
    });
  }

  /* ---------------- Sleigh ---------------- */
  const sleigh=document.getElementById('sleighRun');let sleighTimer=null;
  function runSleigh(){
    if(!sleigh)return;
    sleigh.classList.remove('run');void sleigh.offsetWidth;sleigh.classList.add('run');
    msg().textContent='雪橇划过夜空，载着星愿驶向北极。';
    try{
      if(typeof musicCtx!=='undefined'&&musicCtx){if(musicCtx.state==='suspended')musicCtx.resume().catch(()=>{});const now=musicCtx.currentTime;if(typeof playChime==='function')[1046.5,1318.5,1568,2093].forEach((f,i)=>playChime(f,now+i*.11,.85,.03))}
    }catch(e){}
    clearTimeout(sleighTimer);
    sleighTimer=setTimeout(()=>{sleigh.classList.remove('run');msg().textContent='雪橇载着礼物与祝福，消失在星光尽头。'},5500);
  }
  document.querySelector('#star')?.addEventListener('dblclick',e=>{e.preventDefault();runSleigh()});

  /* ---------------- Personalised starlight card ---------------- */
  const qp=new URLSearchParams(location.search);
  let customData={to:(qp.get('to')||'').slice(0,24),wish:(qp.get('wish')||'').slice(0,180),from:(qp.get('from')||'').slice(0,24),wax:['rose','gold','ice'].includes(qp.get('wax'))?qp.get('wax'):'rose'};
  const waxBackgrounds={
    rose:'radial-gradient(circle at 36% 28%,#dc7e63 0,#b05050 43%,#792b37 100%)',
    gold:'radial-gradient(circle at 36% 28%,#f2d995 0,#c7984f 44%,#75551f 100%)',
    ice:'radial-gradient(circle at 36% 28%,#b4e4f4 0,#5d87a8 46%,#27415c 100%)'
  };
  function applyWax(wax){const seal=document.querySelector('.env-seal');if(seal&&waxBackgrounds[wax])seal.style.background=waxBackgrounds[wax]}
  function applyCustomLetter(){
    if(!customData.to&&!customData.wish&&!customData.from&&customData.wax==='rose')return;
    const sal=document.querySelector('.letter-salutation');
    const ps=[...document.querySelectorAll('.letter-copy > p')];
    if(customData.to&&sal)sal.textContent='亲爱的'+customData.to+'：';
    if(customData.wish&&ps[1]){ps[1].textContent=customData.wish;if(ps[2])ps[2].style.display='none'}
    if(customData.from){const sg=document.querySelector('.letter-signoff p');if(sg)sg.textContent='— 来自'+customData.from}
    applyWax(customData.wax);
    if(customData.to||customData.wish||customData.from){
      const eb=document.querySelector('.editorial-hero .eyebrow');if(eb)eb.textContent='专属星光来信 · 2026';
      if(customData.to)document.title='致 '+customData.to+' · 冬夜星光来信';
    }
  }
  applyCustomLetter();
  function readCustomFields(){
    return {to:$('#customTo').value.trim().slice(0,24),wish:$('#customMessage').value.trim().slice(0,180),from:$('#customFrom').value.trim().slice(0,24),wax:(document.querySelector('input[name="wax"]:checked')||{value:'rose'}).value};
  }
  function openCustom(){
    $('#customTo').value=customData.to||'';$('#customMessage').value=customData.wish||'';$('#customFrom').value=customData.from||'';
    const w=document.querySelector('input[name="wax"][value="'+customData.wax+'"]');if(w)w.checked=true;
    $('#customResult').hidden=true;$('#customStatus').textContent='';openFeature('customModal');
  }
  function buildCustomUrl(){
    const d=readCustomFields();
    if(!d.to&&!d.wish&&!d.from)return '';
    const u=new URL(location.href);u.search='';u.hash='';
    if(d.to)u.searchParams.set('to',d.to);if(d.wish)u.searchParams.set('wish',d.wish);if(d.from)u.searchParams.set('from',d.from);if(d.wax!=='rose')u.searchParams.set('wax',d.wax);
    return u.toString();
  }
  const customBuild=$('#customBuild'),customPreview=$('#customPreview'),customCopy=$('#customCopy'),customShare=$('#customShare'),customLink=$('#customLink'),customResult=$('#customResult'),customStatus=$('#customStatus');
  if(customBuild)customBuild.onclick=()=>{
    const url=buildCustomUrl();
    if(!url){customStatus.textContent='请至少填写收信人称呼、正文或落款中的一个。';return}
    customData=readCustomFields();applyCustomLetter();
    customLink.value=url;customResult.hidden=false;customStatus.textContent='专属链接已生成，复制后发给朋友吧。';msg().textContent='专属星光贺卡已生成。';
  };
  if(customPreview)customPreview.onclick=()=>{
    const d=readCustomFields();if(!d.to&&!d.wish&&!d.from){customStatus.textContent='请先写下称呼、正文或落款。';return}
    customData=d;applyCustomLetter();closeFeature('customModal');
    const intro=document.querySelector('#intro');if(intro){intro.classList.remove('out');intro.classList.add('opening','letter');document.body.classList.remove('modal-open');setTimeout(()=>{const b=document.querySelector('#letterEnter');if(b)b.focus({preventScroll:true})},420)}
  };
  async function copyText(text){
    try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true}}catch(e){}
    try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch(e){return false}
  }
  if(customCopy)customCopy.onclick=async()=>{if(!customLink.value)return;const ok=await copyText(customLink.value);customStatus.textContent=ok?'链接已复制，去送给想送的人吧。':'复制失败，请长按或手动复制上面的链接。'};
  if(customShare)customShare.onclick=async()=>{const url=customLink.value||buildCustomUrl();if(!url){customStatus.textContent='请先生成专属链接。';return}try{if(navigator.share)await navigator.share({title:'一封冬夜星光来信',text:'拆开这封为你定制的星光来信 ✦',url});else{const ok=await copyText(url);customStatus.textContent=ok?'链接已复制，去分享给朋友吧。':'请手动复制链接。'}}catch(e){if(e.name!=='AbortError')customStatus.textContent='分享未完成，可复制链接发送。'}};

  /* ---------------- Hand gesture mirror (MediaPipe HandLandmarker) ---------------- */
  const gestureBtn=$('#gestureBtn'),gestureModal=$('#gestureModal'),gestureStage=$('#gestureStage'),gestureVideo=$('#gestureVideo'),gestureOverlay=$('#gestureOverlay'),gesturePlaceholder=$('#gesturePlaceholder'),gestureStatus=$('#gestureStatus');
  let gestureStream=null,gestureRunning=false,gestureModelLoading=false,gestureModelFailed=false,gestureRaf=0,handLandmarker=null,lastVidTime=-1,lastDetect=0;
  let pendingG='',pendingCount=0,lastCastAt=0;
  const CONNECTIONS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  function setGestureStatus(t){if(gestureStatus)gestureStatus.textContent=t}
  function stopGesture(){
    gestureRunning=false;cancelAnimationFrame(gestureRaf);
    if(gestureStream){gestureStream.getTracks().forEach(t=>t.stop());gestureStream=null}
    if(gestureVideo){gestureVideo.srcObject=null}
    if(gestureOverlay){const c=gestureOverlay.getContext('2d');c.clearRect(0,0,gestureOverlay.width,gestureOverlay.height)}
    if(gestureStage)gestureStage.classList.remove('live');
    if(gesturePlaceholder){gesturePlaceholder.style.display='flex';gesturePlaceholder.innerHTML='<b>✦</b><span>伸手 · 让星尘回应你</span>'}
    setGestureStatus('点击右上角手势按钮，再次打开星光镜头。');
  }
  function classifyHand(lm){
    if(!lm||lm.length<21)return '';
    const d=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y),wrist=lm[0];
    const ext=[8,12,16,20].map((tip,i)=>{const pip=[6,10,14,18][i];return d(tip,0)>d(pip,0)*1.04});
    const cnt=ext.filter(Boolean).length,scale=Math.max(.08,d(0,9));
    const pinch=d(4,8)/scale;
    if(pinch<.46&&cnt<=1)return 'heart';
    if(pinch<.5&&cnt>=2)return 'ok';
    if(cnt===0)return 'fist';
    if(cnt>=4)return 'palm';
    if(ext[0]&&ext[1]&&!ext[2]&&!ext[3])return 'peace';
    if(ext[0]&&!ext[1]&&!ext[2]&&!ext[3])return 'one';
    return '';
  }
  function drawGestureSkeleton(lm){
    if(!gestureOverlay||!gestureVideo)return;
    const w=gestureVideo.videoWidth||480,h=gestureVideo.videoHeight||360;
    if(gestureOverlay.width!==w||gestureOverlay.height!==h){gestureOverlay.width=w;gestureOverlay.height=h}
    const c=gestureOverlay.getContext('2d');c.clearRect(0,0,w,h);
    if(!lm)return;
    c.save();c.strokeStyle='rgba(255,226,158,.8)';c.lineWidth=Math.max(1.2,w*.004);c.shadowColor='#ffd77e';c.shadowBlur=10;
    for(const [a,b] of CONNECTIONS){c.beginPath();c.moveTo(lm[a].x*w,lm[a].y*h);c.lineTo(lm[b].x*w,lm[b].y*h);c.stroke()}
    c.fillStyle='#fff4cf';c.shadowBlur=14;
    for(const p of lm){c.beginPath();c.arc(p.x*w,p.y*h,Math.max(2,w*.007),0,6.283);c.fill()}
    c.restore();
  }
  function castGesture(g){
    if(!g)return;const cell=document.querySelector('.gesture-cell[data-gesture="'+g+'"]');if(cell){cell.classList.add('cast');setTimeout(()=>cell.classList.remove('cast'),780)}
    const fireBtn=document.querySelector('#fireBtn');
    if(g==='palm'){if(!window.treeState.scatterTarget&&fireBtn)fireBtn.click();msg().textContent='张掌 · 星尘散作星云。'}
    else if(g==='fist'){if(window.treeState.scatterTarget&&fireBtn)fireBtn.click();msg().textContent='握拳 · 星尘聚回树形。'}
    else if(g==='ok'){document.querySelector('#star')?.click()}
    else if(g==='peace'){for(let i=0;i<4;i++)setTimeout(()=>fire(W*(.18+Math.random()*.64),H*(.12+Math.random()*.34)),i*90);msg().textContent='比耶 · 星夜礼花绽放。'}
    else if(g==='one'){if(typeof snow==='function')snow()}
    else if(g==='heart'){runSleigh()}
  }
  document.querySelectorAll('.gesture-cell').forEach(btn=>btn.addEventListener('click',()=>{castGesture(btn.dataset.gesture);if(gestureRunning)setGestureStatus('已施放 · '+btn.textContent.trim())}));
  function gestureLoop(now){
    if(!gestureRunning)return;
    gestureRaf=requestAnimationFrame(gestureLoop);
    if(handLandmarker&&gestureVideo&&gestureVideo.readyState>=2&&gestureVideo.currentTime!==lastVidTime&&now-lastDetect>95){
      lastVidTime=gestureVideo.currentTime;lastDetect=now;
      let res=null;try{res=handLandmarker.detectForVideo(gestureVideo,now)}catch(e){}
      const lm=res&&res.landmarks&&res.landmarks[0]?res.landmarks[0]:null;
      drawGestureSkeleton(lm);
      const g=classifyHand(lm);
      if(g){pendingG=pendingG===g?pendingG:g;pendingCount=pendingG===g?pendingCount+1:1;
        if(pendingCount>=2&&now-lastCastAt>1500){lastCastAt=now;pendingCount=0;castGesture(g);setGestureStatus('已识别手势 · 施法中 ✦')}
      }else{pendingG='';pendingCount=0}
    }
  }
  let gestureModelPromise=null;
  function ensureGestureModel(){
    if(handLandmarker)return Promise.resolve(handLandmarker);
    if(gestureModelFailed)return Promise.reject(new Error('model failed'));
    if(!gestureModelPromise){
      gestureModelPromise=(async()=>{
        const mp=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/+esm');
        const vision=await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm');
        handLandmarker=await mp.HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.5});
        return handLandmarker;
      })();
      gestureModelPromise.catch(()=>{gestureModelFailed=true});
    }
    return gestureModelPromise;
  }
  async function startGesture(){
    if(gestureRunning||gestureModelLoading)return;
    gestureModelLoading=true;
    if(gesturePlaceholder)gesturePlaceholder.style.display='flex';
    setGestureStatus('正在请求摄像头权限…');
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('no camera api');
      gestureStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360}},audio:false});
      gestureVideo.srcObject=gestureStream;await gestureVideo.play();
      gestureStage.classList.add('live');gestureRunning=true;requestAnimationFrame(gestureLoop);
      if(handLandmarker){setGestureStatus('手势模型已就绪 · 保持手势片刻即可施法')}
      else{
        setGestureStatus('手势镜头已开启，正在唤醒手势模型…');
        try{await ensureGestureModel();setGestureStatus('手势模型已就绪 · 保持手势片刻即可施法')}
        catch(err){gestureModelFailed=true;setGestureStatus('手势模型加载失败，可直接点击下方手势按钮施法。')}
      }
    }catch(err){
      gestureModelLoading=false;gestureRunning=false;
      setGestureStatus('无法打开摄像头，可直接点击下方手势按钮施法。');
      if(gesturePlaceholder)gesturePlaceholder.style.display='flex';
    }
    gestureModelLoading=false;
  }
  // warm the hand model in the background so the mirror opens quickly
  setTimeout(()=>{if(!gestureModelFailed&&!handLandmarker)ensureGestureModel().then(()=>{if(gestureRunning)setGestureStatus('手势模型已就绪 · 保持手势片刻即可施法')}).catch(()=>{})},2600);
  if(gestureBtn)gestureBtn.onclick=()=>{openFeature('gestureModal');startGesture()};
  if(gestureModal)gestureModal.addEventListener('click',e=>{if(e.target===gestureModal)stopGesture()});
  // expose for close handler in this closure
  window.__stopGesture=stopGesture;
  // dock wiring
  const dockFriend=$('#dockFriend'),dockCustom=$('#dockCustom');
  if(dockFriend)dockFriend.onclick=openReplies;
  if(dockCustom)dockCustom.onclick=openCustom;
  window.__openReplies=openReplies;window.__openCustom=openCustom;window.__drawFortune=drawFortune;window.__runSleigh=runSleigh;
})();

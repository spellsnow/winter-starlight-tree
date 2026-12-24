/* WebGL / Three.js hero-tree renderer for the winter starlight tree.
   Uses the existing treeState particle set for layout, scatter and drag sync;
   adds real 3D metallic ornaments, foil shards, a gold tube ribbon and additive bloom. */
(function(){
  if(!window.THREE)return;
  const glCanvas=document.getElementById('glTree');
  const state=window.treeState||(typeof treeState!=='undefined'?treeState:null);
  if(!glCanvas||!state)return;
  let renderer,scene,camera,tiltGroup,yawGroup,contentGroup;
  let w=0,h=0,focal=0,dpr=1,lastSource=null,lastW=0,lastH=0,lastScatter=-1,lastCool=null;
  let pointsMat=null,ornMat=null,ribbonMat=null,ribbonCoreMat=null,foilMat=null;
  const PAL={pine:'#334bd8',teal:'#8050ee',gold:'#ffcc5c',ice:'#69b9ff',rose:'#ff6a83',white:'#fff4dc'};
  const palette=new Map();
  for(const k in PAL)palette.set(k,new THREE.Color(PAL[k]));
  const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_m=new THREE.Matrix4();

  function hexColor(k){return palette.get(k)||palette.get('gold')}

  function makeEnvironment(){
    const c=document.createElement('canvas');c.width=512;c.height=256;
    const g=c.getContext('2d');
    const base=g.createLinearGradient(0,0,0,256);
    base.addColorStop(0,'#080b25');base.addColorStop(.30,'#2b2b76');base.addColorStop(.50,'#d1a35b');base.addColorStop(.68,'#594287');base.addColorStop(1,'#090818');
    g.fillStyle=base;g.fillRect(0,0,512,256);
    const spots=[[148,112,88,'255,227,165'], [365,96,64,'255,231,190'], [250,174,120,'124,116,255'], [68,66,74,'255,181,110'], [435,168,72,'142,154,255']];
    for(const [x,y,r,col] of spots){
      const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,'rgba('+col+',.9)');rg.addColorStop(.42,'rgba('+col+',.35)');rg.addColorStop(1,'rgba('+col+',0)');
      g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2);
    }
    const tex=new THREE.CanvasTexture(c);tex.mapping=THREE.EquirectangularReflectionMapping;tex.colorSpace=THREE.SRGBColorSpace;
    const pm=new THREE.PMREMGenerator(renderer);
    const env=pm.fromEquirectangular(tex).texture;
    tex.dispose();pm.dispose();return env;
  }

  function init(){
    try{
      renderer=new THREE.WebGLRenderer({canvas:glCanvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    }catch(err){return false}
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.08;
    scene=new THREE.Scene();
    tiltGroup=new THREE.Group();yawGroup=new THREE.Group();contentGroup=new THREE.Group();
    scene.add(tiltGroup);tiltGroup.add(yawGroup);yawGroup.add(contentGroup);
    camera=new THREE.PerspectiveCamera(36,1,1,6000);
    camera.position.set(0,0,1000);camera.lookAt(0,0,0);
    scene.environment=makeEnvironment();
    scene.add(new THREE.AmbientLight(0xa6a7e8,.9));
    const key=new THREE.DirectionalLight(0xffe2b0,4.0);key.position.set(-2,3.5,4);scene.add(key);
    const rim=new THREE.DirectionalLight(0x8ca4ff,1.8);rim.position.set(3,1.5,-4);scene.add(rim);
    const fill=new THREE.DirectionalLight(0xffb18e,1.2);fill.position.set(2,-1.5,3);scene.add(fill);
    makePointsMaterial();
    window.TreeGLReady=true;
    document.body.classList.add('webgl-ready');
    return true;
  }

  const pointsVert=`
    attribute vec3 aGalaxy;
    attribute vec3 aColor;
    attribute vec3 aAlt;
    attribute float aSize;
    attribute float aAlpha;
    attribute float aDelay;
    attribute float aPhase;
    attribute float aSpeed;
    attribute float aKind;
    uniform float uScatter;
    uniform float uTime;
    uniform float uDPR;
    uniform float uFocal;
    uniform float uCool;
    uniform float uSizeMul;
    uniform float uAlphaMul;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vKind;
    varying float vEdge;
    void main(){
      float sc=clamp((uScatter-aDelay*.22)/(1.-aDelay*.22),0.,1.);
      sc=sc*sc*(3.-2.*sc);
      vec3 pos=mix(position,aGalaxy,sc);
      vec4 mv=modelViewMatrix*vec4(pos,1.0);
      vec4 clip=projectionMatrix*mv;
      gl_Position=clip;
      vec2 ndc=clip.xy/clip.w;
      float ed=min(min(ndc.x+1.0,1.0-ndc.x),min(ndc.y+1.0,1.0-ndc.y));
      vEdge=smoothstep(0.0,.17,ed);
      float pr=uFocal/max(1.0,-mv.z);
      gl_PointSize=max(1.0,aSize*uSizeMul*uDPR*pr);
      float tw=.68+.32*sin(uTime*aSpeed+aPhase);
      vColor=mix(aColor,aAlt,clamp(uCool,0.,1.));
      vAlpha=aAlpha*uAlphaMul*tw;
      vKind=aKind;
    }
  `;
  const pointsFrag=`
    varying vec3 vColor;
    varying float vAlpha;
    varying float vKind;
    varying float vEdge;
    void main(){
      vec2 uv=gl_PointCoord-0.5;
      float d=length(uv)*2.0;
      if(d>1.0)discard;
      float a;
      vec3 col;
      if(vKind>.5){
        float ray1=pow(max(0.,1.-abs(uv.x)*10.),3.)*pow(max(0.,1.-abs(uv.y)*1.5),2.);
        float ray2=pow(max(0.,1.-abs(uv.y)*10.),3.)*pow(max(0.,1.-abs(uv.x)*1.5),2.);
        float core=pow(max(0.,1.-d*1.65),3.);
        a=(ray1+ray2)*.82+core*.9;
        col=mix(vColor,vec3(1.,.955,.82),.58)*1.32;
      } else {
        float g=pow(max(0.,1.-d),2.6);
        float c=pow(max(0.,1.-d*1.65),2.2);
        col=vColor*(.78+.52*c);
        a=g*.6+c*.5;
      }
      gl_FragColor=vec4(col,a*vAlpha*vEdge);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `;

  function makePointsMaterial(){
    pointsMat=new THREE.ShaderMaterial({
      uniforms:{uScatter:{value:0},uTime:{value:0},uDPR:{value:1},uFocal:{value:1000},uCool:{value:0},uSizeMul:{value:1.28},uAlphaMul:{value:1.42}},
      vertexShader:pointsVert,fragmentShader:pointsFrag,
      transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending
    });
  }

  function clearContent(){
    while(contentGroup.children.length){
      const o=contentGroup.children.pop();
      if(o.geometry)o.geometry.dispose();
      if(o.material&&![pointsMat,ornMat,ribbonMat,ribbonCoreMat,foilMat].includes(o.material)){o.material.dispose()}
    }
    if(pointsMat)pointsMat.dispose();
    if(ornMat)ornMat.dispose();
    if(ribbonMat)ribbonMat.dispose();
    if(ribbonCoreMat)ribbonCoreMat.dispose();
    if(foilMat)foilMat.dispose();
    makePointsMaterial();
  }

  function randomGalaxy(){
    return [(Math.random()-.5)*w*.92,(Math.random()-.5)*h*.82,(Math.random()-.5)*w*.86];
  }

  function rebuild(){
    if(!renderer)return;
    w=state.w||350;h=state.h||445;focal=h*1.55;
    dpr=Math.min(window.devicePixelRatio||1,2);
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=THREE.MathUtils.radToDeg(2*Math.atan((h*.5)/focal));
    camera.position.set(0,0,focal);camera.near=1;camera.far=focal*4;camera.updateProjectionMatrix();camera.lookAt(0,0,0);
    clearContent();
    const arr=state.particles||[];
    const glow=[],foil=[],orn=[],ribbon=[];
    const gx=()=>randomGalaxy();
    const addGlow=(x,y,z,gal,key,alt,size,alpha,delay,phase,speed,kind)=>glow.push({p:[x,-y,-z],g:[gal[0],-gal[1],-gal[2]],c:hexColor(key),a:hexColor(alt||key),s:size,al:alpha,d:delay,ph:phase,sp:speed,k:kind||0});
    // existing GPU-ready particle set
    for(const p of arr){
      if(p.type==='ornament'){
        orn.push(p);
        const g=gx();addGlow(p.x,p.y,p.z,g,p.color,p.color,p.size*4.0,.23,p.delay,p.phase,p.speed,0);
        continue;
      }
      if(p.type==='ribbon'){
        ribbon.push(p);
        const g=gx();addGlow(p.x,p.y,p.z,g,'gold','gold',p.size*1.1,p.alpha,p.delay,p.phase,p.speed,0);
        addGlow(p.x,p.y,p.z,g,'gold','gold',p.size*4.0,.23,p.delay,p.phase,p.speed,0);
        continue;
      }
      if(p.shape==='foil'){foil.push(p);continue}
      const g=p.gx!==undefined?[Math.max(-w*.44,Math.min(w*.44,p.gx*.64)),p.gy,Math.max(-w*.42,Math.min(w*.42,p.gz*.72))]:gx();
      const kind=(p.type==='dust'&&p.color==='white')?1:0;
      addGlow(p.x,p.y,p.z,g,p.color,p.alt||p.color,p.size*(kind?1.65:1),p.alpha,p.delay,p.phase,p.speed,kind);
    }
    // extra deep blue/violet body particles to fill the cone
    const sizeK=Math.pow(Math.max(1,w/350),.85),baseR=w*.395,top=h*.132,treeH=h*.742;
    const extraCount=Math.round(2450*Math.pow(Math.max(1,w/350),.9));
    for(let i=0;i<extraCount;i++){
      const t=Math.pow(Math.random(),.63),R=baseR*Math.pow(Math.max(t,.02),.88)+1.5,a=Math.random()*6.283+t*2.1,rr=R*(.24+.76*Math.sqrt(Math.random()));
      const q=Math.random(),key=q<.38?'pine':q<.68?'teal':q<.84?'ice':q<.92?'gold':q<.97?'white':'teal',alt=(key==='gold')?'gold':(key==='white'?'gold':'ice');
      const gal=gx();
      addGlow(Math.cos(a)*rr,(top+t*treeH)-h*.5,Math.sin(a)*rr,gal,key,alt,(.9+Math.random()*2.0)*sizeK,.22+Math.random()*.42,Math.random(),Math.random()*6.28,.75+Math.random()*1.9,0);
    }
    // bright four-point glints on the tree
    const glintCount=Math.round(24*Math.min(1.6,sizeK));
    for(let i=0;i<glintCount;i++){
      const t=.12+Math.random()*.78,R=(baseR*Math.pow(t,.88)+4)*(1.02+Math.random()*.12),a=Math.random()*6.283,gal=gx();
      addGlow(Math.cos(a)*R,(top+t*treeH)-h*.5,Math.sin(a)*R,gal,Math.random()<.55?'white':'gold',Math.random()<.55?'white':'gold',(5.0+Math.random()*4.5)*sizeK,.62+Math.random()*.3,Math.random(),Math.random()*6.28,.9+Math.random()*2.1,1);
    }

    // ---- additive glow points ----
    const n=glow.length;
    const pos=new Float32Array(n*3),gal=new Float32Array(n*3),col=new Float32Array(n*3),alt=new Float32Array(n*3),sz=new Float32Array(n),al=new Float32Array(n),dl=new Float32Array(n),ph=new Float32Array(n),spd=new Float32Array(n),kd=new Float32Array(n);
    for(let i=0;i<n;i++){
      const q=glow[i],j=i*3;
      pos[j]=q.p[0];pos[j+1]=q.p[1];pos[j+2]=q.p[2];
      gal[j]=q.g[0];gal[j+1]=q.g[1];gal[j+2]=q.g[2];
      col[j]=q.c.r;col[j+1]=q.c.g;col[j+2]=q.c.b;
      alt[j]=q.a.r;alt[j+1]=q.a.g;alt[j+2]=q.a.b;
      sz[i]=q.s;al[i]=q.al;dl[i]=q.d;ph[i]=q.ph;spd[i]=q.sp;kd[i]=q.k;
    }
    const pg=new THREE.BufferGeometry();
    pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    pg.setAttribute('aGalaxy',new THREE.BufferAttribute(gal,3));
    pg.setAttribute('aColor',new THREE.BufferAttribute(col,3));
    pg.setAttribute('aAlt',new THREE.BufferAttribute(alt,3));
    pg.setAttribute('aSize',new THREE.BufferAttribute(sz,1));
    pg.setAttribute('aAlpha',new THREE.BufferAttribute(al,1));
    pg.setAttribute('aDelay',new THREE.BufferAttribute(dl,1));
    pg.setAttribute('aPhase',new THREE.BufferAttribute(ph,1));
    pg.setAttribute('aSpeed',new THREE.BufferAttribute(spd,1));
    pg.setAttribute('aKind',new THREE.BufferAttribute(kd,1));
    pointsMat.uniforms.uDPR.value=dpr;pointsMat.uniforms.uFocal.value=focal;pointsMat.uniforms.uScatter.value=state.scatter||0;pointsMat.uniforms.uCool.value=document.getElementById('star')?.classList.contains('blue')?1:0;
    const pts=new THREE.Points(pg,pointsMat);pts.frustumCulled=false;pts.renderOrder=10;contentGroup.add(pts);

    // ---- PBR gold foil shards ----
    if(foil.length){
      foilMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.9,roughness:.24,envMapIntensity:2.15,emissive:0x2b1905,emissiveIntensity:.34,transparent:true,opacity:1});
      const geo=new THREE.BoxGeometry(1,1,.065);
      const mesh=new THREE.InstancedMesh(geo,foilMat,foil.length);mesh.frustumCulled=false;
      for(let i=0;i<foil.length;i++){
        const p=foil[i];_p.set(p.x,-p.y,-p.z);
        _e.set(Math.random()*6.28,Math.random()*6.28,Math.random()*6.28);_q.setFromEuler(_e);
        _s.set(p.size*(.58+Math.random()*.68),p.size*(.55+Math.random()*.7),Math.max(1,p.size*.12));
        _m.compose(_p,_q,_s);mesh.setMatrixAt(i,_m);
        mesh.setColorAt(i,p.color==='white'?new THREE.Color('#fff0c0'):new THREE.Color('#ffcf6c'));
      }
      mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      contentGroup.add(mesh);
    }

    // ---- PBR metallic baubles ----
    if(orn.length){
      ornMat=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.9,roughness:.17,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:2.05,transparent:true,opacity:1,emissive:0x2c1904,emissiveIntensity:.36});
      const geo=new THREE.SphereGeometry(1,24,16);
      const mesh=new THREE.InstancedMesh(geo,ornMat,orn.length);mesh.frustumCulled=false;
      const gold=new THREE.Color('#ffc557'),rose=new THREE.Color('#ff627a'),ice=new THREE.Color('#77ccff');
      for(let i=0;i<orn.length;i++){
        const p=orn[i];_p.set(p.x,-p.y,-p.z);_q.setFromEuler(_e.set(i*.8,i*1.6,i*.3));
        _s.setScalar(p.size*.37);_m.compose(_p,_q,_s);mesh.setMatrixAt(i,_m);
        mesh.setColorAt(i,p.color==='rose'?rose:p.color==='ice'?ice:gold);
      }
      mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      contentGroup.add(mesh);
    }

    // ---- 3D gold ribbon (tube + glowing core) ----
    if(ribbon.length>3){
      const pts3=ribbon.map(p=>new THREE.Vector3(p.x,-p.y,-p.z));
      const curve=new THREE.CatmullRomCurve3(pts3,false,'centripetal');
      const seg=Math.min(520,Math.max(240,Math.round(ribbon.length*1.6)));
      ribbonMat=new THREE.MeshPhysicalMaterial({color:0xffd77e,metalness:.9,roughness:.2,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:2.05,emissive:0x5c3b11,emissiveIntensity:.45,transparent:true,opacity:1});
      const tubeGeo=new THREE.TubeGeometry(curve,seg,1.26*Math.pow(Math.max(1,w/350),.85),6,false);
      const tube=new THREE.Mesh(tubeGeo,ribbonMat);tube.frustumCulled=false;contentGroup.add(tube);
      ribbonCoreMat=new THREE.MeshBasicMaterial({color:0xfff4cb,transparent:true,opacity:.62,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
      const coreGeo=new THREE.TubeGeometry(curve,seg,Math.max(.45,.56*Math.pow(Math.max(1,w/350),.85)),5,false);
      const core=new THREE.Mesh(coreGeo,ribbonCoreMat);core.frustumCulled=false;core.renderOrder=2;contentGroup.add(core);
    }
    lastSource=state.particles;lastW=w;lastH=h;lastScatter=state.scatter;lastCool=null;
  }

  function frame(now){
    requestAnimationFrame(frame);
    if(!window.TreeGLReady)return;
    if(!state.particles)return;
    if(state.particles!==lastSource||state.w!==lastW||state.h!==lastH){rebuild();return}
    const sc=state.scatter||0,cool=document.getElementById('star')?.classList.contains('blue')?1:0;
    tiltGroup.rotation.x=state.tilt||0;
    yawGroup.rotation.y=state.angle||0;
    const fade=Math.max(0,1-sc*1.45);
    if(pointsMat){pointsMat.uniforms.uScatter.value=sc;pointsMat.uniforms.uTime.value=now*.001;pointsMat.uniforms.uCool.value=cool}
    if(ornMat){ornMat.opacity=fade;ornMat.visible=fade>.02}
    if(foilMat){foilMat.opacity=fade;foilMat.visible=fade>.02}
    if(ribbonMat){ribbonMat.opacity=fade;ribbonMat.visible=fade>.02}
    if(ribbonCoreMat){ribbonCoreMat.opacity=.62*fade;ribbonCoreMat.visible=fade>.02}
    if(lastCool!==cool){glCanvas.style.filter=cool?'hue-rotate(44deg) saturate(.92) brightness(1.06)':'';lastCool=cool}
    renderer.render(scene,camera);
  }

  if(init()){
    rebuild();
    requestAnimationFrame(frame);
  }
})();

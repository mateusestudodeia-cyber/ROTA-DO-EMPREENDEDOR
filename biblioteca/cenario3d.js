// Cenários 3D (three.js 0.158, MIT, em biblioteca/vendor) para personagens 2D por cima. Roda dentro do Chromium do render (WebGL por CPU).
// O render.js carrega este arquivo na página e chama window.C3D.desenhar({cena, u, dur, mov, luz}) antes de cada quadro.
// Cenas: cozinha (Dona Lúcia), quarto (Carlos). Movimentos de câmera: parado, dolly (aproxima), pan (desliza), orbita (gira leve), sobe.
// Luz: dia | noite. Convenção: chão em y=0, metros; a "linha do chão" dos personagens 2D fica perto de y=910 px na tela.
(function(){
  const T=THREE, cache={};
  let R=null;
  const cor=c=>new T.Color(c);
  const mat=(c,o={})=>new T.MeshLambertMaterial({color:cor(c),...o});
  function caixa(g,w,h,d,c,x,y,z,o={}){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
  function cil(g,rt,rb,h,c,x,y,z,seg=24){const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
  function textura(desenha,w=512,h=512,rep=[1,1]){const cv=document.createElement('canvas');cv.width=w;cv.height=h;desenha(cv.getContext('2d'),w,h);
    const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1]);t.colorSpace=T.SRGBColorSpace;return t}
  const xadrez=(a,b,n=8)=>(x,w,h)=>{for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=(i+j)%2?a:b;x.fillRect(i*w/n,j*h/n,w/n,h/n)}};
  const azulejo=(base,linha)=>(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.strokeStyle=linha;x.lineWidth=6;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*w/8,0);x.lineTo(i*w/8,h);x.stroke();x.beginPath();x.moveTo(0,i*h/8);x.lineTo(w,i*h/8);x.stroke()}};
  const madeira=(a,b)=>(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=4;for(let i=0;i<10;i++){x.beginPath();x.moveTo(0,i*h/10);x.lineTo(w,i*h/10);x.stroke()}for(let i=0;i<30;i++){x.beginPath();const y=Math.random()*h;x.moveTo(Math.random()*w,y);x.lineTo(Math.random()*w,y+3);x.stroke()}};

  function sala(g,{w=9,d=6,h=3.2,parede='#F3E3C3',rodape='#C98B5A',piso}){
    const chao=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:piso}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;g.add(chao);
    const fundo=new T.Mesh(new T.PlaneGeometry(w,h),mat(parede));fundo.position.set(0,h/2,-d/2);fundo.receiveShadow=true;g.add(fundo);
    [-1,1].forEach(s=>{const p=new T.Mesh(new T.PlaneGeometry(d,h),mat(parede));p.position.set(s*w/2,h/2,0);p.rotation.y=-s*Math.PI/2;p.receiveShadow=true;g.add(p)});
    caixa(g,w,.12,.04,rodape,0,.06,-d/2+.02);
  }
  function janela(g,x,y,z,{w=1.6,h=1.3,ceu='#9BD3F2',cortina='#C0503F'}){
    const vidro=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:cor(ceu)}));vidro.position.set(x,y,z+.01);g.add(vidro);
    // prédios ao longe dentro da janela (parallax quando a câmera anda)
    for(let i=0;i<5;i++){const b=new T.Mesh(new T.PlaneGeometry(w/6,h*(.3+.12*((i*7)%4))),new T.MeshBasicMaterial({color:cor(['#7FA9C9','#6E98BA','#8DB5D2'][i%3])}));b.position.set(x-w/2+w/10+i*w/5,y-h/2+b.geometry.parameters.height/2,z+.015);g.add(b);vidro.userData.predios=(vidro.userData.predios||[]).concat(b)}
    caixa(g,w+.16,.1,.12,'#FFFFFF',x,y+h/2,z+.05);caixa(g,w+.16,.1,.12,'#FFFFFF',x,y-h/2,z+.05);caixa(g,.08,h,.1,'#FFFFFF',x,y,z+.05);
    caixa(g,.08,h,.12,'#FFFFFF',x-w/2,y,z+.05);caixa(g,.08,h,.12,'#FFFFFF',x+w/2,y,z+.05);
    [-1,1].forEach(s=>caixa(g,.34,h+.4,.06,cortina,x+s*(w/2+.12),y-.05,z+.1));
    return vidro;
  }

  const CENAS={
    cozinha(){const g=new T.Group();
      sala(g,{parede:'#F6E7C8',piso:textura(xadrez('#E9E2D3','#C9BBA3'),512,512,[4,3])});
      // azulejo até a meia parede, atrás da bancada
      const az=new T.Mesh(new T.PlaneGeometry(9,1.5),new T.MeshLambertMaterial({map:textura(azulejo('#DDEFF2','#B7D3D9'),512,512,[6,1])}));az.position.set(0,.75,-2.99);g.add(az);
      // bancada em L + armários
      caixa(g,5.2,.9,.7,'#D9895A',-1.2,.45,-2.6);caixa(g,5.3,.08,.78,'#EDEDED',-1.2,.94,-2.6);
      for(let i=0;i<6;i++)caixa(g,.8,.7,.02,'#E39B6C',-3.4+i*.86,.45,-2.24);
      caixa(g,5.2,.7,.4,'#E39B6C',-1.2,2.3,-2.8);
      // fogão industrial de 4 bocas com panelas (vapor animado)
      caixa(g,1.1,.92,.75,'#BFC6CE',2.15,.46,-2.6);caixa(g,1.1,.04,.75,'#2B2B2B',2.15,.94,-2.6);
      const panelas=[[1.9,-2.45,.24,.26,'#A7B0BA'],[2.4,-2.75,.2,.3,'#C7CDD4']].map(([x,z,r,h,c])=>{cil(g,r,r*.95,h,c,x,.96+h/2,z);return [x,.96+h+.05,z]});
      // geladeira e prateleira com potes
      caixa(g,.85,1.9,.75,'#F4F4F4',3.9,.95,-2.55);caixa(g,.04,.5,.04,'#9AA3AC',3.5,1.3,-2.17);
      caixa(g,1.6,.06,.3,'#B5764A',-2.6,1.75,-2.85);[['#E4572E',-3.2],['#F6D776',-2.85],['#3FA34D',-2.5],['#1E88A8',-2.15]].forEach(([c,x])=>cil(g,.1,.1,.24,c,x,1.9,-2.85,16));
      const vidro=janela(g,.2,1.75,-3,{});
      // mesa com pilha de marmitas
      caixa(g,1.8,.08,1,'#C98B5A',-1.6,.78,.2);[[-2.35,-.25],[-.85,-.25],[-2.35,.65],[-.85,.65]].forEach(([x,z])=>caixa(g,.08,.76,.08,'#A86B40',x,.38,z));
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){caixa(g,.36,.12,.26,'#FFFFFF',-2.0+j*.42,.88+i*.13,.15);caixa(g,.37,.025,.27,'#7EC8F0',-2.0+j*.42,.955+i*.13,.15)}
      // luminária pendente
      cil(g,.02,.02,.9,'#333333',0,2.75,-.5,8);const cupula=cil(g,.12,.35,.25,'#E4572E',0,2.2,-.5);
      const fumaca=[];panelas.forEach(([x,y,z])=>{for(let i=0;i<3;i++){const m=new T.Mesh(new T.SphereGeometry(.09,12,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4,depthWrite:false}));m.position.set(x,y,z);m.userData={x0:x,y0:y};g.add(m);fumaca.push(m)}});
      g.userData={fumaca,predios:vidro.userData.predios,lamp:cupula,cam:{pos:[0,1.65,6.2],alvo:[0,1.15,-1],fov:42}};
      return g},
    quarto(){const g=new T.Group();
      sala(g,{w:8,parede:'#A8BFD8',rodape:'#8A5B3B',piso:textura(madeira('#9A6A45','#7E5333'),512,512,[3,3])});
      const vidro=janela(g,1.3,1.8,-3,{cortina:'#A0443A'});
      // cama, mesa de cabeceira, estante com livros, escrivaninha com notebook
      caixa(g,2.1,.35,1.3,'#7A5235',-2.2,.18,-2.2);caixa(g,2,.2,1.25,'#5579D2',-2.2,.45,-2.2);caixa(g,.5,.15,1.1,'#FFFFFF',-3.05,.62,-2.2);caixa(g,.15,.9,1.3,'#7A5235',-3.25,.45,-2.2);
      caixa(g,1.4,.05,.35,'#8A5B3B',3.0,1.5,-2.8);caixa(g,1.4,.05,.35,'#8A5B3B',3.0,2.0,-2.8);
      ['#E4572E','#F6D776','#3FA34D','#1E88A8','#B57EDC','#E4572E'].forEach((c,i)=>caixa(g,.12,.34,.22,c,2.45+i*.18,1.7,-2.8));
      caixa(g,1.5,.06,.7,'#C98B5A',2.8,.78,-1.9);[[2.15,-2.15],[3.45,-2.15],[2.15,-1.65],[3.45,-1.65]].forEach(([x,z])=>caixa(g,.06,.76,.06,'#A86B40',x,.38,z));
      caixa(g,.7,.03,.45,'#3A3F4A',2.8,.83,-1.9);const tela=caixa(g,.7,.45,.03,'#3A3F4A',2.8,1.06,-2.12);
      const brilho=new T.Mesh(new T.PlaneGeometry(.62,.37),new T.MeshBasicMaterial({color:cor('#7EC8F0')}));brilho.position.set(2.8,1.06,-2.1);g.add(brilho);
      g.userData={predios:vidro.userData.predios,tela:brilho,ceu:vidro,cam:{pos:[0,1.6,6.0],alvo:[0,1.1,-1],fov:42}};
      return g},
  };

  function montar(nome){
    if(cache[nome]) return cache[nome];
    const cena=new T.Scene(), g=CENAS[nome](); cena.add(g);
    const hemi=new T.HemisphereLight(0xffffff,0xb9a98f,1.25); cena.add(hemi);
    const sol=new T.DirectionalLight(0xfff1d6,1.6); sol.position.set(3,6,5); sol.castShadow=true; sol.shadow.mapSize.set(1024,1024);
    Object.assign(sol.shadow.camera,{left:-6,right:6,top:6,bottom:-6}); sol.shadow.radius=4; cena.add(sol);
    const lampada=new T.PointLight(0xffd27a,0,6); lampada.position.set(0,2.0,-.5); cena.add(lampada);
    cache[nome]={cena,g,hemi,sol,lampada,cam:new T.PerspectiveCamera(g.userData.cam.fov,16/9,.05,60)};
    return cache[nome];
  }
  const io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, cl=v=>Math.max(0,Math.min(1,v));

  window.C3D={
    cenas:Object.keys(CENAS),
    desenhar({cena='cozinha',u=0,dur=4,mov='dolly',luz='dia',forca=1}={}){
      const cv=document.getElementById('c3');
      if(!R){R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setSize(1920,1080,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputColorSpace=T.SRGBColorSpace}
      const S=montar(cena), base=S.g.userData.cam, k=io(cl(u/Math.max(.1,dur)))*forca;
      let [x,y,z]=base.pos, [ax,ay,az]=base.alvo;
      if(mov==='dolly'){z-=1.4*k;y-=.1*k}
      else if(mov==='pan'){x+=-1.2+2.4*k;ax+=-.6+1.2*k}
      else if(mov==='orbita'){const a=(-.18+.36*k);const r=z-az;x=ax+Math.sin(a)*r;z=az+Math.cos(a)*r}
      else if(mov==='sobe'){y+=.9*k;ay-=.15*k}
      S.cam.position.set(x,y,z);S.cam.lookAt(ax,ay,az);
      // luz do dia ou da noite (mesmo cenário, outra paleta)
      const noite=luz==='noite';
      S.hemi.intensity=noite?.35:1.25; S.sol.intensity=noite?.15:1.6; S.sol.color.set(noite?0x8fa6ff:0xfff1d6);
      S.lampada.intensity=noite?3.2:0; S.cena.background=cor(noite?'#141833':'#F6E7C8');
      (S.g.userData.predios||[]).forEach((b,i)=>b.material.color.set(noite?['#2B3157','#232848','#323a66'][i%3]:['#7FA9C9','#6E98BA','#8DB5D2'][i%3]));
      S.g.traverse(o=>{if(o.material&&o.material.isMeshBasicMaterial&&o.geometry.parameters&&o.geometry.parameters.width>1)o.material.color.set(noite?'#1D2350':'#9BD3F2')});
      // vida no cenário: vapor das panelas sobe, tela do notebook pisca de leve
      (S.g.userData.fumaca||[]).forEach((m,i)=>{const f=((u*.45+i/6)%1);m.position.y=m.userData.y0+f*.8;m.position.x=m.userData.x0+Math.sin(u*2+i)*.05;m.material.opacity=.5*Math.sin(f*Math.PI);m.scale.setScalar(.6+f*.9)});
      if(S.g.userData.tela) S.g.userData.tela.material.color.setHSL(.55,.75,.6+.05*Math.sin(u*3));
      R.render(S.cena,S.cam);
    }
  };
})();

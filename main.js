import * as THREE from 'three';

const canvas = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const errorBox = document.querySelector('#error');

try {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9c9c2');
  scene.fog = new THREE.Fog('#b9c9c2', 22, 52);

  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 5, 13);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x65705b, 2.1));
  const sun = new THREE.DirectionalLight(0xffedcf, 3.1);
  sun.position.set(-8, 15, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const mat = (color, roughness=0.82, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const floorMat = mat('#d9d6c9');
  const wallMat = mat('#e8e5d9');
  const darkGreen = mat('#173d35');
  const green = mat('#2e6b57');
  const gold = mat('#e6b85f', .55);
  const shelfMat = mat('#a7b0a7');
  const productMats = ['#d96e50','#e4b84f','#5c91a1','#77a66c','#ad83a7','#e5e0cf'].map(c=>mat(c));

  function box(w,h,d,material,x,y,z,cast=true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=true; scene.add(mesh); return mesh;
  }
  function cylinder(rt,rb,h,material,x,y,z) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; scene.add(mesh); return mesh;
  }

  // Main store shell
  box(30,.35,24,floorMat,0,-.2,0,false);
  box(30,7,.35,wallMat,0,3.3,-12,false);
  box(.35,7,24,wallMat,-15,3.3,0,false);
  box(.35,7,24,wallMat,15,3.3,0,false);
  box(30,.25,.35,darkGreen,0,6.65,-12,false);
  // Back wall accent panels
  for(let i=0;i<6;i++) box(4.5,3.1,.08,mat(i%2?'#e7e1d2':'#d9e2d8'),-12.5+i*5,2.2,-11.78,false);

  // Entrance facade and glowing sign
  box(10,2.5,.25,darkGreen,0,5.2,11.7,false);
  box(7.8,.72,.22,gold,0,5.15,11.52,false);
  // Sign letters as simple raised blocks
  const signLetters = ['M','I','M','A',' ','M','A','R','T'];
  const signX = -3.15;
  signLetters.forEach((letter,i)=>{
    if(letter===' ') return;
    const tile=box(.48,.48,.08,mat('#183a32'),signX+i*.78,5.15,11.36,false);
    tile.rotation.y=0;
  });

  // Ceiling beams and light panels
  for(let x=-12;x<=12;x+=6) {
    box(.16,.18,23,mat('#c6c7bd'),x,6.25,0,false);
    for(let z=-8;z<=8;z+=8) {
      const panel=box(3.2,.12,1.15,mat('#fff3d8',.35),x,6.08,z,false);
      panel.material.emissive=new THREE.Color('#fff0ce'); panel.material.emissiveIntensity=.45;
    }
  }

  // Aisle shelves: two long runs with visible tiers and colorful packages
  function makeShelf(x,z, length=7, label='KEBUTUHAN HARIAN') {
    box(length,2.6,.65,shelfMat,x,1.35,z);
    box(length+.12,.12,.78,darkGreen,x,2.72,z);
    for(let level=0;level<4;level++) {
      const y=.48+level*.62;
      box(length+.08,.07,.82,mat('#d6d8d0'),x,y,z+.02,false);
      for(let p=0;p<Math.floor(length/.42);p++) {
        const px=x-length/2+.28+p*.42;
        const h=.28+(p%3)*.07;
        const pm=productMats[(p+level)%productMats.length];
        if((p+level)%3===0){
          const bottle=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,h,16),pm);
          bottle.position.set(px,y+.08+h/2,z-.02);bottle.castShadow=true;scene.add(bottle);
          const neck=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.09,12),gold);
          neck.position.set(px,y+.08+h+.045,z-.02);scene.add(neck);
        } else if((p+level)%3===1){
          const pouch=new THREE.Mesh(new THREE.CapsuleGeometry(.12,h*.38,4,10),pm);
          pouch.scale.z=.72;pouch.position.set(px,y+.08+h/2,z-.02);pouch.castShadow=true;scene.add(pouch);
        } else {
          const carton=new THREE.Mesh(new THREE.BoxGeometry(.23,h,.27),pm);
          carton.position.set(px,y+.08+h/2,z-.02);carton.castShadow=true;scene.add(carton);
          const top=new THREE.Mesh(new THREE.ConeGeometry(.16,.12,4),pm);
          top.rotation.y=Math.PI/4;top.position.set(px,y+.08+h+.06,z-.02);scene.add(top);
        }
      }
    }
    // Shelf end caps
    box(.12,2.8,.9,mat('#73877c'),x-length/2,1.38,z);
    box(.12,2.8,.9,mat('#73877c'),x+length/2,1.38,z);
  }
  makeShelf(-7,-6.7,7,'CEMILAN');
  makeShelf(1,-6.7,7,'KEBUTUHAN');
  makeShelf(9,-6.7,7,'MINUMAN');
  makeShelf(-7,-1.2,7);
  makeShelf(1,-1.2,7);
  makeShelf(9,-1.2,7);

  // Aisle header signs
  function sign(text,x,z,color='#f0c36e') {
    const board=box(2.6,.48,.12,darkGreen,x,3.05,z);
    const stripe=box(2.35,.06,.05,mat(color),x,2.82,z-.08,false);
    // little decorative bulbs
    for(let i=-1;i<=1;i++) cylinder(.045,.045,.06,gold,x+i*.75,3.05,z-.11);
  }
  sign('A',-7,-6.7); sign('B',1,-6.7); sign('C',9,-6.7);
  sign('D',-7,-1.2); sign('E',1,-1.2); sign('F',9,-1.2);

  // Checkout counter
  box(5.4,1.15,1.5,darkGreen,10.4,.58,7.5);
  box(5.5,.12,1.58,gold,10.4,1.2,7.5);
  box(1.1,.12,.85,mat('#242c2a',.3),9.2,1.3,7.25);
  box(.55,.22,.4,mat('#77a8a0',.25),9.2,1.45,7.25);
  // Conveyor belt stripes
  for(let i=0;i<7;i++) box(.035,.012,1.25,mat('#71817a'),8.2+i*.35,1.27,7.5,false);

  // Shopping carts near entrance
  for(let i=0;i<3;i++) {
    const x=-8+i*1.5,z=8.5;
    box(.9,.08,1.15,mat('#8c9995',.45,.55),x,1.05,z);
    for(const dx of [-.38,.38]) for(const dz of [-.45,.45]) {
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.07,16),mat('#252a28'));
      wheel.rotation.z=Math.PI/2; wheel.position.set(x+dx,.85,z+dz); scene.add(wheel);
    }
    for(let j=0;j<5;j++) box(.035,.55,.035,mat('#9aa7a2',.4,.55),x-.4+j*.2,1.34,z-.48,false);
    box(.8,.05,.05,mat('#9aa7a2',.4,.55),x,1.62,z-.48,false);
  }

  // Decorative plants at the entrance
  function plant(x,z) {
    cylinder(.42,.48,.5,mat('#9a7556'),x,.25,z);
    for(let i=0;i<7;i++) {
      const leaf=new THREE.Mesh(new THREE.ConeGeometry(.16,.85,7),mat('#477b5b'));
      leaf.position.set(x+Math.sin(i)*.28,.95+((i%2)*.12),z+Math.cos(i)*.28);
      leaf.rotation.z=(Math.sin(i)*.35); scene.add(leaf);
    }
  }
  plant(-12,9); plant(12,9);

  // Floor aisle markings
  for(let z=-9;z<=5;z+=2.8) {
    box(28,.018,.035,mat('#b7b6a9'),0,.0,z,false);
  }

  // Welcome desk / promo island
  box(3.5,.9,1.5,green,-11,.45,3.2);
  box(3.6,.12,1.6,gold,-11,.96,3.2);
  box(2.8,.38,.08,darkGreen,-11,1.35,2.42);
  for(let i=0;i<5;i++) {
    cylinder(.22,.22,.5,productMats[i],-12+i*.5,1.3,3.2);
  }



  // MIMA: detailed semi-realistic 3D avatar with face, layered hair and articulated limbs.
  const player = new THREE.Group();
  scene.add(player);
  player.position.set(0, 0, 8.2);
  const skin = mat('#d9a47f', .78);
  const hair = mat('#30231f', .62);
  const outfit = mat('#b86e86', .68);
  const outfitLight = mat('#e9c6cf', .72);
  const pants = mat('#354b59', .78);
  const shoes = mat('#eee9df', .48);
  const dark = mat('#382b29', .5);
  const eyeWhite = mat('#fff8ee', .35);
  const iris = mat('#49352d', .32);
  const lip = mat('#9b565b', .55);
  function part(geometry, material, x,y,z, parent=player) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
  }
  // legs and shoes
  const leftLeg = part(new THREE.CapsuleGeometry(.145,.58,6,12), pants, -.17,.63,0);
  const rightLeg = part(new THREE.CapsuleGeometry(.145,.58,6,12), pants, .17,.63,0);
  const playerHeadGroup = new THREE.Group();
  playerHeadGroup.position.set(0,2.27,0);
  player.add(playerHeadGroup);
  const headParts = player.children.filter(o => o.position.y >= 2.1);
  headParts.forEach(o => { player.remove(o); playerHeadGroup.add(o); o.position.y -= 2.27; });
  part(new THREE.SphereGeometry(.17,16,12), shoes, -.17,.16,-.035).scale.set(1,.58,1.45);
  part(new THREE.SphereGeometry(.17,16,12), shoes, .17,.16,-.035).scale.set(1,.58,1.45);
  // torso, collar and waist
  const torso=part(new THREE.CapsuleGeometry(.31,.57,8,16), outfit, 0,1.42,0);
  part(new THREE.SphereGeometry(.18,16,12), outfitLight, 0,1.79,-.035).scale.set(1,.48,.55);
  part(new THREE.CylinderGeometry(.24,.26,.16,18), pants, 0,1.02,0);
  // arms with sleeves and hands
  const leftArm=part(new THREE.CapsuleGeometry(.105,.52,6,12), outfit, -.39,1.42,0);
  const rightArm=part(new THREE.CapsuleGeometry(.105,.52,6,12), outfit, .39,1.42,0);
  const leftHand=part(new THREE.SphereGeometry(.105,14,12), skin, -.42,1.08,-.005);
  const rightHand=part(new THREE.SphereGeometry(.105,14,12), skin, .42,1.08,-.005);
  // neck and head
  part(new THREE.CylinderGeometry(.095,.11,.22,16), skin, 0,1.96,0);
  const head=part(new THREE.SphereGeometry(.3,32,24), skin, 0,2.27,0);
  head.scale.set(.91,1.12,.9);
  // hair cap and back volume
  const hairCap=part(new THREE.SphereGeometry(.315,32,20,0,Math.PI*2,0,Math.PI*.62), hair, 0,2.34,-.025);
  part(new THREE.SphereGeometry(.29,24,18), hair, 0,2.18,.13).scale.set(1.02,1.1,.82);
  for(const s of [-1,1]){
    const lock=part(new THREE.CapsuleGeometry(.075,.48,6,12),hair,s*.245,2.12,.015);
    lock.rotation.z=s*.08;
    part(new THREE.SphereGeometry(.052,12,10),skin,s*.285,2.25,-.015);
    // eyes, brows and cheeks on the front (-Z)
    part(new THREE.SphereGeometry(.045,16,12),eyeWhite,s*.105,2.29,-.253).scale.set(1,.75,.35);
    part(new THREE.SphereGeometry(.022,14,10),iris,s*.105,2.29,-.271).scale.set(1,1,.5);
    part(new THREE.SphereGeometry(.012,10,8),dark,s*.105,2.29,-.281);
    const brow=part(new THREE.CapsuleGeometry(.018,.075,3,8),dark,s*.105,2.365,-.255);
    brow.rotation.z=s*.12;
    part(new THREE.SphereGeometry(.052,14,10),mat('#d58d83',.85),s*.18,2.17,-.225).scale.set(1,.55,.25);
  }
  part(new THREE.SphereGeometry(.035,12,10),skin,0,2.22,-.285).scale.set(.7,1,.6);
  part(new THREE.CapsuleGeometry(.018,.055,3,8),lip,0,2.14,-.263).rotation.z=Math.PI/2;
  // small hair fringe
  for(let i=-1;i<=1;i++){
    const fringe=part(new THREE.SphereGeometry(.095,16,12),hair,i*.12,2.48,-.12);
    fringe.scale.set(1.25,.55,.75);
  }
  // Invisible collision bounds around major shelf runs, walls and checkout.
  const blockers = [
    {x:0,z:-6.7,hx:14.5,hz:.78}, {x:0,z:-1.2,hx:14.5,hz:.78},
    {x:-14.65,z:0,hx:.45,hz:11.5}, {x:14.65,z:0,hx:.45,hz:11.5},
    {x:0,z:-11.75,hx:14.5,hz:.4}, {x:10.4,z:7.5,hx:2.9,hz:1.0},
    {x:-11,z:3.2,hx:1.9,hz:1.0}
  ];
  const playerRadius=.42;
  function blocked(x,z) {
    if(x < -13.9 || x > 13.9 || z < -11.1 || z > 10.9) return true;
    return blockers.some(b => Math.abs(x-b.x) < b.hx+playerRadius && Math.abs(z-b.z) < b.hz+playerRadius);
  }

  // Input: keyboard plus on-screen touch pad.
  const keys = new Set();
  addEventListener('keydown', e => {
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase());
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  const touchState={forward:false,back:false,left:false,right:false};
  document.querySelectorAll('[data-move]').forEach(btn=>{
    const key=btn.dataset.move;
    const down=e=>{e.preventDefault();touchState[key]=true;};
    const up=e=>{e.preventDefault();touchState[key]=false;};
    btn.addEventListener('pointerdown',down);
    btn.addEventListener('pointerup',up);
    btn.addEventListener('pointercancel',up);
    btn.addEventListener('pointerleave',up);
  });
  const status=document.querySelector('#status');
  const help=document.querySelector('#help');
  const speed=4.1;
  let last=performance.now(), walkTime=0;
  const cameraOffset=new THREE.Vector3(0,2.65,5.4);
  const lookTarget=new THREE.Vector3();

  const desiredCamera=new THREE.Vector3();


  // Stage 4: branded products with varied realistic package silhouettes and printed labels.
  const cart = [];
  const catalog = [
    {name:'Biskuit Penghilang Manyun',brand:'HAPPY CRUNCH',detail:'BUTTER COOKIES',price:8500,color:'#e8b84f',accent:'#9a4e2b',kind:'box',x:-10.0,z:5.5},
    {name:'Susu Anti Ngambek',brand:'MIMA FRESH',detail:'FULL CREAM MILK',price:12000,color:'#8bc6df',accent:'#f8f3df',kind:'carton',x:-6.0,z:4.5},
    {name:'Mi Instan Kesabaran',brand:'MI GOKIL',detail:'AYAM SPESIAL',price:3500,color:'#e56e43',accent:'#f5d16d',kind:'noodle',x:-2.5,z:5.3},
    {name:'Cokelat Peluluh Hati',brand:'SWEET MOOD',detail:'DARK CHOCOLATE',price:15000,color:'#704536',accent:'#e8c18a',kind:'chocolate',x:3.0,z:5.2},
    {name:'Jus Penambah Kesabaran',brand:'FRESH DAY',detail:'MANGO JUICE',price:9500,color:'#e7a33c',accent:'#f7e4b4',kind:'bottle',x:6.2,z:3.8}
  ];
  function packageLabel(brand, detail, color, accent, kind, productName) {
    const canvasLabel=document.createElement('canvas');
    canvasLabel.width=512; canvasLabel.height=700;
    const c=canvasLabel.getContext('2d');
    c.fillStyle=color; c.fillRect(0,0,512,700);
    c.fillStyle='rgba(255,255,255,.16)'; c.fillRect(18,18,476,664);
    c.strokeStyle=accent; c.lineWidth=12; c.strokeRect(24,24,464,652);
    c.fillStyle=accent; c.fillRect(32,45,448,105);
    c.fillStyle='#fffaf0'; c.textAlign='center'; c.font='bold 48px Arial';
    c.fillText(brand,256,112);
    c.fillStyle=accent; c.font='bold 29px Arial'; c.fillText(detail,256,195);
    c.fillStyle='#2b2925'; c.font='bold 25px Arial'; c.fillText(productName.toUpperCase(),256,245,{maxWidth:450});
    // simple food illustration built into the printed label
    c.fillStyle='rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(256,390,142,122,0,0,Math.PI*2); c.fill();
    c.fillStyle=color; c.beginPath(); c.ellipse(256,390,112,91,0,0,Math.PI*2); c.fill();
    c.fillStyle=accent;
    if(kind==='bottle'){
      c.beginPath(); c.arc(256,385,70,0,Math.PI*2); c.fill();
      c.fillStyle='#fff3d1'; c.beginPath(); c.arc(256,385,44,0,Math.PI*2); c.fill();
      c.fillStyle=accent; c.beginPath(); c.arc(285,360,15,0,Math.PI*2); c.fill();
    } else {
      for(let i=0;i<5;i++){c.beginPath();c.arc(205+i*25,380+(i%2)*28,23,0,Math.PI*2);c.fill();}
    }
    c.fillStyle=accent; c.font='bold 26px Arial'; c.fillText('SPECIAL EDITION',256,565);
    c.fillStyle='#fffaf0'; c.font='bold 22px Arial'; c.fillText('MIMA MART COLLECTION',256,620);
    const tex=new THREE.CanvasTexture(canvasLabel); tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  }
  const productObjects=[];
  function addProduct(item){
    const g=new THREE.Group();
    const baseMat=new THREE.MeshPhysicalMaterial({color:item.color,roughness:item.kind==='bottle'?.22:.42,metalness:item.kind==='chocolate'?.18:0,clearcoat:.45,clearcoatRoughness:.25});
    const accentMat=new THREE.MeshStandardMaterial({color:item.accent,roughness:.38});
    let w=.58,h=.82,d=.34;
    if(item.kind==='carton'){
      w=.58;h=.9;d=.42;
      const body=new THREE.Mesh(new THREE.BoxGeometry(w,h-.12,d),baseMat); body.position.y=h/2-.06;g.add(body);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(.42,.28,4),baseMat); roof.rotation.y=Math.PI/4;roof.position.y=h-.02;g.add(roof);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.09,20),accentMat);cap.position.set(.12,h+.16,0);g.add(cap);
    } else if(item.kind==='bottle'){
      w=.42;h=.92;d=.42;
      const liquid=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.62,32),baseMat);liquid.position.y=.39;g.add(liquid);
      const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.2,24,16),baseMat);shoulder.scale.set(1,.55,1);shoulder.position.y=.72;g.add(shoulder);
      const neck=new THREE.Mesh(new THREE.CylinderGeometry(.095,.12,.18,24),baseMat);neck.position.y=.84;g.add(neck);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.1,24),accentMat);cap.position.y=.98;g.add(cap);
    } else if(item.kind==='noodle'){
      w=.72;h=.66;d=.16;
      const pouch=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),baseMat);pouch.position.y=.39;g.add(pouch);
      for(const yy of [.08,.7]){const seam=new THREE.Mesh(new THREE.BoxGeometry(w+.025,.055,d+.025),accentMat);seam.position.y=yy;g.add(seam);}
      for(let j=-2;j<=2;j++){const fold=new THREE.Mesh(new THREE.BoxGeometry(.025,.7,.025),accentMat);fold.position.set(j*.13,.39,.095);g.add(fold);}
    } else if(item.kind==='chocolate'){
      w=.7;h=.48;d=.2;
      const bar=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),baseMat);bar.position.y=.32;g.add(bar);
      for(let x=-1;x<=1;x++)for(let y=0;y<2;y++){
        const tile=new THREE.Mesh(new THREE.BoxGeometry(.19,.16,.035),accentMat);tile.position.set(x*.2,.25+y*.17,.12);g.add(tile);
      }
    } else {
      w=.6;h=.72;d=.3;
      const pack=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.32,6,16),baseMat);pack.scale.set(1,.9,.62);pack.position.y=.38;g.add(pack);
      const seal=new THREE.Mesh(new THREE.BoxGeometry(.56,.07,.32),accentMat);seal.position.y=.75;g.add(seal);
    }
    // Printed front label plane faces the entrance/player.
    const texture=packageLabel(item.brand,item.detail,item.color,item.accent,item.kind,item.name);
    const labelMat=new THREE.MeshBasicMaterial({map:texture,transparent:false});
    const label=new THREE.Mesh(new THREE.PlaneGeometry(w*.88,h*.76),labelMat);
    label.position.set(0,h*.48,d*.52+.012);g.add(label);
    // Small display plinth and soft shadow
    const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.42,.45,.09,32),mat('#d5d1c4',.65));
    plinth.position.y=.045;g.add(plinth);
    g.position.set(item.x,.02,item.z);
    g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    scene.add(g);productObjects.push({group:g,item,taken:false});
  }
  catalog.forEach(addProduct);

  // A small push-cart that follows Mima.
  const cartGroup=new THREE.Group();
  const cartMetal=mat('#9aa7a2',.38,.55);
  const cartBasket=new THREE.Mesh(new THREE.BoxGeometry(1.05,.68,.8),cartMetal);
  cartBasket.position.y=1.05; cartBasket.castShadow=true; cartGroup.add(cartBasket);
  const cartBase=new THREE.Mesh(new THREE.BoxGeometry(1.12,.1,.86),darkGreen);
  cartBase.position.y=.68; cartGroup.add(cartBase);
  for(const dx of [-.43,.43]) for(const dz of [-.32,.32]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,14),mat('#252a28'));
    wheel.rotation.z=Math.PI/2; wheel.position.set(dx,.52,dz); cartGroup.add(wheel);
  }
  const handle=new THREE.Mesh(new THREE.BoxGeometry(1.0,.08,.08),gold);
  handle.position.set(0,1.43,.48); cartGroup.add(handle);
  scene.add(cartGroup);

  const cartCount=document.querySelector('#cartCount');
  const cartItems=document.querySelector('#cartItems');
  const cartTotal=document.querySelector('#cartTotal');
  const interaction=document.querySelector('#interaction');
  const interactionText=document.querySelector('#interactionText');
  const actionButton=document.querySelector('#actionButton');
  const toast=document.querySelector('#toast');
  const endingScreen=document.querySelector('#endingScreen');
  const endingButton=document.querySelector('#endingButton');
  const endingSignature=document.querySelector('#endingSignature');
  function showEnding(){
    endingScreen.classList.add('visible');
    endingScreen.setAttribute('aria-hidden','false');
    endingButton.focus();
  }
  endingButton.addEventListener('click',()=>{
    endingSignature.hidden=false;
    endingButton.textContent='SENYUMAN MIMA ❤️';
    endingButton.disabled=true;
    endingButton.classList.add('opened');
  });

  let nearby=null, toastTimer=null, checkoutDone=false;

  function rupiah(n){return 'Rp'+n.toLocaleString('id-ID');}
  function refreshCart(){
    cartCount.textContent=cart.length+' barang';
    cartItems.innerHTML=cart.length?cart.map(p=>`<div>• ${p.name} — ${rupiah(p.price)}</div>`).join(''):'Keranjang masih kosong.';
    cartTotal.textContent=rupiah(cart.reduce((sum,p)=>sum+p.price,0));
  }
  function notify(message){
    toast.textContent=message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
  }
  function distanceTo(x,z){return Math.hypot(player.position.x-x,player.position.z-z);}
  function findNearby(){
    let best=null, bestDistance=2.0;
    for(const obj of productObjects){
      if(obj.taken) continue;
      const d=distanceTo(obj.item.x,obj.item.z);
      if(d<bestDistance){bestDistance=d;best={type:'product',object:obj};}
    }
    // Checkout interaction point, in front of the counter.
    const checkoutDistance=distanceTo(7.2,7.2);
    if(checkoutDistance<2.5 && checkoutDistance<bestDistance+0.35){
      best={type:'checkout'}; bestDistance=checkoutDistance;
    }
    return best;
  }
  function interact(){
    if(!nearby) return;
    if(nearby.type==='product'){
      const obj=nearby.object;
      if(obj.taken) return;
      obj.taken=true; scene.remove(obj.group); cart.push(obj.item); refreshCart();
      notify(obj.item.name+' masuk keranjang!');
      nearby=null;
    } else if(nearby.type==='checkout'){
      if(!cart.length){notify('Keranjang masih kosong. Ambil barang dulu, Mima!');return;}
      const total=cart.reduce((sum,p)=>sum+p.price,0);
      notify('Pembayaran berhasil! Total '+rupiah(total)+'. Terima kasih, Mima! ❤️');
      cart.length=0; refreshCart(); checkoutDone=true;
      status.textContent='MIMA · BELANJA SELESAI';\n      showEnding();
    }
    updateInteraction();
  }
  function updateInteraction(){
    nearby=findNearby();
    if(!nearby){interaction.hidden=true;return;}
    interaction.hidden=false;
    if(nearby.type==='product'){
      interactionText.textContent=nearby.object.item.name+' · '+rupiah(nearby.object.item.price);
      actionButton.textContent='AMBIL · E';
    } else {
      interactionText.textContent=cart.length?'Bayar belanjaan di kasir':'Kasir MIMA MART';
      actionButton.textContent='BAYAR · E';
    }
  }
  actionButton.addEventListener('click',interact);
  addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='e' && !e.repeat){e.preventDefault();interact();}
  });


  // Realistic-looking shoppers: varied outfits, hair, faces, arms and walking motion.
  const shoppers=[];
  function makeShopper(index){
    const npc=new THREE.Group();
    const npcSkin=mat(index===0?'#b97e5f':'#e0ad8c',.78);
    const npcHair=mat(index===0?'#211b19':'#59402d',.62);
    const shirt=mat(index===0?'#6c91a7':'#c17b69',.7);
    const trousers=mat(index===0?'#303d4a':'#514a60',.82);
    const shoe=mat('#e8e2d8',.55);
    const eyeMat=mat('#382a25',.35);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.48,7,14),shirt);torso.position.y=1.12;npc.add(torso);
    const headNpc=new THREE.Mesh(new THREE.SphereGeometry(.235,24,18),npcSkin);headNpc.scale.set(.9,1.12,.9);headNpc.position.y=1.72;npc.add(headNpc);
    const capNpc=new THREE.Mesh(new THREE.SphereGeometry(.245,24,16,0,Math.PI*2,0,Math.PI*.62),npcHair);capNpc.position.set(0,1.79,-.015);npc.add(capNpc);
    const backHair=new THREE.Mesh(new THREE.SphereGeometry(.23,20,14),npcHair);backHair.scale.set(1,1.15,.7);backHair.position.set(0,1.67,.1);npc.add(backHair);
    for(const s of [-1,1]){
      const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),eyeMat);eye.position.set(s*.085,1.73,-.208);npc.add(eye);
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.43,5,10),shirt);arm.position.set(s*.32,1.12,0);arm.rotation.z=s*.12;npc.add(arm);
      const hand=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),npcSkin);hand.position.set(s*.34,.84,0);npc.add(hand);
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.48,5,10),trousers);leg.position.set(s*.13,.53,0);npc.add(leg);
      const foot=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.34),shoe);foot.position.set(s*.13,.13,-.04);npc.add(foot);
    }
    npc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    npc.position.set(-5+index*3,0,8.8-index*.8);scene.add(npc);
    const limbs=npc.children.filter(o=>o.geometry?.type==='CapsuleGeometry');
    return {group:npc,phase:index*2.4,originX:-5+index*3,
      legs:limbs.filter(o=>o.position.y===.53),arms:limbs.filter(o=>o.position.y===1.12),head:headNpc};
  }
  shoppers.push(makeShopper(0),makeShopper(1),makeShopper(2));

  loading.style.display='none';
  function animate(now=performance.now()) {
    requestAnimationFrame(animate);
    const dt=Math.min((now-last)/1000,.04); last=now;
    let forward=(keys.has('w')||keys.has('arrowup')||touchState.forward?1:0)-(keys.has('s')||keys.has('arrowdown')||touchState.back?1:0);
    let turn=(keys.has('a')||keys.has('arrowleft')||touchState.left?1:0)-(keys.has('d')||keys.has('arrowright')||touchState.right?1:0);
    // A/D rotate the character; W/S move in the direction she faces.
    player.rotation.y += turn*2.2*dt;
    const moving=Math.abs(forward)>.01;
    if(moving) {
      const nx=player.position.x-Math.sin(player.rotation.y)*forward*speed*dt;
      const nz=player.position.z-Math.cos(player.rotation.y)*forward*speed*dt;
      if(!blocked(nx,player.position.z)) player.position.x=nx;
      if(!blocked(player.position.x,nz)) player.position.z=nz;
      walkTime+=dt*10;
      player.position.y=Math.abs(Math.sin(walkTime))*.035;
      leftArm.rotation.x=Math.sin(walkTime)*.48;
      rightArm.rotation.x=-Math.sin(walkTime)*.48;
      leftLeg.rotation.x=-Math.sin(walkTime)*.52;
      rightLeg.rotation.x=Math.sin(walkTime)*.52;
      playerHeadGroup.rotation.y=Math.sin(walkTime*.5)*.035;
    } else {
      player.position.y=THREE.MathUtils.lerp(player.position.y,0,.2);
      leftArm.rotation.x=THREE.MathUtils.lerp(leftArm.rotation.x,0,.2);
      rightArm.rotation.x=THREE.MathUtils.lerp(rightArm.rotation.x,0,.2);
      leftLeg.rotation.x=THREE.MathUtils.lerp(leftLeg.rotation.x,0,.2);
      rightLeg.rotation.x=THREE.MathUtils.lerp(rightLeg.rotation.x,0,.2);
      playerHeadGroup.rotation.y=THREE.MathUtils.lerp(playerHeadGroup.rotation.y,0,.12);
    }
    torso.scale.y=1+Math.sin(now*.0018)*.012;
    desiredCamera.copy(cameraOffset).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y).add(player.position);
    camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));
    lookTarget.set(player.position.x,1.35+player.position.y,player.position.z);
    camera.lookAt(lookTarget);
    const cartTarget=new THREE.Vector3(player.position.x+Math.sin(player.rotation.y)*1.15,0,
                           player.position.z+Math.cos(player.rotation.y)*1.15);
    cartGroup.position.lerp(cartTarget,1-Math.pow(.002,dt));
    cartGroup.rotation.y=THREE.MathUtils.lerp(cartGroup.rotation.y,player.rotation.y,1-Math.pow(.002,dt));
    updateInteraction();
    shoppers.forEach((npc,i)=>{
      npc.phase += dt*(i?0.72:0.58);
      npc.group.position.x=npc.originX+Math.sin(npc.phase)*1.65;
      npc.group.position.z=8.55+Math.cos(npc.phase*.72+i)*.62;
      npc.group.rotation.y=Math.atan2(Math.cos(npc.phase)*1.65,-Math.sin(npc.phase*.72+i)*.45);
      npc.legs.forEach((leg,j)=>{leg.rotation.x=Math.sin(npc.phase*4+j*Math.PI)*.38;});
      npc.arms.forEach((arm,j)=>{arm.rotation.x=Math.sin(npc.phase*4+j*Math.PI+Math.PI)*.24;});
      npc.head.rotation.y=Math.sin(npc.phase*.8)*.08;
    });
    renderer.render(scene,camera);
  }
  animate();

  addEventListener('resize',()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(innerWidth,innerHeight);
  });
} catch (err) {
  console.error(err);
  loading.style.display='none';
  errorBox.hidden=false;
}

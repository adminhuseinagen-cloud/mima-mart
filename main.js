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
        box(.26,h,.34,productMats[(p+level)%productMats.length],px,y+.08+h/2,z-.02);
        if(p%4===0) box(.08,.08,.35,gold,px,y+.08+h+.02,z-.02,false);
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


  // Player avatar: generic stylized-realistic female character built from 3D meshes.
  const player = new THREE.Group();
  scene.add(player);
  player.position.set(0, 0, 8.2);
  const skin = mat('#d9a47f', .9);
  const hair = mat('#33251f', .9);
  const outfit = mat('#b66c83', .78);
  const pants = mat('#394b58', .9);
  const shoes = mat('#eee7dc', .75);
  const face = new THREE.Group();
  function part(geometry, material, x,y,z, parent=player) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
  }
  // torso, waist and legs
  part(new THREE.CapsuleGeometry(.34,.62,5,10), outfit, 0,1.43,0);
  part(new THREE.SphereGeometry(.3,16,12), skin, 0,1.93,0);
  part(new THREE.CapsuleGeometry(.17,.58,4,8), pants, -.17,.65,0);
  part(new THREE.CapsuleGeometry(.17,.58,4,8), pants, .17,.65,0);
  part(new THREE.BoxGeometry(.27,.13,.42), shoes, -.17,.12,.08);
  part(new THREE.BoxGeometry(.27,.13,.42), shoes, .17,.12,.08);
  // arms
  const leftArm=part(new THREE.CapsuleGeometry(.105,.55,4,8), outfit, -.43,1.42,0);
  const rightArm=part(new THREE.CapsuleGeometry(.105,.55,4,8), outfit, .43,1.42,0);
  leftArm.rotation.z=-.13; rightArm.rotation.z=.13;
  // neck, head, hair and simple face details
  part(new THREE.CylinderGeometry(.105,.12,.2,12), skin, 0,2.08,0);
  const head=part(new THREE.SphereGeometry(.29,20,16), skin, 0,2.38,0);
  const hairCap=part(new THREE.SphereGeometry(.305,20,14,0,Math.PI*2,0,Math.PI*.65), hair, 0,2.43,-.035);
  part(new THREE.SphereGeometry(.12,14,10), hair, 0,2.22,-.19);
  // ears
  part(new THREE.SphereGeometry(.055,10,8), skin, -.29,2.36,0);
  part(new THREE.SphereGeometry(.055,10,8), skin, .29,2.36,0);
  // small hair side locks
  part(new THREE.CapsuleGeometry(.07,.35,4,8), hair, -.25,2.22,-.02);
  part(new THREE.CapsuleGeometry(.07,.35,4,8), hair, .25,2.22,-.02);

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

  // Stage 3: collectible products, cart, checkout and friendly NPCs.
  const cart = [];
  const catalog = [
    {name:'Biskuit Senyum',price:8500,color:'#e5b84f',x:-10.0,z:5.5},
    {name:'Susu Mima',price:12000,color:'#6ca6c5',x:-6.0,z:4.5},
    {name:'Mi Instan Bahagia',price:3500,color:'#d96e50',x:-2.5,z:5.3},
    {name:'Cokelat Mood Booster',price:15000,color:'#8a5b46',x:3.0,z:5.2},
    {name:'Jus Anti Manyun',price:9500,color:'#77a66c',x:6.2,z:3.8}
  ];
  const productObjects = [];
  const productMaterials = catalog.map(item => mat(item.color,.55));
  catalog.forEach((item,index)=>{
    const group=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(.48,.62,.38),productMaterials[index]);
    body.position.y=.42; body.castShadow=true; group.add(body);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.09,12),gold);
    cap.position.set(0,.78,0); group.add(cap);
    group.position.set(item.x,.04,item.z);
    scene.add(group);
    productObjects.push({group,item,taken:false});
  });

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
      status.textContent='MIMA · BELANJA SELESAI';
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

  // Two simple animated shoppers wandering in the open entrance area.
  const shoppers=[];
  for(let i=0;i<2;i++){
    const npc=new THREE.Group();
    const shirt=mat(i?'#6f8eae':'#d18b62');
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.55,4,8),shirt);
    body.position.y=1.1; npc.add(body);
    const faceNpc=new THREE.Mesh(new THREE.SphereGeometry(.22,14,12),skin);
    faceNpc.position.y=1.72; npc.add(faceNpc);
    const hairNpc=new THREE.Mesh(new THREE.SphereGeometry(.23,14,10),hair);
    hairNpc.position.set(0,1.78,-.025); npc.add(hairNpc);
    npc.position.set(-5+i*3,0,8.8-i*.8); scene.add(npc);
    shoppers.push({group:npc,phase:i*2.4,originX:-5+i*3});
  }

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
    } else {
      player.position.y=THREE.MathUtils.lerp(player.position.y,0,.2);
      leftArm.rotation.x=THREE.MathUtils.lerp(leftArm.rotation.x,0,.2);
      rightArm.rotation.x=THREE.MathUtils.lerp(rightArm.rotation.x,0,.2);
    }
    desiredCamera.copy(cameraOffset).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y).add(player.position);
    camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));
    lookTarget.set(player.position.x,1.35+player.position.y,player.position.z);
    camera.lookAt(lookTarget);
    cartGroup.position.set(player.position.x+Math.sin(player.rotation.y)*1.15,0,
                           player.position.z+Math.cos(player.rotation.y)*1.15);
    cartGroup.rotation.y=player.rotation.y;
    updateInteraction();
    shoppers.forEach((npc,i)=>{
      npc.phase += dt*(i?0.55:0.42);
      npc.group.position.x=npc.originX+Math.sin(npc.phase)*1.15;
      npc.group.position.z=8.6+Math.cos(npc.phase*.8)*.35;
      npc.group.rotation.y=Math.sin(npc.phase)*.25;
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

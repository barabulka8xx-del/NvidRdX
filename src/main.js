import './style.css';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = false;

const W = 64, H = 64, TW = 32, TH = 16;
const terrain = new Uint8Array(W * H);
const buildings = [], props = [];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (x, y, n = 0) => {
  let v = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(n + 7, 1442695041);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967295;
};
const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : terrain[y * W + x];
const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) terrain[y * W + x] = v; };

// City plan: connected streets, sidewalks, small plazas and deliberately placed building lots.
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const rx = x % 10, ry = y % 10;
  let t = 0; // grass / courtyard
  if (rx <= 1 || ry <= 1) t = 2; // asphalt
  else if (rx === 2 || ry === 2 || rx === 9 || ry === 9) t = 1; // pavement
  if ((x > 43 && x < 59 && y > 43 && y < 59)) t = (rx === 4 || ry === 5) ? 1 : 5; // riverside park
  if (x > 55 && y > 50) t = 4; // water
  set(x, y, t);
}
const palettes = [
  { wall:'#b87955', light:'#e2ad78', dark:'#744d42', roof:'#493d46', trim:'#f0c995', glass:'#8db5b7' },
  { wall:'#778a91', light:'#b5c1b8', dark:'#485b68', roof:'#3d5363', trim:'#d6c9a8', glass:'#8dbcc2' },
  { wall:'#d1b58a', light:'#f0d7a8', dark:'#8d705d', roof:'#66515a', trim:'#f6e6c2', glass:'#789da8' },
  { wall:'#9a777c', light:'#c69a91', dark:'#624d5c', roof:'#3d3e54', trim:'#e8c4a2', glass:'#a2c1c0' },
  { wall:'#71866c', light:'#a6b28a', dark:'#465c50', roof:'#3d514a', trim:'#d8d0a6', glass:'#8db1a4' },
  { wall:'#8c8580', light:'#c1b6a3', dark:'#5b5a5d', roof:'#454a55', trim:'#e4d3b3', glass:'#9ebcc0' }
];

for (let by = 3; by < H - 4; by += 10) for (let bx = 3; bx < W - 4; bx += 10) {
  const parkLot = (bx > 40 && by > 40) || hash(bx, by, 8) > .91;
  if (parkLot) {
    for (let i = 0; i < 5; i++) {
      const x = bx + 1 + Math.floor(hash(bx, by, i) * 6);
      const y = by + 1 + Math.floor(hash(by, bx, i + 9) * 6);
      props.push({ x, y, type: i % 3 === 0 ? 'bench' : 'tree', seed:i });
    }
    continue;
  }
  const count = hash(bx, by, 2) > .55 ? 2 : 1;
  for (let k = 0; k < count; k++) {
    const x = bx + 1 + (count === 2 ? (k ? 4 : 0) : Math.floor(hash(bx, by, 4) * 2));
    const y = by + 1 + (count === 2 ? Math.floor(hash(by, bx, 5) * 2) : 0);
    const w = count === 2 ? 3 : 4 + Math.floor(hash(x, y, 6) * 2);
    const d = count === 2 ? 3 : 3 + Math.floor(hash(x, y, 7) * 2);
    const kind = Math.floor(hash(x, y, 10) * palettes.length);
    buildings.push({ x, y, w, d, h: 28 + Math.floor(hash(x, y, 11) * 25), kind, seed: Math.floor(hash(x, y, 12) * 5) });
  }
}
// Street furniture and small details are placed on pavement, never over entrances.
for (let y = 4; y < H - 3; y += 5) for (let x = 4; x < W - 3; x += 7) {
  if (at(x, y) === 1 && hash(x, y, 19) > .35) props.push({ x, y, type: hash(x, y, 20) > .5 ? 'lamp' : 'planter' });
}
for (let i = 0; i < 90; i++) {
  const x = 3 + Math.floor(hash(i, 3, 1) * 58), y = 3 + Math.floor(hash(i, 9, 2) * 58);
  if (at(x, y) === 0 && !buildings.some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.d)) props.push({ x, y, type:'flower' });
}

const player = { x: 12.5, y: 13.5, speed: 4.2, step: 0, facing: 0 };
let camX = 0, camY = 0, elapsed = 0, last = performance.now();
let weather = 'clear', weatherTimer = 42, rain = [], keys = new Set(), held = new Set();
const $ = id => document.getElementById(id);
const project = (x, y) => ({ x:(x-y)*TW/2, y:(x+y)*TH/2 });
const screen = (x, y) => { const p = project(x, y); return { x:p.x-camX, y:p.y-camY }; };
const poly = (points, fill, stroke) => {
  ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
  for (let i=1;i<points.length;i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
  if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.stroke(); }
};
function diamond(x, y, color, edge) {
  const p = screen(x, y);
  poly([{x:p.x,y:p.y},{x:p.x+TW/2,y:p.y+TH/2},{x:p.x,y:p.y+TH},{x:p.x-TW/2,y:p.y+TH/2}], color, edge);
}
function drawGround(x, y, t) {
  const p = screen(x, y);
  if (t === 4) {
    diamond(x,y,'#315f72','#477b86');
    if (hash(x,y,33)>.68) { ctx.fillStyle='#76a4a0'; ctx.fillRect(p.x-3,p.y+7,7,1); }
    return;
  }
  const colors = t===2 ? ['#343b43','#3e454b'] : t===1 ? ['#9b9586','#b2a993'] : t===5 ? ['#49664f','#587354'] : ['#526d50','#5b7654'];
  diamond(x,y,colors[0], t===2?'#4a5154':'#748069');
  if (t===2) {
    if (x%10===0 && y%10===0) { ctx.fillStyle='#d7c18a'; ctx.fillRect(p.x-1,p.y+7,2,2); }
    if (x%10===0 && y%10>2) { ctx.fillStyle='#b4a98b'; ctx.fillRect(p.x-1,p.y+6,1,2); }
  } else if (t===1) {
    ctx.fillStyle='#c5b99d'; ctx.fillRect(p.x-1,p.y+7,2,1);
    if (hash(x,y,4)>.72) { ctx.fillStyle='#777b70'; ctx.fillRect(p.x+4,p.y+8,2,1); }
  } else {
    for (let i=0;i<3;i++) { ctx.fillStyle=colors[(i+1)%2]; ctx.fillRect(p.x-5+Math.floor(hash(x,y,i)*10),p.y+4+Math.floor(hash(y,x,i+5)*7),1,1); }
  }
}
function drawBuilding(b, night) {
  const p=screen(b.x,b.y), q=screen(b.x+b.w,b.y), r=screen(b.x+b.w,b.y+b.d), s=screen(b.x,b.y+b.d);
  const topY = b.h;
  const down = v => ({x:v.x,y:v.y+topY});
  const pb=down(p), qb=down(q), rb=down(r), sb=down(s);
  const c=palettes[b.kind], shadow=screen(b.x+b.w+.45,b.y+b.d+.55);
  poly([{x:shadow.x-2,y:shadow.y+3},{x:shadow.x+TW*b.w/2+12,y:shadow.y+TH*b.w/2+8},{x:shadow.x+4,y:shadow.y+TH*(b.w+b.d)/2+12},{x:shadow.x-TW*b.d/2-8,y:shadow.y+TH*b.d/2+7}],'#17252c99');
  // Two visible masonry facades, with pixel courses and recessed windows.
  poly([p,q,qb,pb],c.dark,'#3c3c3b');
  poly([q,r,rb,qb],c.wall,'#3c3c3b');
  for (let row=0;row<Math.max(1,Math.floor(b.h/10));row++) {
    const yy=topY-5-row*9;
    for (let col=0;col<b.w;col++) {
      const t=screen(b.x+col+.5,b.y);
      const wx=t.x, wy=t.y+yy+2;
      ctx.fillStyle='#263b48';ctx.fillRect(wx-3,wy-3,6,7);
      ctx.fillStyle=night?'#f4c879':c.glass;ctx.fillRect(wx-2,wy-2,4,4);
      ctx.fillStyle='#d8d0b3';ctx.fillRect(wx,wy-2,1,4);
    }
    for (let col=0;col<b.d;col++) {
      const t=screen(b.x+b.w,b.y+col+.5);
      const wx=t.x, wy=t.y+yy+2;
      ctx.fillStyle='#263b48';ctx.fillRect(wx-3,wy-3,6,7);
      ctx.fillStyle=night?'#f4c879':c.glass;ctx.fillRect(wx-2,wy-2,4,4);
      ctx.fillStyle='#e1d3b1';ctx.fillRect(wx,wy-2,1,4);
    }
  }
  // Roof cap: layered, stepped pixel-art silhouette with ridge and chimneys.
  poly([{x:p.x,y:p.y-topY},{x:q.x,y:q.y-topY},{x:r.x,y:r.y-topY},{x:s.x,y:s.y-topY}],c.roof,'#242d38');
  poly([{x:p.x,y:p.y-topY},{x:q.x,y:q.y-topY},{x:(p.x+q.x)/2,y:(p.y+q.y)/2-topY-5}],c.light);
  poly([{x:p.x,y:p.y-topY},{x:s.x,y:s.y-topY},{x:(p.x+s.x)/2,y:(p.y+s.y)/2-topY-5}],c.wall);
  const ridge=screen(b.x+b.w/2,b.y+b.d/2);
  ctx.fillStyle=c.trim;ctx.fillRect(ridge.x-2,ridge.y-topY-2,5,2);
  ctx.fillStyle='#30343b';ctx.fillRect(ridge.x+5,ridge.y-topY-7,4,7);
  ctx.fillStyle='#69747a';ctx.fillRect(ridge.x+6,ridge.y-topY-7,2,1);
  // Shop awning / entrance details on the near facade.
  const door=screen(b.x+b.w*.56,b.y+b.d);
  ctx.fillStyle='#292f39';ctx.fillRect(door.x-4,door.y-15,8,15);
  ctx.fillStyle=c.trim;ctx.fillRect(door.x-5,door.y-16,10,2);
  ctx.fillStyle=c.glass;ctx.fillRect(door.x-2,door.y-12,4,6);
  if (b.seed%2===0) { ctx.fillStyle='#e0b779';ctx.fillRect(door.x-9,door.y-20,18,3);ctx.fillStyle='#8a5147';ctx.fillRect(door.x-8,door.y-19,16,1); }
}
function drawTree(o, night) {
  const p=screen(o.x+.5,o.y+.5);
  ctx.fillStyle='#24352e';ctx.fillRect(p.x-2,p.y-15,5,17);
  ctx.fillStyle='#29483b';ctx.fillRect(p.x-10,p.y-31,20,15);
  ctx.fillStyle='#41684b';ctx.fillRect(p.x-8,p.y-36,16,14);
  ctx.fillStyle='#5f8055';ctx.fillRect(p.x-5,p.y-38,10,7);
  ctx.fillStyle='#819064';ctx.fillRect(p.x-4,p.y-34,3,2);
  ctx.fillStyle='#2b5141';ctx.fillRect(p.x-13,p.y-27,5,8);ctx.fillRect(p.x+8,p.y-29,5,8);
  if (night) { ctx.fillStyle='#d9c78c';ctx.fillRect(p.x+7,p.y-30,1,1); }
}
function drawProp(o, night) {
  const p=screen(o.x+.5,o.y+.5);
  if(o.type==='tree') return drawTree(o,night);
  if(o.type==='lamp') {
    ctx.fillStyle='#343c42';ctx.fillRect(p.x-1,p.y-22,2,23);ctx.fillRect(p.x-5,p.y-23,10,2);
    ctx.fillStyle=night?'#ffe3a0':'#b9b49d';ctx.fillRect(p.x-3,p.y-26,6,4);
    if(night){ctx.fillStyle='#f4d28a33';ctx.fillRect(p.x-7,p.y-29,14,9);}
  } else if(o.type==='bench') {
    ctx.fillStyle='#443e37';ctx.fillRect(p.x-7,p.y-3,14,3);ctx.fillStyle='#a87952';ctx.fillRect(p.x-7,p.y-7,14,4);ctx.fillStyle='#313b3a';ctx.fillRect(p.x-5,p.y-2,2,4);ctx.fillRect(p.x+4,p.y-2,2,4);
  } else if(o.type==='planter') {
    ctx.fillStyle='#8d7861';ctx.fillRect(p.x-5,p.y-5,10,6);ctx.fillStyle='#42664b';ctx.fillRect(p.x-4,p.y-9,8,5);ctx.fillStyle='#8d9b6c';ctx.fillRect(p.x-1,p.y-10,3,2);
  } else {
    ctx.fillStyle='#6d8a59';ctx.fillRect(p.x-1,p.y-2,2,3);ctx.fillStyle=o.seed%2?'#e5b5a0':'#f0d28a';ctx.fillRect(p.x-3,p.y-5,3,3);ctx.fillRect(p.x+1,p.y-4,3,3);
  }
}
function drawPlayer() {
  const p=screen(player.x,player.y), bob=player.step%2<1?0:1;
  // Hand-drawn 8-bit explorer sprite, with hair, jacket, backpack and alternating feet.
  ctx.fillStyle='#1b2731';ctx.fillRect(p.x-5,p.y-3+bob,10,9);
  ctx.fillStyle='#314b58';ctx.fillRect(p.x-5,p.y-10+bob,10,8);
  ctx.fillStyle='#9d654c';ctx.fillRect(p.x-4,p.y-15+bob,8,6);
  ctx.fillStyle='#332d35';ctx.fillRect(p.x-5,p.y-17+bob,10,4);ctx.fillRect(p.x-5,p.y-14+bob,2,3);
  ctx.fillStyle='#f0c59d';ctx.fillRect(p.x-3,p.y-13+bob,6,4);
  ctx.fillStyle='#27343b';ctx.fillRect(p.x-2,p.y-12+bob,1,1);ctx.fillRect(p.x+2,p.y-12+bob,1,1);
  ctx.fillStyle='#d5a66f';ctx.fillRect(p.x-4,p.y-5+bob,8,2);
  ctx.fillStyle='#b5c4bd';ctx.fillRect(p.x-4,p.y+5+bob,3,4);ctx.fillRect(p.x+1,p.y+5+(bob?0:1),3,4);
  ctx.fillStyle='#252d37';ctx.fillRect(p.x-5,p.y+8+bob,4,2);ctx.fillRect(p.x+1,p.y+8+(bob?0:1),4,2);
  ctx.fillStyle='#526b71';ctx.fillRect(p.x+5,p.y-7+bob,2,7);
}
function collides(x,y) {
  const tx=Math.floor(x),ty=Math.floor(y);
  if(at(tx,ty)===4 || at(tx,ty)===2) return at(tx,ty)===4;
  return buildings.some(b=>x>b.x-.12&&x<b.x+b.w+.12&&y>b.y-.12&&y<b.y+b.d+.12);
}
function weatherChange(){weather=['clear','cloud','rain','fog'][Math.floor(Math.random()*4)];weatherTimer=48+Math.random()*55;rain=[];}
function bindControls(){
  window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{keys.clear();held.clear();});
  document.querySelectorAll('[data-key]').forEach(btn=>{
    const dir=btn.dataset.key;
    btn.addEventListener('pointerdown',e=>{e.preventDefault();held.add(dir);btn.setPointerCapture(e.pointerId);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>btn.addEventListener(type,()=>held.delete(dir)));
  });
}
function inspect(){
  const b=buildings.find(o=>Math.hypot((o.x+o.w/2)-player.x,(o.y+o.d/2)-player.y)<4.5);
  $('message').textContent=b?'Фасад старого '+['дома','офиса','магазина','особняка','мастерской','кафе'][b.kind]+': окна, вывеска и следы времени.':'Тихая улица. Слышно, как ветер шелестит кронами.';
}
$('inspect')?.addEventListener('pointerdown',e=>{e.preventDefault();inspect();});
bindControls();

function update(dt){
  elapsed+=dt;weatherTimer-=dt;if(weatherTimer<=0)weatherChange();
  const hour=(8.3+elapsed/105)%24,hh=Math.floor(hour),mm=Math.floor((hour-hh)*60);
  $('clock').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  const night=hour<5.5||hour>19.5,dusk=(hour>17&&hour<20.5)||(hour>4.5&&hour<7);
  $('weather').textContent=weather==='rain'?'ДОЖДЬ':weather==='fog'?'ТУМАН':weather==='cloud'?'ОБЛАЧНО':'ЯСНО';
  $('weatherIcon').textContent=weather==='rain'?'☂':weather==='fog'?'≋':weather==='cloud'?'☁':night?'☾':'☀';
  const dx=(keys.has('d')||keys.has('arrowright')||held.has('right')?1:0)-(keys.has('a')||keys.has('arrowleft')||held.has('left')?1:0);
  const dy=(keys.has('s')||keys.has('arrowdown')||held.has('down')?1:0)-(keys.has('w')||keys.has('arrowup')||held.has('up')?1:0);
  if(dx||dy){
    const l=Math.hypot(dx,dy),vx=dx/l*player.speed*dt,vy=dy/l*player.speed*dt;
    if(!collides(player.x+vx,player.y))player.x=clamp(player.x+vx,1,W-2);
    if(!collides(player.x,player.y+vy))player.y=clamp(player.y+vy,1,H-2);
    player.step+=dt*8;player.facing=Math.atan2(dy,dx);
  }
  const target=project(player.x,player.y);
  const vw=canvas.width,vh=canvas.height;
  camX+=(target.x-vw/2-camX)*Math.min(1,dt*6);
  camY+=(target.y-vh*.54-camY)*Math.min(1,dt*6);
  $('district').textContent=player.x>43&&player.y>43?'ПАРК У РЕКИ':player.x<22&&player.y<22?'СТАРЫЙ ГОРОД':player.x>32&&player.y<22?'ДЕЛОВОЙ КВАРТАЛ':'ЦЕНТРАЛЬНЫЙ РАЙОН';
  if(weather==='rain'&&Math.random()<dt*55)rain.push({x:Math.random()*vw,y:-3,v:85+Math.random()*90});
  rain=rain.filter(p=>p.y<vh+5);rain.forEach(p=>p.y+=p.v*dt);
  return {hour,night,dusk};
}
function render(state){
  const vw=canvas.width,vh=canvas.height;
  ctx.fillStyle='#182a34';ctx.fillRect(0,0,vw,vh);
  // Draw only nearby tiles; each tile is a crisp, hand-detailed isometric diamond.
  const corners=[[-3,-3],[W+3,-3],[W+3,H+3],[-3,H+3]].map(([x,y])=>project(x,y));
  const minX=Math.min(...corners.map(p=>p.x)),maxX=Math.max(...corners.map(p=>p.x));
  const minY=Math.min(...corners.map(p=>p.y)),maxY=Math.max(...corners.map(p=>p.y));
  const a=camX+vw/2,b=camY+vh/2;
  const centerX=(a/(TW/2)+b/(TH/2))/2,centerY=(b/(TH/2)-a/(TW/2))/2;
  const range=25;
  for(let sum=Math.max(0,Math.floor(centerX+centerY-range));sum<Math.min(W+H,centerX+centerY+range);sum++){
    for(let x=Math.max(0,Math.floor(centerX-range));x<Math.min(W,centerX+range);x++){
      const y=sum-x;if(y<0||y>=H)continue;
      const p=project(x,y);if(p.x<camX-40||p.x>camX+vw+40||p.y<camY-50||p.y>camY+vh+50)continue;
      drawGround(x,y,at(x,y));
    }
  }
  const night=state.night||state.dusk;
  const objects=[...buildings.map(o=>({type:'building',o,depth:o.x+o.y+o.w+o.d})),...props.map(o=>({type:'prop',o,depth:o.x+o.y+1}))];
  objects.sort((a,b)=>a.depth-b.depth);
  for(const item of objects){if(item.type==='building')drawBuilding(item.o,night);else drawProp(item.o,night);}
  drawPlayer();
  let darkness=state.hour<5.5?.5:state.hour<7?.22:state.hour>20?.52:state.hour>18?.2:0;
  if(state.dusk)darkness=Math.max(darkness,.22);
  if(weather==='cloud')darkness+=.06;if(weather==='rain')darkness+=.12;if(weather==='fog')darkness+=.08;
  if(darkness){ctx.fillStyle='rgba(10,19,35,'+Math.min(.65,darkness)+')';ctx.fillRect(0,0,vw,vh);}
  if(weather==='rain'){ctx.strokeStyle='#b9d5e477';ctx.lineWidth=1;for(const p of rain){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-2,p.y+6);ctx.stroke();}}
  if(weather==='fog'){const g=ctx.createLinearGradient(0,0,vw,vh);g.addColorStop(0,'#c4d0d022');g.addColorStop(.5,'#d6dedb44');g.addColorStop(1,'#b7c6c822');ctx.fillStyle=g;ctx.fillRect(0,0,vw,vh);}
  const vignette=ctx.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.22,vw/2,vh/2,Math.max(vw,vh)*.76);
  vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#07101b66');ctx.fillStyle=vignette;ctx.fillRect(0,0,vw,vh);
}
function resize(){
  const scale=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.max(360,Math.floor(canvas.clientWidth/scale/1.5));
  canvas.height=Math.max(240,Math.floor(canvas.clientHeight/scale/1.5));
  ctx.imageSmoothingEnabled=false;
}
window.addEventListener('resize',resize);resize();
function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;const state=update(dt);render(state);requestAnimationFrame(frame);}
requestAnimationFrame(frame);

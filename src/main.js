let Phaser = null;
import "./style.css";

const STORAGE_KEY = "silicon-empire-companies-v1";
const ui = document.querySelector("#ui-root");
const saved = () => { try { const v=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]"); return Array.isArray(v)?v.slice(0,3):[]; } catch { return []; } };
const persist = list => localStorage.setItem(STORAGE_KEY,JSON.stringify(list.slice(0,3)));
let companies=saved();
let activeCompany=null;
let game=null;

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showMenu(){
  if(game){game.destroy(true);game=null;}
  ui.innerHTML=`<section class="screen"><div class="panel">
    <div class="eyebrow">A technology company simulator</div><h1 class="brand">SILICON EMPIRE</h1>
    <p class="sub">Начни с небольшого гаража. Построй лабораторию, собери команду и создай собственные процессоры и видеокарты.</p>
    <div class="slots">${[0,1,2].map(i=>companies[i]?`<button class="slot" data-open="${i}"><span class="slot-mark">${esc(companies[i].name.slice(0,1).toUpperCase())}</span><span><strong>${esc(companies[i].name)}</strong><small>Компания · ${esc(companies[i].year||"1995")} год</small></span><span class="arrow">›</span></button>`:`<button class="slot empty" data-create="${i}"><span class="slot-mark">＋</span><span><strong>Новая компания</strong><small>Свободный слот ${i+1} из 3</small></span><span class="arrow">＋</span></button>`).join("")}</div>
    <p class="sub" style="margin:17px 0 0;font-size:10px">До трёх независимых компаний · сохранение на этом устройстве</p>
  </div></section>`;
  ui.querySelectorAll("[data-create]").forEach(b=>b.onclick=()=>showCreate(Number(b.dataset.create)));
  ui.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{activeCompany=companies[Number(b.dataset.open)];startGame();});
}
function showCreate(slot){
  ui.innerHTML=`<section class="screen"><div class="panel"><div class="eyebrow">Новая история начинается здесь</div><h2 class="brand" style="font-size:30px">Создать компанию</h2><p class="sub">Выбери название. В 1995 году у тебя пока только небольшой гараж и большая идея.</p>
  <form id="create-form"><div class="form-row"><label for="company-name">Название компании</label><input id="company-name" maxlength="28" minlength="2" placeholder="Например, Vortex Technologies" required autocomplete="off"></div><div class="actions"><button type="button" class="btn secondary" id="back">Назад</button><button class="btn primary" type="submit">ОСНОВАТЬ КОМПАНИЮ</button></div></form></div></section>`;
  ui.querySelector("#back").onclick=showMenu;
  ui.querySelector("#company-name").focus();
  ui.querySelector("#create-form").onsubmit=e=>{e.preventDefault();const name=ui.querySelector("#company-name").value.trim();if(name.length<2)return;activeCompany={id:crypto.randomUUID?.()||String(Date.now()),name,year:1995,cash:25000,createdAt:Date.now()};companies[slot]=activeCompany;persist(companies);startGame();};
}

class CityScene extends Phaser.Scene{
  constructor(){super("city");this.cars=[];this.people=[];this.drag=null;this.lastTap=0;}
  create(){
    this.cameras.main.setBackgroundColor("#263b3b");
    this.buildTextures();
    this.drawCity();
    this.addTraffic();
    this.pinchDistance=0;
    this.input.on("pointerdown",p=>{
      const down=this.input.pointers.filter(pointer=>pointer.isDown);
      if(down.length>=2){this.pinchDistance=Phaser.Math.Distance.Between(down[0].x,down[0].y,down[1].x,down[1].y);this.drag=null;return;}
      this.drag={x:p.x,y:p.y,cx:this.cameras.main.scrollX,cy:this.cameras.main.scrollY,moved:false};
    });
    this.input.on("pointermove",p=>{
      const down=this.input.pointers.filter(pointer=>pointer.isDown);
      if(down.length>=2){
        const centerX=(down[0].x+down[1].x)/2,centerY=(down[0].y+down[1].y)/2;
        const distance=Phaser.Math.Distance.Between(down[0].x,down[0].y,down[1].x,down[1].y);
        if(this.pinchDistance>0&&distance>0)this.zoomAt(centerX,centerY,distance/this.pinchDistance);
        this.pinchDistance=distance;this.drag=null;return;
      }
      if(!this.drag||!p.isDown)return;
      const dx=p.x-this.drag.x,dy=p.y-this.drag.y;
      if(Math.abs(dx)+Math.abs(dy)>5)this.drag.moved=true;
      if(this.drag.moved){this.cameras.main.scrollX=this.drag.cx-dx/this.cameras.main.zoom;this.cameras.main.scrollY=this.drag.cy-dy/this.cameras.main.zoom;}
    });
    this.input.on("pointerup",p=>{
      if(this.drag&&!this.drag.moved){const w=this.cameras.main.getWorldPoint(p.x,p.y);this.inspectAt(w.x,w.y);}
      this.drag=null;this.pinchDistance=0;
    });
    this.input.on("wheel",(p,objs,dx,dy)=>this.zoomAt(p.x,p.y,dy<0?1.12:.89));
    this.input.addPointer(1);
    this.scale.on("resize",()=>this.cameras.main.setBounds(0,0,2304,1792));
    this.cameras.main.setBounds(0,0,2304,1792);
    this.cameras.main.setZoom(Math.min(this.scale.width/900,this.scale.height/650,1.05));
    this.cameras.main.centerOn(1152,896);
    this.createHud();
  }
  buildTextures(){
    const g=this.make.graphics({x:0,y:0,add:false});
    const texture=(key,draw,w=64,h=64)=>{g.clear();draw(g);g.generateTexture(key,w,h);};
    texture("tree",q=>{q.fillStyle(0x172e29);q.fillRect(17,40,30,8);q.fillStyle(0x315c43);q.fillRect(12,20,40,27);q.fillStyle(0x477653);q.fillRect(19,12,26,31);q.fillStyle(0x73925a);q.fillRect(25,17,9,7);q.fillStyle(0x806143);q.fillRect(28,43,8,15);});
    texture("car",q=>{q.fillStyle(0x11191b);q.fillRect(8,17,48,30);q.fillStyle(0xd6a64f);q.fillRect(5,21,54,22);q.fillStyle(0x293b45);q.fillRect(18,19,28,18);q.fillStyle(0x9cb6b9);q.fillRect(21,21,10,7);q.fillRect(34,21,10,7);q.fillStyle(0xeee0a0);q.fillRect(7,24,4,5);q.fillRect(53,24,4,5);q.fillStyle(0x101517);q.fillRect(15,44,9,5);q.fillRect(41,44,9,5);});
    texture("person",q=>{q.fillStyle(0x1a2428);q.fillRect(24,25,16,22);q.fillStyle(0xd6a77d);q.fillRect(25,13,14,14);q.fillStyle(0x3a5664);q.fillRect(21,29,22,13);q.fillStyle(0x20282b);q.fillRect(23,42,7,13);q.fillRect(34,42,7,13);q.fillStyle(0xe8d9b8);q.fillRect(27,17,2,2);q.fillRect(35,17,2,2);});
    texture("office",q=>{q.fillStyle(0x131c20);q.fillRect(2,5,60,56);q.fillStyle(0x62716e);q.fillRect(6,8,52,48);q.fillStyle(0x34484b);q.fillRect(10,12,44,38);q.fillStyle(0xc49a56);q.fillRect(13,15,38,30);q.fillStyle(0x9c7548);q.fillRect(13,15,38,4);q.fillStyle(0x293a3c);q.fillRect(17,23,10,18);q.fillRect(36,23,10,18);q.fillStyle(0xe1c37f);q.fillRect(20,25,4,5);q.fillRect(39,25,4,5);q.fillStyle(0x263438);q.fillRect(27,35,10,10);});
    texture("factory",q=>{q.fillStyle(0x172126);q.fillRect(2,12,60,47);q.fillStyle(0x68736e);q.fillRect(5,15,54,39);q.fillStyle(0x39494b);q.fillRect(9,19,46,30);q.fillStyle(0xb58d52);q.fillRect(9,19,46,5);q.fillStyle(0x26383b);q.fillRect(15,29,12,15);q.fillRect(34,29,15,15);q.fillStyle(0x8b9a8d);q.fillRect(43,2,9,19);q.fillStyle(0x52605c);q.fillRect(41,1,13,4);});
    texture("home",q=>{q.fillStyle(0x1b2528);q.fillRect(3,17,58,43);q.fillStyle(0x8b765e);q.fillRect(7,22,50,34);q.fillStyle(0x5b6260);q.fillRect(4,16,56,9);q.fillStyle(0x263b43);q.fillRect(12,30,12,12);q.fillRect(39,30,12,12);q.fillStyle(0xe3c17a);q.fillRect(15,33,6,7);q.fillRect(42,33,6,7);q.fillStyle(0x4c4339);q.fillRect(28,39,9,17);});
    g.destroy();
  }
  drawCity(){
    const map=this.add.renderTexture(0,0,2304,1792).setOrigin(0);
    const g=this.make.graphics({x:0,y:0,add:false});
    const tile=64,cols=36,rows=28;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const px=x*tile,py=y*tile;g.fillStyle(((x*7+y*11)%5===0)?0x365044:0x3b5849);g.fillRect(px,py,tile,tile);
      g.fillStyle(0x42614e);g.fillRect(px+2,py+2,60,60);
      const roadX=x%6===0||x%6===1,roadY=y%6===0||y%6===1;
      if(roadX||roadY){g.fillStyle(0x353d40);g.fillRect(px,py,tile,tile);g.fillStyle(0x56605e);if(roadX)g.fillRect(px+3,py,3,tile);if(roadY)g.fillRect(px,py+3,tile,3);g.fillStyle(0xb4a77a);if(roadX&&x%6===0)g.fillRect(px+31,py+5,2,15);if(roadY&&y%6===0)g.fillRect(px+5,py+31,15,2);continue;}
      if((x*13+y*5)%9===0){g.fillStyle(0x47705a);g.fillRect(px+5,py+5,54,54);continue;}
      const kind=(x*3+y*7)%4;
      const key=kind===0?"factory":kind===1?"office":"home";
      const tex=this.textures.get(key);
      const obj=this.add.image(px+32,py+32,key).setDepth(py+32);
      obj.setData("building",true);obj.setData("kind",key);obj.setData("label",key==="factory"?"Промышленное здание":key==="office"?"Офисный центр":"Жилой дом");
      // Render static buildings into one city texture.
      map.draw(obj,px+32,py+32);obj.destroy();
      if((x+y)%3===0){const tr=this.add.image(px+9,py+9,"tree").setScale(.75);map.draw(tr,px+9,py+9);tr.destroy();}
    }
    g.destroy();map.setDepth(0);
    // Main company garage and a visible highlighted plot.
    this.add.rectangle(1152,896,118,90,0xd6a64f,.12).setStrokeStyle(2,0xe8bd65,.9).setDepth(2);
    this.add.image(1152,896,"office").setScale(1.48).setDepth(3);
    this.add.text(1152,963,"ТВОЯ КОМПАНИЯ",{fontFamily:"Manrope",fontSize:"11px",fontStyle:"bold",color:"#f3d28d",stroke:"#17211f",strokeThickness:4}).setOrigin(.5).setDepth(4);
    // street lamps and small park details
    for(let x=0;x<cols;x+=3)for(let y=0;y<rows;y+=3){if(x%6===2&&y%6===2){this.add.circle(x*64+32,y*64+32,3,0xe2c47d,.8).setDepth(5);}}
  }
  addTraffic(){
    for(let i=0;i<18;i++){const vertical=i%2===0;const lane=vertical?((Math.floor(i/2)*4+1)%36)*64+24:((Math.floor(i/2)*4+1)%28)*64+24;const car=this.add.image(vertical?lane:((i*137)%2304),vertical?((i*97)%1792):lane,"car").setDepth(20).setScale(.55);if(vertical)car.setAngle(90);this.cars.push({obj:car,vertical,speed:22+(i%5)*8,dir:i%3===0?-1:1});}
    for(let i=0;i<25;i++){const p=this.add.image((i*173)%2304,(i*113)%1792,"person").setDepth(25).setScale(.42);this.people.push({obj:p,dx:Math.sin(i*4)*7,dy:Math.cos(i*3)*5,phase:i});}
  }
  inspectAt(x,y){
    if(Math.abs(x-1152)<105&&Math.abs(y-900)<90){this.scene.start("office");return;}
    const hint=ui.querySelector(".bottom-hint");if(hint)hint.textContent="Город развивается · Нажми на свой офис, чтобы выбрать его";
  }
  zoomAt(x,y,factor){const cam=this.cameras.main;const before=cam.getWorldPoint(x,y);cam.setZoom(Phaser.Math.Clamp(cam.zoom*factor,.48,2.2));const after=cam.getWorldPoint(x,y);cam.scrollX+=before.x-after.x;cam.scrollY+=before.y-after.y;}
  createHud(){
    ui.innerHTML=`<div class="hud"><div class="topbar"><div class="hud-card"><div class="company-name">${esc(activeCompany.name)}</div><div class="company-meta">ОСНОВАНА В 1995 · ГАРАЖНЫЙ СТАРТАП</div></div><div class="hud-card cash">${Number(activeCompany.cash||25000).toLocaleString("ru-RU")} ₽<small>КАПИТАЛ КОМПАНИИ</small></div></div><div class="bottom-hint">ПЕРЕТАСКИВАЙ КАРТУ · ЩИПКОМ МЕНЯЙ МАСШТАБ</div></div>`;
  }
  update(time,delta){
    const dt=delta/1000;
    for(const c of this.cars){if(c.vertical)c.obj.y+=c.speed*c.dir*dt;else c.obj.x+=c.speed*c.dir*dt;const v=c.vertical?c.obj.y:c.obj.x;if(v> (c.vertical?1850:2360))c.vertical?c.obj.y=-30:c.obj.x=-30;if(v< -40)c.vertical?c.obj.y=1800:c.obj.x=2320;}
    for(const p of this.people){p.phase+=dt;p.obj.x+=Math.sin(p.phase*1.2)*p.dx*dt;p.obj.y+=Math.cos(p.phase)*p.dy*dt;}
  }
}

class OfficeScene extends Phaser.Scene{
  constructor(){super("office");}
  create(){
    this.cameras.main.setBackgroundColor("#11191c");
    const g=this.make.graphics({x:0,y:0,add:false});
    const tex=(key,w,h,draw)=>{g.clear();draw(g);g.generateTexture(key,w,h);};
    tex("office-floor",32,32,q=>{q.fillStyle(0x59615b);q.fillRect(0,0,32,32);q.fillStyle(0x687068);q.fillRect(1,1,30,30);q.fillStyle(0x505a55);q.fillRect(0,30,32,2);q.fillRect(30,0,2,32);q.fillStyle(0x77796b);q.fillRect(4,4,2,2);q.fillRect(24,20,2,2);});
    tex("office-wall",32,32,q=>{q.fillStyle(0x29373a);q.fillRect(0,0,32,32);q.fillStyle(0x405052);q.fillRect(1,1,30,29);q.fillStyle(0x536164);q.fillRect(1,1,30,3);q.fillStyle(0x202c30);q.fillRect(0,29,32,3);});
    tex("office-desk",112,64,q=>{q.fillStyle(0x263034);q.fillRect(8,12,96,46);q.fillStyle(0x87613e);q.fillRect(5,7,102,43);q.fillStyle(0xc08e55);q.fillRect(8,8,96,5);q.fillStyle(0x68472f);q.fillRect(13,17,86,28);q.fillStyle(0x9c7044);q.fillRect(15,18,82,3);q.fillStyle(0x293438);q.fillRect(14,48,8,13);q.fillRect(90,48,8,13);});
    tex("office-monitor",48,48,q=>{q.fillStyle(0x172126);q.fillRect(5,3,38,28);q.fillStyle(0x58666a);q.fillRect(8,6,32,21);q.fillStyle(0x17343b);q.fillRect(10,8,28,17);q.fillStyle(0x60a7a0);q.fillRect(13,11,17,2);q.fillRect(13,16,21,2);q.fillRect(13,21,12,2);q.fillStyle(0x242f33);q.fillRect(22,31,5,9);q.fillRect(15,40,19,3);});
    tex("office-chair",40,48,q=>{q.fillStyle(0x202b30);q.fillRect(9,4,22,23);q.fillStyle(0x52616a);q.fillRect(11,6,18,18);q.fillStyle(0x303d43);q.fillRect(8,25,24,8);q.fillStyle(0x1c2529);q.fillRect(18,32,4,11);q.fillRect(7,42,26,3);q.fillRect(5,39,5,5);q.fillRect(30,39,5,5);});
    tex("office-server",64,112,q=>{q.fillStyle(0x11191d);q.fillRect(3,2,58,108);q.fillStyle(0x46545a);q.fillRect(6,5,52,101);for(let y=11;y<96;y+=20){q.fillStyle(0x202c32);q.fillRect(10,y,44,15);q.fillStyle(0x6d8586);q.fillRect(14,y+4,4,4);q.fillRect(22,y+4,4,4);q.fillStyle(0x4c9b86);q.fillRect(43,y+4,4,4);q.fillStyle(0x11191d);q.fillRect(12,y+12,38,1);}});
    tex("office-plant",48,64,q=>{q.fillStyle(0x684b35);q.fillRect(13,44,23,16);q.fillStyle(0x98704b);q.fillRect(15,43,19,4);q.fillStyle(0x285b43);q.fillRect(21,10,7,38);q.fillRect(7,23,19,8);q.fillRect(23,17,18,9);q.fillRect(10,12,13,13);q.fillStyle(0x4b8055);q.fillRect(13,14,8,6);q.fillRect(29,19,8,5);});
    tex("office-board",112,64,q=>{q.fillStyle(0x29383c);q.fillRect(2,3,108,58);q.fillStyle(0xd0cbb7);q.fillRect(6,7,100,49);q.fillStyle(0x7b8c82);q.fillRect(15,15,32,3);q.fillRect(15,24,68,2);q.fillStyle(0xc18d4f);q.fillRect(15,34,48,3);q.fillStyle(0x5e827a);q.fillRect(15,43,78,2);});
    g.destroy();

    // Compact engineering office: tiled floor, insulated walls and daylight windows.
    for(let y=0;y<16;y++)for(let x=0;x<24;x++)this.add.image(64+x*32,64+y*32,"office-floor").setDepth(0);
    for(let x=0;x<24;x++){this.add.image(64+x*32,48,"office-wall").setDepth(4);this.add.image(64+x*32,576,"office-wall").setDepth(4);}
    for(let y=1;y<17;y++){this.add.image(48,48+y*32,"office-wall").setDepth(4);this.add.image(832,48+y*32,"office-wall").setDepth(4);}
    // Windows and warm ceiling lights.
    for(const x of [190,350,510,670]){
      this.add.rectangle(x,50,94,8,0x8ab0b0).setDepth(5);
      this.add.rectangle(x,53,86,3,0xc5d8c9).setDepth(6);
      this.add.rectangle(x,83,84,2,0xd6bd7e,.55).setDepth(2);
    }
    this.add.rectangle(440,314,650,420,0x000000,.12).setDepth(1);
    this.add.rectangle(440,308,640,410,0x283538,.9).setStrokeStyle(4,0x77847c,.9).setDepth(2);
    this.add.text(440,105,activeCompany.name.toUpperCase()+"  /  ENGINEERING",{fontFamily:"Manrope",fontSize:"15px",fontStyle:"bold",color:"#e7c783",letterSpacing:2}).setOrigin(.5).setDepth(8);
    this.add.text(440,126,"ГАРАЖНАЯ ЛАБОРАТОРИЯ · 1995",{fontFamily:"Manrope",fontSize:"9px",color:"#9aaba7",letterSpacing:2}).setOrigin(.5).setDepth(8);

    // Workstations with CRT displays, keyboards, chairs and cable trays.
    const stations=[[230,240],[440,240],[650,240],[230,405],[440,405],[650,405]];
    stations.forEach(([x,y],i)=>{
      this.add.image(x,y+24,"office-desk").setDepth(y+20);
      this.add.image(x,y-7,"office-monitor").setDepth(y+25);
      this.add.rectangle(x,y+20,36,5,0x252d30).setDepth(y+27);
      this.add.image(x,y+64,"office-chair").setDepth(y+65);
      this.add.text(x,y+88,"РАБОЧЕЕ МЕСТО 0"+(i+1),{fontFamily:"Manrope",fontSize:"8px",fontStyle:"bold",color:"#aeb9ae"}).setOrigin(.5).setDepth(100);
    });
    this.add.image(112,230,"office-server").setDepth(260);
    this.add.image(768,230,"office-server").setDepth(260);
    this.add.image(112,425,"office-plant").setDepth(455);
    this.add.image(768,425,"office-plant").setDepth(455);
    this.add.image(440,485,"office-board").setDepth(490);
    this.add.text(440,535,"CPU / GPU · ПРОТОТИПИРОВАНИЕ",{fontFamily:"Manrope",fontSize:"10px",fontStyle:"bold",color:"#d8c28e",letterSpacing:1}).setOrigin(.5).setDepth(500);

    // Staff move between stations instead of remaining static decorations.
    const staff=[[280,300],[490,300],[700,465]];
    staff.forEach(([x,y],i)=>{
      const worker=this.add.image(x,y,"person").setScale(.68).setDepth(y+2);
      this.tweens.add({targets:worker,x:x+(i%2?22:-22),y:y+(i===2?-8:8),duration:2600+i*420,ease:"Sine.inOut",yoyo:true,repeat:-1});
      this.tweens.add({targets:worker,angle:{from:-2,to:2},duration:900,ease:"Sine.inOut",yoyo:true,repeat:-1});
    });

    ui.innerHTML=`<div class="office-ui"><div class="office-title"><strong>ИНЖЕНЕРНЫЙ ОФИС</strong><span>ЛАБОРАТОРИЯ · ${esc(activeCompany.name)}</span></div><button class="office-exit" id="back-to-city">← ВЕРНУТЬСЯ В ГОРОД</button><div class="office-caption">ПЕРВЫЙ ОФИС · РАБОЧИЕ МЕСТА И КОМАНДА</div></div>`;
    ui.querySelector("#back-to-city").onclick=()=>this.scene.start("city");
    this.cameras.main.setBounds(0,0,880,640);
    this.cameras.main.centerOn(440,320);
    this.cameras.main.setZoom(Math.min(this.scale.width/900,this.scale.height/650,1.1));
  }
}

async function startGame(){
  ui.innerHTML="";
  try{
    if(!Phaser) Phaser=(await import("phaser")).default;
    game=new Phaser.Game({type:Phaser.AUTO,parent:"game",backgroundColor:"#263b3b",pixelArt:true,roundPixels:true,antialias:false,scale:{mode:Phaser.Scale.RESIZE,width:800,height:600,autoCenter:Phaser.Scale.CENTER_BOTH},render:{pixelArt:true,antialias:false,roundPixels:true},scene:[CityScene,OfficeScene],fps:{target:60,forceSetTimeOut:false}});
  }catch(error){
    console.error("Silicon Empire startup error:",error);
    ui.innerHTML="<section class=\"screen\"><div class=\"panel\"><div class=\"eyebrow\">SILICON EMPIRE · ОШИБКА ЗАПУСКА</div><h2 class=\"brand\" style=\"font-size:28px\">Не удалось запустить игру</h2><p class=\"sub\">Меню компании работает, но игровой движок не загрузился. Проверь подключение к интернету и обнови страницу. Если ошибка повторится, отправь разработчику этот текст:</p><pre id=\"startup-error\" style=\"white-space:pre-wrap;overflow-wrap:anywhere;color:#f0c879;font-size:11px\"></pre><div class=\"actions\"><button class=\"btn secondary\" id=\"startup-back\">В МЕНЮ</button><button class=\"btn primary\" id=\"startup-retry\">ПОВТОРИТЬ</button></div></div></section>";
    ui.querySelector("#startup-error").textContent=error?.message||String(error);
    ui.querySelector("#startup-back").onclick=showMenu;
    ui.querySelector("#startup-retry").onclick=()=>startGame();
  }
}
showMenu();

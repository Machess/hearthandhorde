import { grow, growthNeed, districtThreat, gateLevels, guardianLevels } from "./progression.js";
import { createHearthAudio } from "./audio.js";
import {
  ITEMS,
  CLASSES,
  WEAPONS as W,
  PASSIVES as P,
  MONSTERS as M,
  MAPS,
  VILLAGERS as V,
  BUILDINGS as B,
  DISHES as D,
  CROPS,
  GEAR,
  SLOTS,
  QUALITY as Q,
  RESEARCH,
  QUESTS,
  questMark,
  classNeed,
  heroNeed,
  GUEST_NAMES,
} from "./data.js";
import { tau, rand, canvas, tools, sprite, draw, vista, art, actor } from "./art.js";
const $ = (id) => document.getElementById(id),
  c = $("scene").getContext("2d",{alpha:false}),
  ui = $("overlay"),
  hud = $("hud"),
  { oval, path, box, grad, glow } = tools(c);
const keys = Object.keys,
  vals = Object.values,
  entries = Object.entries,
  each = (obj, f) =>
    entries(obj)
      .map(([k, v], i) => f(k, v, i))
      .join(""),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  { sin, cos, hypot, atan2, min, max, round, abs, ceil, random } = Math,
  clamp = (v, l, h) => max(l, min(h, v)),
  dist = (a, b) => {const x=a.x-b.x,y=a.y-b.y;return Math.sqrt(x*x+y*y)},
  angle = (a, b) => atan2(b.y - a.y, b.x - a.x),
  at = (a, t, d) => ({ x: a.x + cos(t) * d, y: a.y + sin(t) * d }),
  center = { x: 0, y: 0 },
  timer = (t) =>
    Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const memory = {};
function read(k) {
  if (k in memory) return JSON.parse(memory[k]);
  try {
    return JSON.parse(localStorage["hh" + k]);
  } catch {}
}
function write(k, v) {
  memory[k] = JSON.stringify(v);
  try {
    localStorage["hh" + k] = memory[k];
  } catch {
    say("Storage unavailable · This session only");
  }
}
let s = read("save"),
  opt = read("opt") || {
    Sound: true,
    Music: true,
    Zoom: 1,
    Quality: "Auto",
    Controls: "Auto",
    "Left handed": false,
    Shake: true,
    Vibration: true,
    Numbers: 1,
  };
let title = true,
  back,
  actions = [],
  cards = [],
  craftInput,
  trip,
  h,
  world = [],
  enemies = [],
  drops = [],
  shots = [],
  pets = [],
  effects = [],
  map,
  near,
  quest,
  clock = 0,
  dir = 0,
  walk = 0,
  pad,
  held = {},
  touch = navigator.maxTouchPoints > 0,
  toastTimer,
  sky,
  zoom,
  w,
  H,
  ratio,
  tiles = {},
  shake = 0;
const save = () => {
  if(trip?.ritual){trip.ritual.foes=enemies;trip.ritual.drops=drops}
  if (s) write("save", s);
  write("trip", trip || null);
  write("opt", opt);
};
function say(t) {
  clearTimeout(toastTimer);
  $("toast").innerText = t;
  toastTimer = setTimeout(() => ($("toast").innerText = ""), 2700);
}
const legacySound = opt.Sound !== false;
opt.Effects ??= legacySound ? 80 : 0;
opt.Ambience ??= legacySound ? 55 : 0;
if(typeof opt.Music!=="number") opt.Music=opt.Music===false?0:55;
delete opt.Sound;
const volumeSettings = ["Effects","Music","Ambience"];
let roomSound = "village";
function audioLocation(){
  if(!trip)return roomSound;
  if(h.ritual?.stage==='bloom')return 'village'
  if(h.ritual?.stage==='fusion')return 'study'
  if(h.ritual||h.awake&&!h.won)return 'boss'
  if(h.inside==null&&s.regions?.[h.land]?.restored)return 'village'
  if(h.inside!=null)return "portal";
  return h.land==="fen"?"fen":"road";
}
const {unlock,mix,cue,tone}=createHearthAudio(opt,audioLocation);
function btn(t, fn, cls = "", off = false) {
  return (
    '<button class="' +
    cls +
    '" data-i="' +
    (actions.push(fn) - 1) +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    t +
    "</button>"
  );
}
ui.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    unlock();
    tone(425);
    actions[b.dataset.i]?.();
  }
};
function clear() {
  roomSound="village";
  pointers.clear();
  delete ui.dataset.returnLesson;
  ui.className = "";
  ui.innerHTML = "";
  back = null;
  actions = [];
  cards = [];
  craftInput = null;
  pad = null;
  for (const key in held) if(!/^(w|a|s|d|arrowup|arrowleft|arrowdown|arrowright)$/.test(key)) delete held[key];
}
function sheet(name, content, close = clear) {
  clear();
  back = close;
  ui.innerHTML =
    "<section>" +
    (close ? btn("×", close, "close") : "") +
    "<h2>" +
    name +
    "</h2>" +
    content() +
    "</section>";
}
const pic = (k) => k==='wanderer'||k==='ranger'?portrait(k): '<img alt="" src="' + sprite(k).toDataURL() + '">',
  sub = (t) => "<small>" + t + "</small>",
  row = (t) => "<article>" + t + "</article>";
function home() {
  clear();
  title = true;
  hud.innerHTML = "";
  ui.className = "home";
  ui.innerHTML =
    "<header><h1>HEARTH<i> &amp; </i><b>HORDE</b></h1><p>Raise a ruined village. Survive the woods that swallowed it.</p>" +
    (s
      ? btn(read("trip") ? "Continue your trip" : "Continue", resume, "gold")
      : "") +
    btn(
      "New game",
      () =>
        s
          ? sheet(
              "Start over?",
              () =>
                "<p>This replaces your village and current trip when you choose a hero.</p>" +
                btn("Choose a hero", choose, "gold"),
              home,
            )
          : choose(),
      s ? "" : "gold",
    ) +
    btn("Settings", () => settings(home)) +
    (typeof location!=='undefined' && ['localhost','127.0.0.1'].includes(location.hostname) && location.port==='5173'
      ? '<a class="phoneLink" href="/phone" target="_blank" rel="noopener">Play on phone</a>' : '') +
    "</header>";
}
function portrait(k,sex=s?.sex){
 const frame=canvas(160,160),ctx=frame.getContext('2d')
 const image=art[k==='ranger'&&sex==='male'?'rangerM':k]
 ctx.drawImage(image,0,k==='wanderer'?(sex==='female'?320:0):480,160,160,0,0,160,160)
 return '<img alt="" src="'+frame.toDataURL()+'">'
}
function choose(){
 sheet('Who carries the torch?',()=>'<div class="origins">'+
 ['male','female'].map(sex=>btn(portrait('wanderer',sex)+(sex==='male'?'Male':'Female'),()=>{
 const k='wanderer'
 s = {
              hero: k, sex, growth:{lv:1,xp:0,hp:0,atk:0,best:1,claims:{}},
              heroes: { [k]: { lv: 1, xp: 0 } },
              b: { inn: 0, forge: 0, tower: 0, garden: 0 },
              items: { gold: 0 },
              stats: {
                trips: 0,
                home: 0,
                cooked: 0,
                fed: 0,
                plants: 0,
                ate: 0,
                fen: 0,
                reaped: 0,
                planted: 0,
              },
              gear: {},
              rescued: [],
              research: [],
              bosses: [],
              pantry: [],
              plots: [],
              guests: [],
              last: Date.now(),
              q: 0,
            };
            trip = null;
            settle();
            save();
            resume();

 })).join('')+'</div>'+row('Wanderer · 75 HP · 5 damage'+sub('A wooden stick and a long road ahead. Rescue Marta, rebuild the Inn and hunt for the lost weapons.')),home)
}
function settings(close) {
  sheet(
    "Settings",
    () =>
      '<div class="soundmix">'+volumeSettings.map(key =>
        '<label>'+key+'<output>'+opt[key]+'%</output><input data-key="'+key+'" type="range" min="0" max="100" step="1" value="'+opt[key]+'"></label>'
      ).join('')+'</div>'+each(opt, (k, v) => {
        if(volumeSettings.includes(k))return "";
        let list = {
          Quality: ["Auto", "Low", "High"],
          Controls: ["Auto", "Keyboard", "Touch"],
        }[k];
        return (
          "<label>" +
          k +
          (list
            ? '<select data-key="'+k+'">' +
              list
                .map(
                  (x) =>
                    "<option " +
                    (x == v ? "selected" : "") +
                    ">" +
                    x +
                    "</option>",
                )
                .join("") +
              "</select>"
            : typeof v == "boolean"
              ? '<input data-key="'+k+'" type=checkbox ' + (v ? "checked" : "") + ">"
              : '<input data-key="'+k+'" type=range min=.6 max=1.7 step=.1 value=' + v + ">") +
          "</label>"
        );
      }) + btn("Done", close, "gold"),
    close,
  );
  ui.querySelectorAll("input,select").forEach(
    (el, i) =>
      (el.oninput = () => {
        opt[el.dataset.key] =
          el.type == "checkbox"
            ? el.checked
            : el.type == "range"
              ? +el.value
              : el.value;
        write("opt", opt);
        if(volumeSettings.includes(el.dataset.key)){
          unlock();
          mix();
          el.parentElement.querySelector("output").textContent=el.value+"%";
          return;
        }
        resize();
        if (!title) bars();
      }),
  );
}
const has = (k) => s.rescued.includes(k),
  learn = (k) => s.research.includes(k),
  level = () => s.heroes[s.hero],
  add = (obj, k, n = 1) => (obj[k] = (obj[k] || 0) + n);
const settlements=['Ruins','Hamlet','Village','Settlement'];
const localShops=[
  {name:'Trading Post',level:3,open:market},
  {name:'Fishing Pier',level:3,open:fishing},
  {name:'Beast Keeper',level:4,open:kennel},
  {name:'Adventurers’ Guild',level:4,open:guild},
  {name:'Runesmith',level:4,open:runework},
  {name:'Hero’s House',level:3,open:cottage}
];
const futureRealms=['Asgard','Helheim','Muspelheim','Svartálfheim','Álfheim','Niflheim'];
function townMilestones(){
  return [
    [['Rebuild the Inn',s.b.inn],['Rebuild the Blacksmith',s.b.forge]],
    [['Restore the Garden',s.b.garden],['Bring a villager home',s.rescued.length]],
    [['Restore the Wizard Tower',s.b.tower],['Seal a portal',s.town.trophies.length]]
  ];
}
function settle(){
  if(!s.town){
    const trophies=keys(MAPS).flatMap(land=>{
      const log=s.regions?.[land];
      return log?.round>1?gatesFor(land):log?.closed||[];
    });
    if(s.bosses.includes('mossjaw')&&!trophies.includes(2))trophies.push(2);
    if(s.bosses.includes('miremother')&&!trophies.includes(5))trophies.push(5);
    s.town={level:1,trophies,contracts:{},friends:{fox:1},pet:'fox',event:0,claimed:-1,decor:'hearth'};
  }
  const town=s.town;
  // Earlier saves already have free access to every shop in an open district.
  town.restored??=localShops.map(shop=>town.level>=shop.level)
  const milestones=townMilestones();
  const prior=town.level;
  while(town.level<4&&milestones[town.level-1].every(([,done])=>done))town.level++;
  if(town.level>prior){
    if(!trip&&$('town')){
      updateSign();
      if(district===1)labelRoads();
    }
    return settlements[town.level-1];
  }
}
function townImage(index,extra=''){
  return '<div class="townArt" style="--tx:'+(index%3*50)+'%;--ty:'+Math.floor(index/3)*50+'%">'+extra+'</div>';
}
function venue(index,body){
  if(s.town.level<localShops[index].level)return townHub();
  sheet(localShops[index].name,()=>townImage(index)+body(),()=>shopDoor(index));
}
function townHub(){
  const t=s.town, level=t.level, next=townMilestones()[level-1];
  const currentEvent=t.event%events.length;
  const unlocks=['Garden, Alchemist and village events','Trading Post, Fishing, Hero’s House, Wizard Tower and two gear slots','Beast Keeper, Guild and Runesmith'];
  const ready=keys(t.contracts).some(id=>t.contracts[id]>=contracts[id].goal);
  sheet(settlements[level-1]+' · '+level+'/4',()=>
    '<div class="townView stage'+level+'"></div>'+
    (next?row('<b>Next · '+settlements[level]+'</b>'+sub(unlocks[level-1])+next.map(([label,done])=>sub((done?'✓ ':'◇ ')+label)).join('')):sub('All four town stages complete'))+
    (ready?btn('Collect Guild rewards',guild,'gold'):'')+
    '<div class="townGrid">'+localShops.map((shop,i)=>
      btn(townImage(i)+'<strong>'+shop.name+'</strong>'+(shop.level>level?sub(settlements[shop.level-1]):!t.restored[i]?sub('Rebuild'):''),()=>shopDoor(i),'venue'+(shop.level<=level&&!t.restored[i]?' needsWork':''),shop.level>level)
    ).join('')+'</div>'+
    (level>=2?btn(townImage(currentEvent+6)+events[currentEvent].name+sub(t.claimed===t.event?'Complete · Return from a productive trip for another event':'Village event'),villageEvent,'venue eventTile'):sub('Village events begin at Hamlet'))+
    btn('Town square',()=>district===1?clear():visitRoad(1)));
}
const tradeValues={wood:1,stone:1,herb:2,berry:2,mushroom:3,fish:5,meat:4,hide:4,fang:4,jelly:3,scrap:5,bark:4,bone:5,glowcap:5};
function market(){
  const goods=keys(tradeValues);
  const offers=[0,4,8].map(offset=>goods[(offset+s.stats.trips)%goods.length]);
  venue(0,()=>row(s.items.gold+' gold · Stock changes after each trip')+
    '<h3>Buy supplies</h3>'+offers.map(k=>buy('Buy 3 '+ITEMS[k].name,{gold:tradeValues[k]*6},()=>{
      add(s.items,k,3);market();
    })).join('')+
    '<h3>Sell supplies</h3>'+(goods.filter(k=>s.items[k]).map(k=>{
      const amount=min(5,s.items[k]);
      return btn(badge(k)+ITEMS[k].name+' × '+s.items[k]+sub('Sell '+amount+' for '+amount*tradeValues[k]+' gold'),()=>{
        if(s.items[k]<amount)return;
        s.items[k]-=amount;add(s.items,'gold',amount*tradeValues[k]);check();market();
      });
    }).join('')||sub('Gather supplies or catch a fish to sell here.')));
}
function fishing(){
  venue(1,()=>row('Fish in pack · '+(s.items.fish||0)+sub('Sell your catch or feed a companion.'))+
    btn('Cast line',()=>{
      const cast=performance.now();
      const bite=cast+1000+random()*1800;
      const hook=()=>{
        const elapsed=performance.now()-bite;
        if(elapsed>=0&&elapsed<1450){
          add(s.items,'fish');cue('grace');check();say('Caught a trout!');
        }else say(elapsed<0?'Too early · wait for the bite':'The trout escaped');
        fishing();
      };
      venue(1,()=>'<div id="floatLine">Watch the float…</div>'+btn('Reel in',hook,'gold'));
      const line=$('floatLine');
      function bob(now){
        if(!line.isConnected)return;
        if(now>=bite+1450){hook();return}
        if(now>=bite&&!line.classList.contains('bite')){
          line.textContent='Bite! Reel in now';line.classList.add('bite');tone(690);
        }
        requestAnimationFrame(bob);
      }
      requestAnimationFrame(bob);
    },'gold'));
}
const companions={
  fox:{name:'Fox',damage:5,delay:1.1,bonus:'Wider loot pickup',cost:{}},
  petwolf:{name:'Wolf',damage:7,delay:.74,bonus:'Fast attacks',cost:{fish:2,hide:3}},
  bear:{name:'Bear',damage:15,delay:1.5,bonus:'+3 armour',cost:{fish:3,meat:4}}
};
function kennel(){
  const t=s.town;
  venue(2,()=>each(companions,(k,v)=>{
    const lv=t.friends[k];
    const recruit=()=>{t.friends[k]=1;t.pet=k;kennel()};
    return row(pic(k)+v.name+(lv?' · Lv '+lv:'')+sub(v.bonus))+
      (!lv?buy('Befriend '+v.name,v.cost,recruit):
       btn(t.pet===k?'Travelling with you':'Take '+v.name,()=>{t.pet=k;save();kennel()},t.pet===k?'selectedKit':'')+
       (lv<5?buy('Feed · +25% base damage',{fish:lv},()=>{t.friends[k]++;kennel()}):sub('Fully trained')));
  }));
}
const contracts={
  hunt:{name:'Defeat 25 monsters',goal:25,reward:80},
  supply:{name:'Bring back 24 wood or stone',goal:24,reward:55},
  gate:{name:'Seal a portal',goal:1,reward:120}
};
function guild(){
  const board=s.town.contracts;
  venue(3,()=>sub('Accept up to three contracts. Progress is recorded when you return.')+
    each(contracts,(id,job)=>{
      const progress=board[id],ready=progress>=job.goal;
      return row(job.name+sub(job.reward+' gold')+(progress===undefined?'':'<progress max="'+job.goal+'" value="'+progress+'"></progress>'))+
        btn(progress===undefined?'Accept':ready?'Collect reward':progress+' / '+job.goal,()=>{
          if(board[id]===undefined)board[id]=0;
          else if(board[id]>=job.goal){add(s.items,'gold',job.reward);delete board[id];cue('grace')}
          save();guild();
        },ready?'gold':'',progress!==undefined&&!ready);
    }));
}
function reportTrip(notes){
  const t=s.town, counts={hunt:h.kills,gate:h.clears||0,supply:(h.loot.wood||0)+(h.loot.stone||0)};
  for(const id of keys(t.contracts)){
    const job=contracts[id],before=t.contracts[id];
    t.contracts[id]=min(job.goal,before+counts[id]);
    if(before<job.goal&&t.contracts[id]===job.goal)notes.push('Guild reward ready · '+job.name);
  }
  if(t.claimed===t.event&&(h.kills||h.free.length||vals(h.loot).some(n=>n>0))){
    t.event++;
    notes.push('New event · '+events[t.event%events.length].name);
  }
}
const inscriptions={
  uruz:{name:'ᚢ Uruz',text:'+12 health',p:{hp:12}},
  raidho:{name:'ᚱ Raidho',text:'+6% speed',p:{speed:.06}},
  kenaz:{name:'ᚲ Kenaz',text:'+10% power',p:{might:.1}}
};
function runeLabel(item){
  return item?.rune?' · '+inscriptions[item.rune].name:'';
}
function runework(){
  function engrave(item){
    sheet(GEAR[item.k].name,()=>townImage(4)+row(item.rune?'Replacing '+inscriptions[item.rune].name:'One open socket')+
      each(inscriptions,(key,rune)=>key===item.rune?row(rune.name+' · '+rune.text):buy('Engrave '+rune.name+' · '+rune.text,{gold:30,heartwood:2},()=>{
        item.rune=key;cue('metal');runework();
      })),runework);
  }
  venue(4,()=>sub('Choose equipped gear. Each piece holds one rune. Replacing a rune consumes the old inscription.')+
    (vals(s.gear).map(item=>btn(badge(item.k)+GEAR[item.k].name+sub(item.rune?inscriptions[item.rune].name:'Open socket'),()=>engrave(item))).join('')||row('Equip gear at the Blacksmith first.'))+
    btn('Inspect equipment',()=>characterSheet(runework)));
}
function cottage(){
  const t=s.town;
  const decorations={hearth:'Warm hearth',frost:'Frostlight',amber:'Amber evening'};
  sheet('Hero’s House',()=>townImage(5,t.display!=null?'<div class="trophy">'+badge(portals[t.display].relic)+portals[t.display].boss+'</div>':'')+
    '<div class="kitChoices">'+each(decorations,(key,name)=>btn(name,()=>{t.decor=key;save();cottage()},key===t.decor?'selectedKit':''))+'</div>'+
    '<h3>Portal trophies · '+t.trophies.length+'/9</h3>'+
    (t.trophies.map(id=>btn(portals[id].boss+sub(t.display===id?'On display':'Display · '+portals[id].name),()=>{t.display=id;save();cottage()})).join('')||sub('Defeat a portal boss to earn a trophy.')),()=>shopDoor(5));
  ui.querySelector('.townArt').classList.add(t.decor);
}
const events=[
  {name:'Harvest supper',cost:{berry:3},gift:{gold:22,herb:3}},
  {name:'Travelling merchant',cost:{wood:6},gift:{scrap:4,hide:2}},
  {name:'Aurora vigil',cost:{stone:4},gift:{gold:30,jelly:4}}
];
function villageEvent(){
  const t=s.town,index=t.event%events.length,event=events[index];
  sheet(event.name,()=>townImage(index+6)+(t.claimed===t.event?row('Complete · Bring home supplies or defeat monsters to welcome the next event.'):
      row('Reward · '+entries(event.gift).map(([id,n])=>ITEMS[id].name+' × '+n).join(' · '))+
      buy('Contribute',event.cost,()=>{
        apply(s.items,event.gift);t.claimed=t.event;cue('grace');townHub();
      })),townHub);
}

// Only new Wanderers receive the search. Existing heroes retain their unlocks.
const weaponCamps = [
  {name:'Birch Camp', x:13, y:-9, guards:['slime','slime','twigling'], find:'A torn map', hint:'Follow the wolf tracks west.'},
  {name:'Wolf Den', x:-19, y:-17, guards:['wolf','twigling','slime'], find:'An iron key', hint:'The lockbox lies south, by the old road.'},
  {name:'Old Watch', x:-14, y:24, guards:['slime','twigling','boar'], find:'The lost weapons', hint:'Sound the horn and choose your weapon in town.'}
]
function searching(){
  return Number.isInteger(s?.cacheIndex)
}
function trailTask(){
  const site=weaponCamps[s.cacheIndex]
  if(!site)return trip?'Horn · Bring the weapons home':'Choose your weapon'
  return site.name+' · '+(s.cacheIndex+1)+'/3'
}
function trailIntro(){
  sheet('The lost weapons',()=>row('“Raiders took our weapons. I found their trail by the birches.”'+sub('Marta · Innkeeper'))+
    row('Clear three guarded camps with your stick.'+sub('Stand beside each gold chest to search it. Each find is saved. Return to choose a bow or sword and shield.'))+
    btn('Follow the trail',()=>prepare('forest'),'gold')+
    btn('Cook a meal',()=>hall('inn'))+btn('Back to town',clear))
}
function chooseWeapon(){
  sheet('Choose your weapon',()=>row('Both weapons survived. Marta can repair one now. Rebuild the Blacksmith to restore the other.')+
    ['warrior','ranger'].map(k=>{
      const hero=CLASSES[k]
      return btn(pic(k)+hero.name+sub(k==='warrior'?'Sword & shield':'Hunting bow')+sub(hero.blurb),()=>{
        if(!searching()||s.cacheIndex!==weaponCamps.length)return
        s.hero=k
        s.heroes[k]={lv:1,xp:0}
        delete s.cacheIndex
        clear()
        check()
        bars()
        sheet(hero.name+' unlocked',()=>'<div class="giftBow">'+portrait('wanderer')+portrait(k)+'</div>'+
          row(hero.blurb+sub('The portals are open. Your level and permanent gains carry over.'))+
          btn('Return to town',clear,'gold'),null)
      })
    }).join(''),null)
}
function searchCache(o,dt){
  if(o.cacheIndex!==s.cacheIndex || dist(h,o)>2.25){
    o.time=0
    return
  }
  const remaining=enemies.filter(e=>e.camp?.cacheIndex===o.cacheIndex&&e.hp>0).length
  if(remaining){
    interaction={name:'Defeat guards · '+remaining+' left',fill:0}
    return
  }
  o.time=(o.time||0)+dt
  interaction={name:'Searching',fill:o.time/1.2}
  if(o.time<1.2)return
  o.done=true
  const site=weaponCamps[s.cacheIndex]
  s.cacheIndex++
  const next=weaponCamps[s.cacheIndex]
  h.waypoint=next?{x:next.x,y:next.y,size:1}:null
  heal(h.stats.hp*.32)
  burst(o,2,'#ffd479')
  cue('grace')
  save()
  say(site.find+' · '+site.hint)
}

function check() {
  const promotion=settle();


  let reward = 0,
    newHeroes = [];
  for (let [k, v] of entries(CLASSES))
    if (
      !searching() && !s.heroes[k] &&
      ((k==='ranger' ? s.b.forge && s.b.inn : keys(B).some(i=>B[i].cls===k&&s.b[i])) ||
        (k == "druid" && s.b.garden && s.stats.plants >= 60) ||
        (k == "priest" && s.stats.fed >= 15))
    ) {
      s.heroes[k] = { lv: 1, xp: 0 };
      newHeroes.push(v.name);
    }
  while ((quest = QUESTS[s.q]) && quest.done(s)) {
    reward += quest.gold;
    s.q++;
  }
  s.items.gold += reward;
  if (newHeroes.length && !trip && !ui.firstChild) {
    sheet(
      "Profession unlocked",
      () =>
        newHeroes
          .map((name) => {
            let k = keys(CLASSES).find((id) => CLASSES[id].name == name);
            return row(pic(k) + name + sub(CLASSES[k].blurb));
          })
          .join("") + btn("Welcome to the village", clear, "gold"),
    );
  }
  if (promotion || reward || newHeroes.length)
    say(
      [
        promotion ? 'Town advanced · '+promotion : '',
        reward ? "Goal complete · +" + reward + " gold" : "",
        ...newHeroes.map((x) => x + " unlocked"),
      ]
        .filter(Boolean)
        .join(" · "),
    );
  save();
}
function resume() {
  s.sex??=s.hero==='ranger'?'female':'male'
  const oldLevel=Math.max(1,...vals(s.heroes).map(v=>v.lv))
  s.growth??={lv:oldLevel,xp:0,hp:0,atk:0,best:oldLevel,claims:{}}
  s.growth.claims??={}

  title = false;
  district=1;slide=null;
  clear();
  if(!s.town)s.legacyAlchemy=true;
  s.alchemyBuilt??=!!(s.legacyAlchemy||s.belt||keys(s.elixirs||{}).length);
  if(!s.b.inn&&!s.rescued.length&&s.q<4)s.q=0;
  trip = read("trip");
  migrateRealms();growthScene=null
  h = trip || { x: 0, y: 2 };
  if(trip)h.stats.dodgeChance??=heroStats(s.gear).dodgeChance;
  map = MAPS[trip?.land];
  check();
  lookX=lookY=footPhase=strideAngle=0;motion=false;facing=1;
  generate();
  bars();
  if(!trip && s.cacheIndex===weaponCamps.length)return chooseWeapon()
  if(!trip)homecoming()
}
function pause() {
  sheet(
    trip ? "Trip paused" : "Village",
    () =>
      btn("Resume", clear, "gold") +
      btn("Pack & equipment", trip ? () => pack() : () => characterSheet(pause)) +
      btn("Goals", goals) +
      btn("How to play", () =>
        sheet(
          "Controls",
          () =>
            "<p>Tap a ruin to rebuild it, a building to enter, or the glowing gate to travel.</p><p>In the wilds, drag or use WASD / arrows. Move near objects to gather and fight automatically. Agility helps you dodge automatically. Chain kills within 2.75 seconds for 3 gold every ten kills. Pinch or scroll to zoom.</p><p>E · Interact &nbsp; M · Map<br>P · Drink potion<br>H · Return home (stand still)<br>1–4 · Choose upgrade &nbsp; Esc · Pause</p>" +
            row('Dodge chance · '+round(100*dodgeChance(trip?h.stats:heroStats(s.gear),trip?h.pass.boots:0))+'%'),
          pause,
        ),
      ) +
      btn("Settings", () => settings(pause)) +
      btn("Save & quit", () => {
        save();
        trip = null;
        home();
      }),
  );
}
function pack(close=pause) {
  sheet(
    "Pack & equipment",
    () => growthRow()+
      row(
        CLASSES[s.hero].name +
          " · Mastery " +
          level().lv +
          " · " +
          level().xp +
          " / " +
          classNeed(level().lv) +
          " XP"+(trip?sub("Dodge · "+round(100*dodgeChance(h.stats,h.pass.boots))+"%"):""),
      ) +
      (trip
        ? row(
            each(
              { ...h.weapons, ...h.pass },
              (k, n) => (W[k] || P[k]).name + " " + n + " · ",
            ),
          )
        : "") +
      each(s.gear, (_, v) => row(Q[v.q].name + " " + GEAR[v.k].name)) +
      each(trip ? h.loot : s.items, (k, n) =>
        n
          ? row(
              badge(k) +
                ITEMS[k].name +
                " × " +
                n +
                sub(ITEMS[k].from || "Trade and rewards"),
            )
          : "",
      ) +
      each(s.rescued, (_, k) => row(V[k].name + sub(V[k].t))),
    close,
  );
}
function goals() {
  sheet(
    "Goals",
    () =>
      each(
        QUESTS,
        (_, q, i) =>
          (q.ch ? "<h3>" + q.ch + "</h3>" : "") +
          row(
            (i < s.q ? "✓ " : i == s.q ? "◆ " : "") +
              q.t +
              (i == s.q ? sub(q.tip) : ""),
          ),
      ),
    pause,
  );
  ui.querySelectorAll("article")[s.q]?.scrollIntoView({ block: "center" });
}
const costText = (cost) =>
    each(
      cost,
      (k, n) =>
        ITEMS[k].name +
        " " +
        ((s.items[k] || 0) + (trip?.loot[k] || 0)) +
        "/" +
        n +
        "  ",
    ),
  can = (cost) => entries(cost).every(([k, n]) => (s.items[k] || 0) >= n);
function buy(label, cost, fn) {
  return btn(
    label + sub(costText(cost)),
    () => {
      if (can(cost)) {
        for (let [k, n] of entries(cost)) add(s.items, k, -n);
        fn();
        check();
      }
    },
    "",
    !can(cost),
  );
}
function guests() {
  if (!s.b.inn) return;
  let n = Math.floor((Date.now() - s.last) / 25000);
  s.last += n * 25000;
  while (n-- > 0 && s.guests.length < 2 + s.b.inn)
    s.guests.push({
      name: pick(GUEST_NAMES.filter(name=>!s.guests.some(g=>g.name===name))),
      k: pick(keys(D).filter((k) => (D[k].lv || 1) <= s.b.inn)),
    });
}
function serve(v) {
  let i = s.pantry.findIndex((x) => x.k == v.k);
  if (i < 0) return 0;
  let pay = mealPay(v.k,s.pantry.splice(i,1)[0].q);
  s.guests.splice(s.guests.indexOf(v), 1);
  s.stats.fed++;
  s.items.gold += pay;
  return pay;
}
const provisions = ['herb','berry','mushroom','meat','jelly','sunroot','pepper','toadleg','glowcap','moonpetal','seedling','seed']
function foodIcon(id) {
  const cell = provisions.indexOf(id)
  return '<i class="produce" style="background-position:'+((cell%3)*50)+'% '+(Math.floor(cell/3)*100/3)+'%"></i>'
}
function openInterior(kind, painting, close, content) {
  clear()
  back = close
  roomSound = painting
  ui.className = 'indoors'
  ui.innerHTML = '<main class="chamber '+kind+'">'+content()+'</main>'
  ui.firstChild.style.backgroundImage = 'url('+art[painting].src+')'
}
function roomHeader(k) {
  const lv = s.b[k]
  return '<div class="lintel">'+btn('‹ Village',clear)+'<strong>'+B[k].name+' · '+lv+'</strong>'+
    btn(lv===3?'Max':'Upgrade',()=>hall(k,true),'',lv===3)+'</div>'
}
function pantryRoom() {
  const inn = () => hall('inn')
  function meals() {
    sheet('Prepared meals', () => s.pantry.map(item =>
      row(badge(item.k)+Q[item.q].name+' '+D[item.k].name+sub(D[item.k].t))
    ).join('') || row('Cook a meal at the hearth to serve or take on a trip.'), pantryRoom)
    roomBackdrop('larder')
  }
  function inspect(id) {
    const item = ITEMS[id]
    sheet(item.name+' × '+(s.items[id]||0), () => row(item.from)+
      each(D,(key,dish)=>{
        if(!dish.cost[id]) return ''
        if((dish.lv||1)>s.b.inn) return row(dish.name+sub('Requires Inn level '+dish.lv))
        return buy('Cook '+dish.name+sub(dish.t),dish.cost,()=>craft(key))
      })+(id==='moonpetal'?row('Used for advanced Wizard Tower research.'):''),pantryRoom)
    roomBackdrop('larder')
  }
  function stock(id) {
    const n = s.items[id]||0
    return btn(foodIcon(id)+'<span>'+ITEMS[id].name+'</span><b>'+n+'</b>',()=>inspect(id),n?'stock':'stock empty')
  }
  openInterior('pantry','larder',inn,()=>'<div class="lintel">'+btn('‹ Inn',inn)+'<strong>Pantry</strong>'+
    btn('Meals · '+s.pantry.length,meals)+'</div>'+
    [['herb','berry','mushroom'],['meat','jelly','toadleg'],['sunroot','pepper','glowcap','moonpetal']].map((ids,i)=>
      '<div class="shelf shelf'+i+'">'+ids.map(stock).join('')+'</div>').join('')+
    '<footer><div>Tap an ingredient for sources and recipes</div>'+btn('Kitchen',()=>roomScene('inn',true),'gold')+'</footer>')
}
function roomBackdrop(painting) {
  roomSound = painting
  ui.classList.add('insetRoom')
  ui.style.setProperty('--interior','url('+art[painting].src+')')
}
function nursery() {
  const capacity = s.b.garden>1?6:3
  function seeds(index) {
    sheet('Plant in bed '+(index+1),()=>each(CROPS,(id,crop)=>{
      if((crop.lv||1)>s.b.garden)return row(crop.name+sub('Requires Garden level '+crop.lv))
      const seconds = crop.time/(s.b.garden===3?2:1)
      return buy(foodIcon(id)+crop.name+sub(timer(seconds)+' · Harvest '+(crop.yield+Number(has('ivy')))),{gold:crop.price},()=>{
        const start=Date.now()
        s.plots[index]={k:id,start,end:start+seconds*1000}
        s.stats.planted++
        nursery()
      })
    }),nursery)
    roomBackdrop('glass')
  }
  function tend(index) {
    const plot=s.plots[index]
    if(!plot) return seeds(index)
    if(Date.now()<plot.end) return say(CROPS[plot.k].name+' · '+timer(ceil((plot.end-Date.now())/1000)))
    const crop=CROPS[plot.k], amount=crop.yield+Number(has('ivy'))
    add(s.items,plot.k,amount)
    s.stats.reaped++
    s.plots[index]=null
    check()
    nursery()
    say('+'+amount+' '+crop.name)
  }
  openInterior('nursery','glass',clear,()=>roomHeader('garden')+
    '<div class="beds">'+Array.from({length:6},(_,i)=>i>=capacity?
      btn('<span>Level 2</span>',null,'bed locked',true):
      btn('',()=>tend(i),'bed activeBed')).join('')+'</div>'+
    '<footer><div>'+s.items.gold+' gold · '+(capacity===3?'3 beds':s.b.garden===3?'Twice as fast':'6 beds')+'</div></footer>')
  refreshBeds()
}
function refreshBeds() {
  ui.querySelectorAll('.activeBed').forEach((el,i)=>{
    const plot=s.plots[i]
    if(!plot) return content(el,'<span>＋ Plant</span>')
    const remaining=max(0,ceil((plot.end-Date.now())/1000))
    const crop=CROPS[plot.k]
    el.classList.toggle('ripe',!remaining)
    const icon=Date.now()<(plot.start+plot.end)/2?'seedling':plot.k
    content(el,foodIcon(icon)+'<span>'+crop.name+'<br>'+(remaining?timer(remaining):'Harvest')+'</span>')
  })
}
function studyRoom(){
  const groups = {Spells:['fireball','frost','storm','bones'],Talents:['insight','focus','fourth'],Relics:['moon','wind']}
  function browse(name,ids){
    sheet(name,()=>each(ids,(_,id)=>{
      const spell=RESEARCH[id]
      const label=badge(id)+spell.name+sub(spell.t)
      if(learn(id)) return row('✓ '+label)
      if(s.b.tower<(spell.lv||1))return row(label+sub('Requires Tower level '+spell.lv))
      const cost={...spell.cost,gold:ceil(spell.gold*(has('odo')?.75:1))}
      return buy(label,cost,()=>{
        s.research.push(id)
        browse(name,ids)
        say(spell.name+' learned')
      })
    }),studyRoom)
    roomBackdrop('study')
  }
  openInterior('observatory','study',clear,()=>roomHeader('tower')+
    '<div class="aura"></div>'+each(groups,(name,ids)=>btn(name+sub(ids.filter(learn).length+' / '+ids.length),()=>browse(name,ids),'discipline '+name))+
    '<footer><div>'+s.research.length+' of '+keys(RESEARCH).length+' studies complete</div></footer>')
}

const statNames = ['Strength','Vitality','Agility','Intelligence']
const archetypes = {
  wanderer:[10,10,10,10], warrior:[14,13,8,5], ranger:[9,9,15,7], wizard:[5,8,10,17],
  priest:[9,11,7,13], druid:[7,10,10,13]
}
const gearSlots = SLOTS
function attributes(gear) {
  const base = archetypes[s.hero].map(value=>value+Math.floor((s.growth.lv-1)*.75))
  const bonus = ['edge','armor','tool','charm'].map(slot=>{
    const item=gear[slot]
    return item ? round(2*(GEAR[item.k].lv||1)*Q[item.q].m) : 0
  })
  return {base,bonus,total:base.map((value,i)=>value+bonus[i])}
}
function heroStats(gear) {
  const hero=CLASSES[s.hero]
  const [str,vit,agi,int]=attributes(gear).total
  const stats={
    hp:hero.hp+s.growth.hp+4*(vit-10)+15*has('liv'),
    armor:hero.armor,
    might:(hero.might||0)+(str-10)*.015+(int-10)*.01+
      (keys(B).some(k=>B[k].cls===s.hero && s.b[k])?.1:0),
    dodgeChance:clamp(.06+(agi-10)*.01+(learn('focus')?.05:0),.03,.4),
    speed:0,regen:hero.regen||0,crit:hero.crit||0,haste:(agi-10)*.01,
    area:0,xp:0,magnet:0,gather:0
  }
  for(const item of vals(gear)){
    apply(stats,GEAR[item.k].p,Q[item.q].m);
    if(item.rune)apply(stats,inscriptions[item.rune].p);
  }
  if(s.regions?.forest?.restored)stats.hp*=1.1
  if(s.regions?.fen?.restored)stats.gather+=.1
  return stats
}
function gearSummary(gear){
  const stats=heroStats(gear), weapon=W[CLASSES[s.hero].start[0]].s
  return {Health:fmt(stats.hp),Armour:stats.armor,'Dodge %':round(dodgeChance(stats)*100),Power:(weapon.dmg+s.growth.atk)*(1+stats.might),
    'Hits/s':(1+stats.haste)/(.88*weapon.cd)}
}
function equipItem(slot,item){
  s.backpack??=[]
  if(s.gear[slot]) s.backpack.push(s.gear[slot])
  if(item) s.gear[slot]=item
  else delete s.gear[slot]
}
function characterSheet(close=clear){
  s.backpack??=[]
  const again=()=>characterSheet(close)
  const values=attributes(s.gear)
  function itemTitle(item){
    return Q[item.q].name+' '+GEAR[item.k].name+runeLabel(item)
  }
  function compare(item,index){
    const slot=GEAR[item.k].slot, old=s.gear[slot]
    const next={...s.gear}
    if(index===undefined) delete next[slot]
    else next[slot]=item
    const before=gearSummary(s.gear), after=gearSummary(next)
    const nextValues=attributes(next).total
    sheet(GEAR[item.k].name,()=>row(badge(item.k)+itemTitle(item)+sub(GEAR[item.k].t+' · ×'+Q[item.q].m))+
      (old && index!==undefined?row('Equipped · '+itemTitle(old)+sub(GEAR[old.k].t+' · ×'+Q[old.q].m)):'')+
      row(statNames.map((name,i)=>values.total[i]===nextValues[i]?'':name+' '+values.total[i]+' → '+nextValues[i]+'<br>').join('')+
        each(before,(k,v)=>v===after[k]?'':k+' '+Number(v.toFixed(2))+' → '+Number(after[k].toFixed(2))+'<br>'))+
      btn(index===undefined?'Remove to backpack':'Equip',()=>{
        const replacement=index===undefined?null:s.backpack.splice(index,1)[0]
        equipItem(slot,replacement)
        save()
        again()
      },'gold'),again)
  }
  function slotButton(slot){
    const item=s.gear[slot]
    return btn(gearSlots[slot]+(item?badge(item.k)+sub(GEAR[item.k].name+runeLabel(item)):sub('Empty')),()=>compare(item),'socket',!item)
  }
  sheet(CLASSES[s.hero].name+' · Hero Lv '+s.growth.lv,()=>growthRow()+'<div class="paperdoll"><div>'+slotButton('edge')+slotButton('tool')+slotButton('helm')+'</div>'+
    pic(s.hero)+'<div>'+slotButton('armor')+slotButton('charm')+slotButton('ring')+'</div></div>'+
    '<div class="attributes"><b>Attribute</b><b>Base</b><b>Gear</b><b>Total</b>'+
    statNames.map((name,i)=>'<span>'+name+'</span><span>'+values.base[i]+'</span><span>+'+values.bonus[i]+'</span><b>'+values.total[i]+'</b>').join('')+'</div>'+
    '<div class="metrics">'+each(gearSummary(s.gear),(name,value)=>'<div>'+name+'<br><b>'+Number(value.toFixed(2))+'</b></div>')+'</div>'+
    '<h3>Backpack · '+s.backpack.length+'</h3><div class="spares">'+s.backpack.map((item,i)=>btn(badge(item.k)+sub(itemTitle(item)),()=>compare(item,i))).join('')+'</div>'+
    (s.backpack.length?'':sub('Replaced equipment is stored here.'))+
    btn('Resources & rescued villagers',()=>pack(again)),close)
  ui.querySelector('section').classList.add('heroPanel')
}

function roomScene(k,fromPantry=false){
 const inn=k==='inn', lv=s.b[k], again=()=>hall(k)
 clear()
 back=clear
 roomSound=inn?'tavern':'smithy'
 ui.className='indoors'
 const shelf=()=>inn?pantryRoom():characterSheet(again)
 function recipes(){
  sheet(inn?'Kitchen':'At the anvil',()=>each(inn?D:GEAR,(id,d)=>{
   if((d.lv||1)>lv||d.stage>s.town.level)return ''
   const cost={...d.cost,...(d.fee?{gold:d.fee}:{})}
   return btn(badge(id)+d.name+sub(d.t)+sub(costText(cost)),()=>detail(id,null,recipes),can(cost)?'gold':'')
  }),fromPantry?pantryRoom:again)
  roomBackdrop(inn?'tavern':'smithy')
 }
 function detail(id,x,close){
  const d=D[id]||GEAR[id], cost={...d.cost,...(d.fee?{gold:d.fee}:{})}, equipped=s.gear[d.slot]
  const meal=x&&s.pantry.find(y=>y.k===id)
  sheet(x?x.name+'’s order':d.name,()=>row(badge(id)+d.name+sub(d.t))+
   (equipped?row('Replaces '+Q[equipped.q].name+' '+GEAR[equipped.k].name+sub(GEAR[equipped.k].t+' · ×'+Q[equipped.q].m)):'')+
   (meal?btn('Serve '+Q[meal.q].name+' · '+mealPay(id,meal.q)+' gold',()=>{
     const paid=serve(x);check();again();say('Served '+x.name+' · +'+paid+' gold')
   },'gold'):
   (x?row('Base price · '+d.price+' gold'+sub('Quality changes the payment. Cook, then tap the checked order to serve.')):'')+
   buy(inn?'Cook '+d.name:'Forge & equip',cost,()=>craft(id))+
   (!can(cost)?each(cost,(r,n)=>(s.items[r]||0)<n?sub(ITEMS[r].name+' · '+(ITEMS[r].from||'Trade and rewards')):''):'')),close)
  roomBackdrop(inn?'tavern':'smithy')
 }
 let spots=''
 if(inn){
  const seats=[[23,32],[76,32],[17,55],[50,55],[82,55]]
  for(const x of s.guests){
   if(x.seat==null)x.seat=seats.findIndex((_,i)=>!s.guests.some(y=>y.seat===i))
   const [a,b]=seats[x.seat], ready=s.pantry.some(y=>y.k===x.k)
   spots+='<div class="seat" style="left:'+a+'%;top:'+b+'%">'+btn('<span>'+badge(x.k)+(ready?'✓ ':'')+x.name+'</span>',()=>detail(x.k,x,again),ready?'served':'waiting')+'</div>'
  }
  save()
 }
 ui.innerHTML='<main class="chamber '+k+'"><div class="embers">'+Array.from({length:12},(_,i)=>'<i style="left:'+i*8+'%;animation-delay:-'+i*.37+'s"></i>').join('')+'</div>'+
 '<div class="lintel">'+btn('‹ Village',clear)+'<strong>'+B[k].name+' · '+lv+'</strong>'+btn(lv===3?'Max':'Upgrade',()=>hall(k,true),'',lv===3)+'</div>'+
 spots+btn(inn?'Kitchen':'Anvil',recipes,'station')+
 '<footer><div>'+(inn?(s.guests.length?'Tap a patron to take an order':'Next order in <b id="arrival"></b>'):'Tap the anvil to compare and forge')+'</div>'+
 btn(inn?'Pantry · '+s.pantry.length:'Equipment',shelf)+btn(inn?'Cook':'Forge',recipes,'gold')+'</footer></main>'
 ui.firstChild.style.backgroundImage='url('+art[inn?'tavern':'smithy'].src+')'
 if(fromPantry) recipes()
}
function mealPay(id,q){
 return round(D[id].price*(.8+q*.35)*(s.b.inn===3?1.25:1)*(has('arne')?1.2:1))
}

function hall(k,manage=false) {
  if(k==='forge'&&searching())return trailIntro()
  if(!s.b.inn&&!s.b[k]&&(k==='forge'||k==='inn'&&!s.rescued.length))
    return sheet(B[k].name+' ruins',()=>row(!s.rescued.length?'Our cook Marta is stranded west of the Forest Valley trail. Rescue her first, then restore the Inn.':'Restore the Inn first so the villagers have a place to sleep.')+btn('Travel to Forest Valley',()=>prepare('forest'),'gold'));

  if(!s.b[k]&&((k==='garden'&&s.town.level<2)||(k==='tower'&&s.town.level<3)))
    return sheet(B[k].name,()=>row(B[k].open)+row('Opens at '+(k==='garden'?'Hamlet':'Village'))+btn('View town goals',townHub))

  if(!manage && s.b[k] && k==='garden')return nursery()
  if(!manage && s.b[k] && k==='tower')return studyRoom()
  if(!manage&&s.b[k]&&(k==="inn"||k==="forge")){guests();return roomScene(k)}
  guests();
  let v = B[k],
    lv = s.b[k],
    again = () => hall(k);
  sheet(
    v.name + (lv ? " · " + lv : ""),
    () =>
      "<p>" +
      v.open +
      "</p>" +
      (lv < 3
        ? buy(
            (lv ? "Upgrade" : "Rebuild") + " · " + v.gain[lv],
            v.cost[lv],
            () => {
              s.b[k]++;
              world.find((x) => x.k == k).built = clock;
              if(k==='inn'&&!lv){
                if(s.hero==='wanderer'&&!s.heroes.ranger)s.cacheIndex=0
                s.last=Date.now()
                s.guests.push({name:pick(GUEST_NAMES),k:'skewer'})
                for(const [item,n] of entries(D.skewer.cost))add(s.items,item,n)
              }
              tone(660);
              clear();
              burst(
                world.find((x) => x.k == k),
                4,
                "#ffe891",
              );
              if(k==='inn'&&!lv&&searching())trailIntro()
              else say(v.gain[lv]);
            },
          )
        : ""),
    manage?again:clear
  );
}
function craft(k){
  const gear=GEAR[k],v=gear||D[k]
  let total=0,i=0,hit=false,started=clock
  function finishCraft(q){
    craftInput=null
    if(gear)equipItem(v.slot,{k,q})
    else {s.pantry.push({k,q});s.stats.cooked++}
    check()
    hall(gear?'forge':'inn')
    say(Q[q].name+' '+v.name)
  }
  if(gear){
    const x=[29,68,48]
    function strike(){
      if(hit)return
      hit=true
      const error=abs(phase()-.72),points=error<.105?2:error<.245?1:0
      total+=points
      cue('metal')
      $('iron').classList.add('struck')
      $('strikeText').textContent=['Glancing blow','Solid blow','Perfect strike'][points]
      setTimeout(()=>{
        if(craftInput?.key!==strike)return
        if(++i===3)return finishCraft(max(has('brom')?1:0,total>=5?2:total>=2?1:0))
        $('iron').classList.remove('struck')
        hit=false
        started=clock
        aim()
      },430)
    }
    function phase(){return (clock-started)%(1.65-i*.15)/(1.65-i*.15)}
    function aim(){
      $('iron').style.setProperty('--aim',x[i]+'%')
      $('strikeText').textContent='Strike '+(i+1)+' of 3'
      tick()
    }
    function tick(){
      if(hit)return
      const p=phase()
      $('hoop').style.transform='scale('+(2.8-2.5*p)+')'
      $('hoop').style.borderColor=abs(p-.72)<.105?'#fff49a':'#fff9'
    }
    sheet(v.name,()=>'<div id="iron">'+btn('<i id="hoop"></i><i class="mallet"></i><i class="sparks"></i><span>Strike</span>',strike,'bullseye')+'</div><h3 id="strikeText"></h3>Tap the hot spot when the ring meets its rim.',null)
    craftInput={key:strike,tick}
    aim()
  }else{
    const target=50+random()*18
    let heat=0
    function servePot(){
      const error=abs(heat-target)
      cue('cook')
      finishCraft(error<=6?2:error<=17?1:0)
    }
    function tick(){
      heat=50-47*cos((clock-started)*2.45)
      $('flame').style.left=heat+'%'
      $('steam').style.opacity=heat/100
    }
    sheet(v.name,()=>'<div class="pot"><div id="steam" class="mist"><i></i><i></i><i></i></div></div>'+
      '<div class="heat" style="--temp:'+target+'%"><i id="flame"></i></div><div class="temps"><span>Cold</span><span style="left:'+target+'%">Simmer</span><span>Burning</span></div>'+
      'Lift the pot as the flame reaches the golden centre.'+btn('Lift off the fire',servePot,'gold'),null)
    craftInput={key:servePot,tick}
  }
  roomSound=gear?'smithy':'tavern'
  ui.className='working'
}
// Regional positions stay fixed across visits. Each journey has its own harvest and patrol records.
const biomes=['Forest','Cave','Dungeon','Dungeon','Forest','Cave','Cave','Dungeon','Forest'];
const bossHues=[0,165,276,35,125,235,192,312,60];
// Each step is a world-space interaction. Completed steps survive portal trips and reloads.
const rescueScenes={
 marta:{cage:true,steps:[['Take the brass key','key',5,-1],['Unlock Marta’s cage']]},
 brom:{wagon:true,steps:[['Block the wagon'],['Break Brom’s chains']]},
 ivy:{cover:'briar',steps:[['Cut the west vine','briar',-4,1],['Cut the east vine','briar',4,-1],['Untangle Ivy']]},
 odo:{cage:true,steps:[['Break the sun seal','bolt',4,-4],['Break the moon seal','charm',-4,-3],['Dispel Odo’s hex']]},
 ulf:{cover:'wood',steps:[['Recover the axe','axe',-5,2],['Split the fallen log']]},
 sten:{cover:'rock',steps:[['Clear loose stone','rock',-3,4],['Brace the shaft','wood',4,2],['Pull Sten clear']]},
 liv:{cover:'herb',steps:[['Gather healing herbs','herb',4,-3],['Fetch the salve','healing',-4,3],['Treat Liv’s wounds']]},
 arne:{wagon:true,steps:[['Block the wagon'],['Grab the cargo key','key',-4,3],['Free Arne']]}
}
function rescueState(o){
 const record=h.rescues??={}
 return record[o.v]??={step:0}
}
function objective(o){
 const scene=rescueScenes[o.v],state=rescueState(o)
 const [name,icon,dx=0,dy=0]=scene.steps[state.step]
 const moving=scene.wagon&&!state.step
 return {name,icon,moving,x:o.x+(moving?o.facing*2.65:dx),y:o.y+dy,size:icon?1.6:1}
}
function rescueStep(o,dt){
 const scene=rescueScenes[o.v],state=rescueState(o)
 if(scene.wagon){
   o.origin??=o.x
   if(!state.step){
     state.phase=(state.phase||0)+dt*(o.v==='arne'?.68:.52)
     o.x=o.origin+7*sin(state.phase)
     o.facing=cos(state.phase)<0?-1:1
   }else Object.assign(o,{x:state.x,facing:state.facing})
 }
 const target=objective(o)
 if(dist(h,target)>(target.moving?1.8:2.1)){o.time=0;return}
 const seconds=target.moving?.22:target.icon?.55:1.5
 o.time=(o.time||0)+dt
 interaction={name:target.name,fill:o.time/seconds}
 if(o.time<seconds)return
 o.time=0
 burst(target,1.6,'#ffdd7e')
 if(target.moving){state.x=o.x;state.facing=o.facing}
 if(++state.step<scene.steps.length){
   cue(target.moving?'wood':'metal')
   say((target.moving?'Wagon stopped! ':'')+objective(o).name)
 }else{
   o.done=true
   h.free.push(o.v)
   h.runes=min(5,h.runes+1)
   cue('grace')
   say(V[o.v].name+' freed!')
   delete h.rescues[o.v]
 }
}
function rescueArt(index,x,y,d){
 c.drawImage(art.rescueKit,index%2*627+4,Math.floor(index/2)*627+4,619,619,x-d/2,y-d,d,d)
}
function paintRescue(o,x,y,z){
 const scene=rescueScenes[o.v],goal=objective(o)
 const bob=sin(3*clock)*.07*z
 glow(x,y-z,z*2.4,'#73cfff65')
 if(scene.wagon){
   c.save()
   c.translate(x,y+(goal.moving?.1*z*sin(clock*16):0))
   c.scale(o.facing||1,1)
   if(goal.moving){
     draw(c,'boar',z*2.6,bob*1.6,z*2.1)
     oval(-z*1.8,0,z*.62,z*.18,'#e4c59788')
   }
   rescueArt(2,0,0,4.4*z)
   draw(c,o.v,0,-1.64*z+bob,2*z)
   c.globalAlpha=.64
   rescueArt(2,0,0,4.4*z)
   c.restore()
 }else{
   draw(c,o.v,x,y-z*.25+bob,2.85*z)
   if(scene.cage){
     c.save();c.globalAlpha=.84;rescueArt(1,x,y+z*.2,3.8*z);c.restore()
   }else{
     for(const side of [-1,1])draw(c,scene.cover,x+side*z*.75,y+z*.35,1.75*z)
   }
 }
 const gx=x+(goal.x-o.x)*z,gy=y+(goal.y-o.y)*z*.5
 if(goal.icon||goal.moving){
   oval(gx,gy,z*1.28,z*.55,'#ffcb483b',2.5,'#ffdf76')
   glow(gx,gy-z*.5,z*1.6,'#ffd35d77')
   if(goal.icon==='key')rescueArt(3,gx,gy+bob,z*2)
   else if(goal.icon)draw(c,goal.icon,gx,gy+bob,z*1.8)
   else label(gx,gy+z,'Block here','#ffe17b',13)
 }
 label(x,y-z*4.1,V[o.v].name+' · '+V[o.v].job,'#bff2ff',15)
 if(dist(h,o)<11)label(x,y-z*4.1-18,goal.name,'#ffe59f',13)
}
let terrain;
function makeTerrain(){
  if(!currentGate())return null;
  const kind=biomes[h.inside], variant=Math.floor(h.inside/3);
  const shapes=[];
  function room(x,y,rx,ry,round=false){
    shapes.push({x,y,rx,ry,round});
  }
  if(kind==='Dungeon'){
    const width=13+variant*2, cross=variant*3-3;
    room(0,11,6,5);
    room(0,5,2.5,8);
    room(0,cross,width+1,2.4);
    room(0,cross,5,5);
    for(const side of [-1,1]){
      room(side*width,cross,5.5,5.5);
      room(side*width,-10,2.5,12);
      room(side*width,-19,5,5);
      room(side*width/2,-19,width/2+1,2.5);
    }
    room(0,-21,9,8);
    if(variant===1)room(0,-9,2,8);
  }else if(kind==='Cave'){
    const bend=[-8,9,-11][variant];
    room(0,11,5,6,true);
    room(0,6,2.8,6);
    room(bend/2,2,abs(bend)/2+3,2.8);
    room(bend,-3,3,7);
    room(bend,-8,5,4,true);
    room(bend/2,-9,abs(bend)/2+3,3);
    room(0,-12,3.3,5);
    room(0,-21,14+variant,10,true);
  }
  return {kind,shapes};
}
function edgeRadius(angle){
  return radius()*(.94+.027*sin(7*angle+h.inside)+.017*cos(11*angle)+.013*sin(17*angle));
}
function onLand(x,y){
  if(!terrain)return x*x+y*y<=radius()**2;
  if(terrain.kind==='Forest')return hypot(x,y)<=edgeRadius(atan2(y,x));
  for(const s of terrain.shapes){
    const dx=abs(x-s.x),dy=abs(y-s.y);
    if(dx<=s.rx&&dy<=s.ry&&(!s.round||(dx/s.rx)**2+(dy/s.ry)**2<=1))return true;
  }
  return false;
}
function fitLand(obj){
  if(onLand(obj.x,obj.y))return obj;
  if(!terrain?.shapes.length){
    const direction=angle(center,obj);
    return Object.assign(obj,at(center,direction,terrain?edgeRadius(direction)-.15:radius()-.15));
  }
  let nearestPoint, best=Infinity;
  for(const s of terrain.shapes){
    let dx=obj.x-s.x,dy=obj.y-s.y;
    if(s.round){
      const scale=.96/hypot(dx/s.rx,dy/s.ry);
      dx*=scale;dy*=scale;
    }else{
      dx=clamp(dx,.25-s.rx,s.rx-.25);
      dy=clamp(dy,.25-s.ry,s.ry-.25);
    }
    const candidate={x:s.x+dx,y:s.y+dy};
    const distance=dist(candidate,obj);
    if(distance<best){best=distance;nearestPoint=candidate}
  }
  return Object.assign(obj,nearestPoint);
}
function clearPath(a,b){
  if(!terrain?.shapes.length)return true;
  const steps=ceil(dist(a,b)*1.5);
  for(let i=1;i<steps;i++){
    if(!onLand(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;
  }
  return true;
}
function walkLand(obj,next){
  if(onLand(next.x,next.y))Object.assign(obj,next);
  else if(onLand(obj.x,next.y))obj.y=next.y;
  else if(onLand(next.x,obj.y))obj.x=next.x;
}
function clipRealm(ox,oy,sx,sy){
  c.drawImage(art.realms,628,628,625,625,0,0,w,H);
  c.beginPath();
  if(terrain.shapes.length){
    for(const s of terrain.shapes){
      const x=ox+s.x*sx,y=oy+s.y*sy;
      if(s.round){
        c.moveTo(x+s.rx*sx,y);
        c.ellipse(x,y,s.rx*sx,s.ry*sy,0,0,tau);
      }else c.rect(x-s.rx*sx,y-s.ry*sy,s.rx*2*sx,s.ry*2*sy);
    }
  }else{
    for(let i=0;i<=256;i++){
      const a=tau*i/256,r=edgeRadius(a);
      c.lineTo(ox+cos(a)*r*sx,oy+sin(a)*r*sy);
    }
    c.closePath();
  }
  c.clip();
}
function populateInterior(point,patrol,gate){
  const cave=terrain.kind==='Cave';
  const sideRoom=terrain.shapes[4];
  const sites=cave?[[0,9],[sideRoom.x,2],[sideRoom.x,-8],[0,-20]]:
    [[0,11],[0,terrain.shapes[3].y],[sideRoom.x,sideRoom.y],[-sideRoom.x,sideRoom.y],[0,-20]];
  for(let j=0;j<10;j++){
    const [x,y]=sites[j%sites.length];
    const pos=fitLand({x:x+(j%2?1:-1)*(2.3+j%3),y:y+sin(j*4)*2});
    point(gate.relic==='heartwood'?'tree3':'iron',pos.x,pos.y,2.5,{res:gate.relic,rare:true,hits:3});
  }
  for(const sign of [-1,1]){
    point('chest',sign*(cave?9:abs(sideRoom.x)),-19,2.2);
    point('torch',sign*2,7,1.7);
    point('torch',sign*3,-17,1.7);
  }
  if(isSealed())return;
  const kinds=gate.mobs.filter(k=>!M[k].elite);
  for(const [x,y] of sites.slice(1))patrol({x,y},kinds,5+h.inside%3,3);
  const elite=gate.mobs.find(k=>M[k].elite);
  if(elite)patrol({x:0,y:-20},[elite],1,2);
  if(h.awake)spawn(map.boss,0,7).hp=h.bossHP||gate.hp;
}
const elixirs={
  healing:{name:'Healing',text:'Restore 55% health',cost:{herb:2,berry:1},color:'#ff686d'},
  rage:{name:'Rage',text:'Deal 75% more damage for 12s',cost:{mushroom:2,berry:2},color:'#ff9f38'},
  ward:{name:'Shield',text:'Prevent damage for 7s',cost:{jelly:3,herb:1},color:'#73daff'}
};
function potionStock(){
  return s.elixirs??={};
}
function potionSelect(id){
  if(!potionStock()[id])return;
  s.belt=id;
  save();
}
const stallCost={wood:12,stone:6,herb:2}
function alchemist(id='healing'){
  if(!s.alchemyBuilt)return sheet('Alchemist’s ruins',()=>
    '<div class="ruinedShop"></div>'+row('A broken mortar, a copper kettle and the scent of frostmint. Restore the stall to brew potions for the road.')+
    (s.town.level<2?btn('Reach Hamlet · View goals',townHub):
      buy('Restore the Alchemist',stallCost,()=>{s.alchemyBuilt=true;cue('wood');alchemist()})))
  const v=elixirs[id],stock=potionStock()
  const again=()=>alchemist(id)
  function scene(body){
    openInterior('laboratory','workshop',clear,()=>'<div class="lintel">'+btn('‹ Village',clear)+'<strong>Alchemist</strong>'+btn('Recipes',again)+'</div>'+
      '<div class="mist"><i></i><i></i><i></i></div>'+body())
    roomSound='larder'
  }
  function mixDose(sequence,step=0,miss=false){
    const stirring=step>=sequence.length
    const order=id==='rage'?[2,1,0]:id==='ward'?[1,2,0]:[0,1,2]
    const stir=step-sequence.length
    function choose(key){
      if(key!==(stirring?order[stir]:sequence[step])){
        tone(165)
        return mixDose(sequence,stirring?sequence.length:0,true)
      }
      tone(420+step*95)
      if(stir!==2)return mixDose(sequence,step+1)
      if(!can(v.cost))return again()
      for(const [k,n] of entries(v.cost))add(s.items,k,-n)
      add(stock,id)
      potionSelect(id)
      cue('cook')
      check()
      scene(()=>'<div class="labDesk"><strong>'+badge(id)+v.name+' bottled</strong><p>One dose packed for the road.</p>'+btn('Brew another',again,'gold')+btn('Leave',clear)+'</div>')
    }
    scene(()=>(stirring?'<div class="whorl">'+order.map((n,i)=>btn(i<stir?'✓':i+1,()=>choose(n),'bubble pos'+n+(i===stir?' lit':''),i<stir)).join('')+'</div>':'')+
      '<div class="labDesk"><strong>'+v.name+' · '+(stirring?'Stir the cauldron':'Add ingredients')+'</strong>'+
      sub((miss?'Try again · ':'')+(stirring?'Tap the glowing bubbles in order': 'Next · '+ITEMS[sequence[step]].name))+
      (stirring?'<p>✦　'+(stir+1)+' / 3　✦</p>':
      '<div class="formula">'+sequence.map((k,i)=>'<span class="'+(i===step?'now':i<step?'added':'')+'">'+badge(k)+'</span>').join('')+'</div>'+
      '<div class="bottles">'+['berry','herb','jelly','mushroom'].map(k=>btn(badge(k)+sub(ITEMS[k].name),()=>choose(k))).join('')+'</div>')+'</div>')
  }
  scene(()=>'<div class="labDesk"><div class="bottles">'+each(elixirs,(key,p)=>btn(badge(key)+sub(p.name+' × '+(stock[key]||0)),()=>alchemist(key),key===id?'chosen':''))+'</div>'+
    '<strong>'+v.text+'</strong>'+sub(costText(v.cost))+
    btn('Brew '+v.name,()=>mixDose(entries(v.cost).flatMap(([k,n])=>Array(n).fill(k))),'gold',!can(v.cost))+
    (stock[id]?btn(s.belt===id?'Packed':'Pack',()=>{potionSelect(id);again()},'',s.belt===id):'')+'</div>')
}
function drink(){
  if(!trip||ui.firstChild||!h.belt||!potionStock()[h.belt]||h.hp<=0)return;
  const id=h.belt;
  if(id==='healing'&&h.hp>=h.stats.hp)return say('Already at full health');
  if(id==='healing')heal(h.stats.hp*.55);
  if(id==='rage')h.rageUntil=h.t+12;
  if(id==='ward')h.wardUntil=h.t+7;
  potionStock()[id]--;
  h.belt=null;
  burst(h,3,elixirs[id].color);
  float(h,elixirs[id].name,elixirs[id].color);
  cue('grace');
  save();
  updateHud();
}
function dodgeChance(stats,boots=0){
  return min(.4,(stats.dodgeChance??.06)+boots*.02);
}
function drawReturnGate(x,y,z){
  const progress=clamp(1-h.horn/3,0,1);
  const size=z*(2+progress*3);
  c.save();
  c.globalAlpha=min(1,progress*7);
  glow(x,y-size*.4,size*.8,'#48f5ffcc');
  c.drawImage(art.rifts,300,0,300,300,x-size/2,y-size,size,size);
  for(let i=0;i<22;i++){
    const phase=(clock*.86+i/22)%1;
    const angle=i*2.4+clock*4;
    oval(x+cos(angle)*size*.52*(1-phase),y+sin(angle)*size*.17-phase*size,2,3,'#bafff9');
  }
  c.restore();
}

const portals = [
  {rank:'E',name:'Briar Hollow',x:0,y:-23,color:'#65ffc0',mobs:['slime','twigling'],boss:'Briarjaw',hp:540,relic:'heartwood'},
  {rank:'D',name:'Winterfang',x:-44,y:12,color:'#99deff',mobs:['wolf','boar','slime'],boss:'Frostmaw',hp:1050,relic:'heartwood'},
  {rank:'C',name:'Thorn Citadel',x:49,y:36,color:'#e0a4ff',mobs:['goblin','slinger','brute'],boss:'Mossjaw the Old',hp:1850,relic:'heartwood'},
  {rank:'B',name:'Embervault',x:0,y:-23,color:'#ffc069',mobs:['bogling','toad'],boss:'Cinder Queen',hp:2350,relic:'bogiron'},
  {rank:'A',name:'Bloodfen',x:-44,y:12,color:'#ff8277',mobs:['skeleton','wisp'],boss:'Widow of the Fen',hp:3300,relic:'bogiron'},
  {rank:'S',name:'Sunken Crown',x:49,y:36,color:'#ffe582',mobs:['toad','wisp','fenbrute'],boss:'The Mire Mother',hp:4850,relic:'bogiron'},
  {rank:'A',name:'Rimewatch',x:0,y:-32,color:'#a2dcff',mobs:['wolf','slinger'],boss:'The Cairn Keeper',hp:5200,relic:'rimeglass',cell:1,threat:'Severe'},
  {rank:'S',name:'Aurora Vault',x:-51,y:24,color:'#90ffdf',mobs:['wisp','skeleton','fenbrute'],boss:'Glassbinder',hp:6600,relic:'rimeglass',cell:2,threat:'Extreme'},
  {rank:'S+',name:'The Last Beacon',x:46,y:48,color:'#ffd892',mobs:['wolf','skeleton','brute'],boss:'Jarl of the Long Night',hp:8500,relic:'rimeglass',cell:5,threat:'Legendary'}
]
const bossPatterns = [
  ['slam','charge'],['charge','charge','slam'],['slam','charge','summon','slam'],
  ['spit','slam','spit'],['leap','summon','spit'],['spit','leap','summon','spit','slam'],
  ['charge','slam','charge'],['spit','summon','leap','slam'],['charge','summon','slam','spit','charge']
]
function regionLog(land) {
  s.regions ??= {}
  return s.regions[land] ??= {fog:{},closed:[],found:[],paid:0,round:1}
}
// Heart of the Realm. Campaign flags live in the region. Only the encounter travels in the trip save.
const guardians={
 forest:{name:'Thornbound King',hp:3600,blessing:'+10% maximum health',branch:'Golden oak',special:'Root eruption',adds:'wolf',color:'#ffca45'},
 fen:{name:'Mire Empress',hp:7850,blessing:'+10% gathering speed',branch:'Water blossoms',special:'Rising mire',adds:'toad',color:'#f291ff'},
 pass:{name:'Crown of Winter',hp:12800,blessing:'5% less damage taken',branch:'Frost crystals',special:'Crystal storm',adds:'wisp',color:'#73ebff'}
}
const realmOrder=['forest','fen','pass']
const stones=[{x:0,y:-5},{x:-4.1,y:1.2},{x:4.1,y:1.2}]
const runeColors=['#95ff80','#f08eff','#72e7ff']
const waveNames=['Awakening','Hunt','Swarm','Warband','Champions','Last stand']
const invasions={
 forest:['slime','wolf','twigling','goblin','slinger','brute'],
 fen:['bogling','toad','wisp','skeleton','slinger','fenbrute'],
 pass:['skeleton','wolf','wisp','slinger','toad','brute']
}
function migrateRealms(){
 if(s.legacyRoads)return
 if(s.q===QUESTS.length-1)s.q=QUESTS.length
 const logged=k=>s.regions?.[k]?.found?.length||s.regions?.[k]?.closed?.length||trip?.land===k
 const pass=!!(logged('pass')||s.bosses.includes('miremother'))
 const fen=!!(pass||logged('fen')||s.stats.fen||s.bosses.includes('mossjaw')&&vals(s.b).filter(Boolean).length>=3&&vals(s.heroes).some(v=>v.lv>=4))
 s.legacyRoads={fen,pass}
}
function litStones(k){
 const log=regionLog(k)
 return log.restored||log.round>1?regionalGates[k]:log.closed
}
function heartNearby(){
 return h.journey&&s.b.inn&&!searching()&&!currentGate()&&!h.ritual&&dist(h,center)<7
}
function heartMenu(){
 if(!heartNearby())return
 const log=regionLog(h.land),lit=litStones(h.land),g=guardians[h.land]
 sheet(log.restored?'Heart restored':'Heart of '+map.name,()=>
   '<div class="sealRow">'+regionalGates[h.land].map((id,j)=>'<div class="'+(lit.includes(id)?'lit':'')+'"><i style="background-position:'+j*50+'% 0"></i>'+portals[id].boss+'</div>').join('')+'</div>'+
   (log.restored?row(g.branch+' · '+g.blessing+sub('Challenge the guardian again for practice. First-clear rewards are permanent.')):row(lit.length+' / 3 stones awake'+sub('Seal each portal to return its spirit here. You can safely prepare in town.')))+
   (lit.length===3?row(g.name+sub(log.checkpoint?'The invasion is complete. Challenge the guardian directly or repeat all six waves.':'Survive six waves over three minutes, then defeat the fused guardian. Stay within the gold ring.'))+
     (log.checkpoint?btn('Face guardian',()=>beginRitual(true),'gold'):'')+
     btn(log.checkpoint?'Repeat the full ritual':'Begin ritual · 3:00',()=>beginRitual(false),'gold')+btn('Return to town',()=>{clear();horn()}):
     regionalGates[h.land].filter(id=>!lit.includes(id)).map(id=>btn('Track '+portals[id].name,()=>markRoute(portals[id]))).join('')))
}
function beginRitual(direct){
 const log=regionLog(h.land)
 if(!heartNearby()||litStones(h.land).length!==3||direct&&!log.checkpoint)return
 clear();held={};walk=0
 h.ritual={stage:'waves',time:0,wave:-1,next:1,tears:[],hazards:[],first:!log.restored}
 Object.assign(h,{x:0,y:5,inv:2,horn:0,waypoint:null,awake:false})
 world=[];shots=[];enemies=[];pets=[];interaction=null
 if(direct){
   // Loan back upgrades from this hero's best surviving run, keeping current equipment and food.
   const build=log.veterans?.[s.hero]
   if(build&&build.lv>h.lv){
     for(const [k,n] of entries(build.pass)){
       for(let i=h.pass[k]||0;i<n;i++)apply(h.stats,P[k].p)
     }
     h.pass={...build.pass};h.weapons={...build.weapons};h.lv=build.lv;h.hp=h.stats.hp
   }
   startGuardian()
 }
 save();updateHud()
}
function resetArena(){
 enemies=[];shots=[];effects=[];pets=[];combatFx.length=0
 Object.assign(h,{x:0,y:5,inv:2,horn:0})
 Object.assign(h.ritual,{time:0,hazards:[],tears:[]})
 lookX=lookY=0;held={};pad=null;walk=0
}
function startGuardian(){
 resetArena()
 const r=h.ritual,g=guardians[h.land]
 Object.assign(r,{stage:'guardian',phase:1,specialAt:5})
 const e=spawn(map.boss,0,0)
 Object.assign(e,{guardian:true,hp:g.hp,maxHp:g.hp,x:0,y:-2,cd:1.8})
 h.awake=true;h.bossHP=e.hp
 cue('horn');say(g.name);save()
}
function restoreLand(){
 const r=h.ritual,log=regionLog(h.land),g=guardians[h.land]
 if(r?.stage!=='guardian')return
 r.first=!log.restored
 if(r.first){
   log.restored=true;log.checkpoint=true;log.homecoming=true
   const treasure={gold:250*map.danger,essence:6*map.danger,[['heartwood','bogiron','rimeglass'][map.danger-1]]:8}
   for(const [k,n] of entries(treasure)){add(s.items,k,n);add(h.secured??={},k,n)}
   if(h.land==='forest')h.stats.hp*=1.1
   if(h.land==='fen')h.stats.gather+=.1
 }
 r.stage='bloom';r.time=0;h.awake=false;h.bossHP=0;h.hp=h.stats.hp;h.inv=5
 r.hazards=[];cue('grace');save()
}
function endRitual(){
 const r=h.ritual,g=guardians[h.land]
 delete h.ritual
 generate();save();updateHud()
 sheet(map.name+' restored',()=>'<div class="branchArt branch'+(map.danger-1)+'"></div>'+
   row(g.name+' defeated'+sub(g.branch+' · '+g.blessing))+
   (r.first?row('Legendary chest · '+250*map.danger+' gold, '+6*map.danger+' essence and 8 '+ITEMS[['heartwood','bogiron','rimeglass'][map.danger-1]].name+sub('Treasure secured. Return to see a new branch grow.')):row('Guardian challenge complete'))+
   btn('Return to the village',()=>{clear();finish(false)},'gold')+btn('Explore the restored land',clear),null)
}
function waveTick(r,dt){
 if(r.time>=180){
   resetArena()
   r.stage='fusion'
   const log=regionLog(h.land)
   log.checkpoint=true
   const veterans=log.veterans??={}
   if(!veterans[s.hero]||veterans[s.hero].lv<=h.lv)
     veterans[s.hero]={lv:h.lv,pass:{...h.pass},weapons:{...h.weapons}}
   h.hp=h.stats.hp;cue('horn');save();return
 }
 const wave=Math.floor(r.time/30),pool=invasions[h.land]
 if(wave!==r.wave){
   if(wave){
     heal(h.stats.hp*.16)
     h.xp+=ceil(heroNeed(h.lv)*.65)
     burst(center,16,runeColors[wave%3])
     if(enemies.length>30)enemies=enemies.sort((a,b)=>dist(a,h)-dist(b,h)).slice(0,30)
   }
   r.wave=wave;r.next=r.time
   cue('grace');say('Wave '+(wave+1)+' · '+waveNames[wave]+(wave?' · Health restored':''))
 }
 if(r.time>=r.next&&enemies.length<48){
   r.next=r.time+[2.7,2.35,1.9,2.1,1.85,1.5][wave]
   const count=[2,3,5,4,4,6][wave],angle0=random()*tau
   for(let j=0;j<count;j++){
     const p=at(center,angle0+j*tau/count,15.6)
     if(dist(p,h)<5)continue
     const champion=wave>=4&&j===0&&r.time>=(r.eliteAt||0)
     if(champion)r.eliteAt=r.time+9
     const index=champion?5:wave<2?wave:wave===2?(j===0?2:0):wave===3?(j===0?4:3):Math.floor(random()*5)
     r.tears.push({...p,k:pool[index],wait:.85})
   }
 }
 r.tears=r.tears.filter(t=>{
   t.wait-=dt
   if(t.wait>0)return true
   if(dist(t,h)>2.5){
     const e=spawn(t.k,0,0)
     e.x=t.x;e.y=t.y
     e.invader=true
     e.hp=e.maxHp=round(e.hp*(M[t.k].elite?.52:[.4,.5,.42,.63,.7,.82][wave]))
   }
   return false
 })
}
function guardianTick(r,dt){
 const e=enemies.find(o=>o.guardian)
 if(!e)return
 const fraction=e.hp/e.maxHp,stage=fraction>.7?1:fraction>.35?2:3
 const g=guardians[h.land]
 if(stage!==r.phase){
   r.phase=stage;r.specialAt=r.time+.8;cue('metal');burst(e,5,g.color);say('Phase '+stage+' · '+g.name)
 }
 if(r.time>=r.specialAt){
   r.specialAt=r.time+[0,8,6,4.8][stage]
   const danger=(x,y,radius,delay)=>r.hazards.push({x,y,radius,delay,age:0})
   if(h.land==='forest'){
     for(let n=0;n<3+stage;n++)danger(h.x+(n-2)*3.2,h.y+sin(n*3)*2,2.1,1+n*.15)
   }else if(h.land==='fen'){
     danger(h.x,h.y,3.4,1.4)
     for(let j=0;j<stage+1;j++){const p=at(h,tau*j/(stage+1)+e.phase,5);danger(p.x,p.y,2.9,1.6)}
   }else{
     for(let j=-2;j<=2;j++)danger(h.x+3*j,h.y+2*j,2.2,1.55+j*.18)
   }
   if(stage>=2&&enemies.length<18)for(let j=0;j<stage;j++)spawn(g.adds,random()*tau,9)
   if(stage===3)for(let j=0;j<10;j++)projectile(e,j*tau/10,{range:19,speed:6,dmg:18,source:'spit'},true)
   say(g.special+' · Move out of the rings')
 }
 r.hazards=r.hazards.filter(p=>{
   p.age+=dt
   if(p.age<p.delay)return true
   if(!p.fired){p.fired=true;burst(p,p.radius,g.color);cue(['roots','fire','ice'][map.danger-1])}
   if(dist(p,h)<p.radius)hurt({...p},14+map.danger*4)
   return p.age<p.delay+(h.land==='fen'?2.2:.38)
 })
}
function ritualTick(dt){
 const r=h.ritual
 if(!r)return false
 r.time+=dt
 if(r.stage==='waves')waveTick(r,dt)
 if(r.stage==='fusion'){
   for(const [mark,sound] of [[.4,'cast'],[1.85,'cast'],[3.3,'cast'],[5,'roots'],[7.4,'storm'],[8.7,'horn']])
     if(r.time-dt<mark&&r.time>=mark)cue(sound)
   if(r.time>=10)startGuardian()
   return true
 }
 if(r.stage==='bloom'){
   if(!r.reset){resetArena();r.reset=true}
   if(r.time>=2&&r.time-dt<2)cue('grace')
   if(r.time>=4)endRitual()
   return true
 }
 if(r.stage==='guardian')guardianTick(r,dt)
 return false
}
function ritualText(r){
 if(r.stage==='waves'&&r.wave<0)return '3:00 · Prepare'
 if(r.stage==='waves')return timer(ceil(180-r.time))+' · '+(r.wave+1)+'/6 '+(waveNames[r.wave]||'Prepare')
 if(r.stage==='guardian')return 'Phase '+r.phase+' · '+guardians[h.land].special
 return r.stage==='fusion'?'The Convergence':'The land awakens'
}
function sacred(index,x,y,d,dy=d){
 c.drawImage(art.sacred,4+index%3*418,4+Math.floor(index/3)*410,410,400,x-d/2,y-dy,d,dy)
}
function guardianImage(pose,x,y,d){
 const row=map.danger-1,top=[0,414,817][row],bottom=[410,799,1248][row]
 c.drawImage(art.guardians,pose*418+4,top,410,bottom-top,x-d*.5,y-d,d,d)
}
function drawHeart(ox,oy,z){
 const log=regionLog(h.land),lit=litStones(h.land),r=h.ritual
 const bloom=r?.stage==='bloom',fusion=r?.stage==='fusion'
 const growth=log.restored&&!r?1:bloom?clamp(r.time/2.4,0,1):0
 c.save()
  if(growth){
    c.fillStyle='rgba(255,219,86,'+(.075*growth)+')'
    c.fillRect(0,0,w,H)
    for(let j=0;j<10;j++){
      const a=clock*.52+j*4.7,x=(j*144+w+sin(a)*45)%w,y=(j*97+H+cos(a)*26)%H
      const width=1.1+abs(sin(clock*8+j))*3
      for(const side of [-1,1])oval(x+side*width*.7,y+sin(a*4)*3,width*.7,2.7,j%2?'#ffcc51':'#fff3a8')
    }
  }
  if(!growth&&!r){
   c.fillStyle='#8052a318';c.fillRect(0,0,w,H)
 }
 if(!r||bloom)for(let j=0;j<22;j++){
   const x=(w+j*173+sin(clock*.7+j)*26)%w,y=H-((j*73+clock*14)%H)
   oval(x,y,2+sin(j+clock),1.8,growth?'#fff5aabe':'#ca9df9b0')
 }
 if(r&&!bloom){
   oval(ox,oy,17*z,8.5*z,null,3,'#ffda79')
   for(const p of r.tears){
     const x=ox+p.x*z,y=oy+p.y*z*.5
     glow(x,y-z,1.8*z,'#f277cf9e')
     oval(x,y-z,.65*z,z,'#2a0e49b0',2,'#ffd2fd')
   }
   for(const p of r.hazards){
     const x=ox+p.x*z,y=oy+p.y*z*.5,d=p.radius*z
     oval(x,y,d,d/2,p.fired?guardians[h.land].color+'af':'#e831355f',2,'#ffc6a1')
     const scale=min(1,p.age/p.delay)
     oval(x,y,d*scale,d*.5*scale,null,2,'#ffff9d')
     if(p.fired){
       if(h.land==='forest')draw(c,'briar',x,y,d)
       if(h.land==='pass')sacred(8,x,y,d)
       if(h.land==='fen')glow(x,y,d,'#d974ffbb')
     }
   }
 }
 if(h.essence){
   const a=h.t-h.essence.time,j=h.essence.id%3
   if(a<2.6){
     const p=stones[j],u=clamp(a/2.3,0,1)
     const x=ox+z*(p.x+(h.essence.x-p.x)*(1-u)),y=oy+z*((p.y+(h.essence.y-p.y)*(1-u))*.5-2-3*sin(u*Math.PI))
     glow(x,y,2*z,runeColors[j]);oval(x,y,z*.33,z*.33,'#fffcc3')
   }
 }
 if(abs(ox-w/2)>w/2+z*10||abs(oy-H/2)>H/2+z*11){c.restore();return}
 c.globalAlpha=r&&!fusion&&!bloom?.43:.84
 sacred(5,ox,oy+z*2.65,10.6*z,5.3*z)
 for(const [j,p] of stones.entries()){
   const active=lit.includes(regionalGates[h.land][j]),x=ox+p.x*z,y=oy+p.y*z*.5
   c.save()
   if(!active){c.filter='grayscale(1) brightness(.63)'}
   else{
     glow(x,y-z*1.45,2.4*z,runeColors[j]+'96')
     c.strokeStyle=runeColors[j];c.lineWidth=2;c.beginPath();c.moveTo(ox,oy);c.lineTo(x,y);c.stroke()
   }
   sacred(j,x,y,3.2*z)
   c.restore()
 }
 c.globalAlpha=1
 if(growth){
   glow(ox,oy-2*z,5*z,'#fff19277')
   c.globalAlpha=bloom?1:.7
   sacred(4,ox,oy,z*(2+growth*5))
   c.globalAlpha=1
   for(let i=0;i<14;i++)draw(c,'flowers',ox+z*6*cos(i*2.4),oy+z*3*sin(i*2.4),z*growth*1.15)
   if(bloom){
     oval(ox,oy,z*r.time*8,z*r.time*4,null,6,'#fff8ae')
     if(r.time>2)draw(c,'chest',ox,oy+z*1.25,z*2)
   }
 }else sacred(3,ox,oy,z*2.4)
 if(fusion){
   const t=r.time,u=clamp((t-4.5)/3,0,1)
   for(const [j,p] of stones.entries()){
     const a=clamp((t-j*1.45)/1.35,0,1)
     if(!a||u===1)continue
     const ang=j*tau/3-Math.PI/2+u*u*9
     const x=ox+z*(1-u)*(p.x*(1-a)+5*cos(ang)*a)
     const y=oy+z*((p.y*.5*(1-a)+2*sin(ang)*a)*(1-u)-a)
     const id=regionalGates[h.land][j]
     c.save();c.globalAlpha=a*(1-u*.5)
     glow(x,y-1.5*z,z*3,portals[id].color+'b0')
     c.filter='hue-rotate('+bossHues[id]+'deg) saturate(1.4)'
     animateCreature({phase:j},map.boss,x,y,z*(2.3+1.8*a)*(1-u*.65),j===0,h)
     c.restore()
     if(t<4.5)label(clamp(x,68,w-68),y+15,portals[id].boss,'#fff1bd',12)
   }
   const a=clamp((t-7.3)/1.45,0,1)
   glow(ox,oy-z*2,z*(.1+u*8),'#fff2bd'+(t<9?'ac':'52'))
   if(a){
     guardianImage(t>9?0:1,ox,oy,z*7*a)
     label(ox,oy+z*1.8,guardians[h.land].name,'#ffe587',22)
   }
 }
 c.restore()
}
function branchSheet(k){
 const index=realmOrder.indexOf(k),log=regionLog(k),g=guardians[k]
 const next=realmOrder[index+1]
 sheet(g.branch,()=>'<div class="branchArt branch'+index+'"></div>'+row(MAPS[k].name+' restored'+sub('Permanent blessing · '+g.blessing))+
  row(next?MAPS[next].name+' is awake.':realmOrder.every(key=>regionLog(key).restored)?'Three realms restored. Six leaves remain sealed.':'Skeld Pass is restored. Six leaves remain sealed.')+
  btn('Visit Yggdrasil',atlas,'gold')+btn('Back to town',clear))
}
let growthScene=null
function homecoming(){
 const k=realmOrder.find(key=>s.regions?.[key]?.homecoming)
 if(!k)return
 growthScene={k,start:clock}
 cue('grace')
}
function treeButtons(){
 return realmOrder.map((k,i)=>s.regions?.[k]?.restored?'<button class="twig twig'+i+'" id="twig'+i+'" aria-label="'+guardians[k].branch+' blessing"></button>':'').join('')
}
function villageTree(width,height){
 const mid=width*.5
 c.drawImage(art.treeArch,mid-width*.173,height*.008,width*.346,height*.197)
 for(const [i,k] of realmOrder.entries()){
   if(!s.regions?.[k]?.restored)continue
   let scale=1
   if(growthScene?.k===k){
     const t=clock-growthScene.start
     scale=clamp((t-.6)/1.5,0,1)
     const x=mid+(i-1)*width*.26*min(t/2,1),y=height*(.15-.1*min(1,t/.8))
     for(let j=0;j<16;j++){
       const f=clamp(t/2-j*.025,0,1)
       oval(mid+(i-1)*width*.26*f,height*(.15-.1*min(1,f*2.5))+.006*width*sin(16*f),2.7-j*.13,2.7-j*.13,'#fff2a0')
     }
     glow(x,y,width*.09,guardians[k].color+'be')
     if(t>=2.45&&!ui.firstChild){
       regionLog(k).homecoming=false;growthScene=null;save();branchSheet(k)
     }
   }
   if(!scale)continue
   c.save()
   c.translate(mid+width*(i-1)*.136,height*(i===1?.087:.109))
   if(i===0)c.scale(-1,1)
   if(i===1)c.rotate(-Math.PI*.25)
   const d=width*(i===1?.085:.15)*scale
   sacred(6+i,d/2,0,d)
   c.restore()
 }
}

const regionalGates={forest:[0,1,2],fen:[3,4,5],pass:[6,7,8]};
function gatesFor(land) {
  return s.b.inn && !searching() ? regionalGates[land] : []
}
function radius() {
  return !h.journey?62:h.inside==null?82:34
}
function zoneState(){
  const key=h.inside??'roads'
  return h.zones[key]??={gone:[],slain:[],damage:{},fog:{}}
}
function currentGate(){return portals[h.inside]}
function isSealed(){
  return h.inside!=null&&regionLog(h.land).closed.includes(h.inside)
}
function nearbyGate(){
  return gatesFor(h.land).find(i=>dist(h,portals[i])<5.5)
}
function showPortal(i,close=clear){
  const gate=portals[i], log=regionLog(h.land)
  const sealed=log.closed.includes(i)
  const cell=sealed?6:(gate.cell??i)
  const nearby=nearbyGate()===i
  const enemiesHere=gate.mobs.map(k=>M[k].name).join(' · ')
  sheet(gate.name,()=>'<div class="gateArt" style="background-image:url('+art.rifts.src+');background-position:'+
    ((cell)%3*50)+'% '+Math.floor((cell)/3)*50+'%"></div>'+
    row(biomes[i]+' · Rank '+gate.rank+' · '+(gate.threat||['Easy','Moderate','Dangerous','Hard','Severe','Extreme'][i])+sub(enemiesHere))+
    row(rateThreat(gateLevels[i]))+row('Boss · '+gate.boss+sub('Gather '+ITEMS[gate.relic].name+(gate.relic!=='heartwood'?' with gobsteel tools':' from ancient trees')+' inside.'))+
    (sealed?row('Sealed · Boss defeated'):nearby?btn('Enter portal',()=>crossGate(i),'gold'):
     btn('Mark route',()=>markRoute(gate),'gold')),close)
}
function markRoute(point){
  h.waypoint={x:point.x,y:point.y,size:1}
  clear()
  say('Follow the gold diamond')
}
function crossGate(i){
  if(h.ritual)return
  if(i!=null&&(regionLog(h.land).closed.includes(i)||nearbyGate()!==i))return
  const gateId=i??h.inside,gate=portals[gateId]
  if(h.hp<=0)return
  if(i==null){
    h.x=gate.x
    h.y=gate.y+4
  }else{
    h.x=0
    h.y=11
  }
  Object.assign(h,{inside:i,waypoint:null,horn:0,inv:1.8,gather:0,
    awake:false,bossHP:0,runes:0,progress:'',swing:0})
  clear()
  lookX=lookY=0
  generate()
  bars()
  save()
  if(i==null&&regionLog(h.land).closed.includes(gateId)){
    h.essence={id:gateId,x:h.x,y:h.y,time:h.t}
    if(litStones(h.land).length===3&&!regionLog(h.land).restored){
      h.waypoint={x:0,y:0,size:1};save();return say('Three stones awake · Return to the gold diamond')
    }
  }
  say(i==null?'Back in '+map.name:'Find the northern altar to awaken '+gate.boss)
}
function gateAction(){
  if(h.ritual)return
  if(heartNearby())return heartMenu()
  if(h.inside!=null){
    if(regionLog(h.land).closed.includes(h.inside))return crossGate(null)
    sheet('Leave '+currentGate().name+'?',()=>row('The portal stays open. The boss recovers when you leave. Your pack travels with you.')+
      btn('Return to overworld',()=>crossGate(null),'gold'))
  }else{
    const i=nearbyGate()
    if(i!=null)showPortal(i)
  }
}
function trailDistance(x,y){
  if(h.inside!=null)return max(abs(x)-1,y-13,-24-y)
  const fork=portals[regionalGates[h.land][x<0?1:2]]
  const branch=x*fork.y/fork.x
  return min(max(abs(x)-1.25,y-1,-65-y),max(abs(y-branch)-1.65,-68-x,x-65))
}
function buildRegion(put){
  if(h.ritual){
    enemies=h.ritual.foes||[];drops=h.ritual.drops||[]
    initSurvey();return
  }
  const gate=currentGate(), log=regionLog(h.land), zone=zoneState()
  if(gate){
    fitLand(h);
    if(h.waypoint&&!onLand(h.waypoint.x,h.waypoint.y))h.waypoint=null;
    // Old open arenas used different object indices. Preserve rewards and boss state.
    if(!zone.layout&&terrain.shapes.length){
      zone.gone=[];zone.slain=[];zone.damage={};zone.fog={};
    }
    zone.layout=terrain.kind;
  }
  const limit=radius(), fen=h.land==='fen'
  const randomSite=rand((h.land==='pass'?93581:fen?71261:13861)+(h.inside??-1)*319)
  const reserve=[]
  const point=(k,x,y,size,extra={})=>{
    reserve.push({x,y})
    put(k,x,y,size,extra)
  }
  function patrol(site,kinds,count,range){
    for(let j=0;j<count;j++){
      const index=zoneCounter++
      if(zone.slain.includes(index))continue
      const mob=spawn(kinds[j%kinds.length],0,0)
      Object.assign(mob,at(site,tau*j/count,range),{camp:site,patrolId:index,orbit:range,phase:tau*j/count})
      fitLand(mob);setThreat(mob,site)
    }
  }
  let zoneCounter=0
  if(!gate){
    point('sign',-2,1,3)
    point('rock',-3,4,2.6,{res:'stone',hits:3})
    point('tree0',3,-3,4.5,{res:h.land==='forest'?'wood':'bark',hits:3})
    point('chest',0,-9,2.2)
    if(h.rescueTrail){
      for(const [x,y] of [[-18,2],[-14,4],[-10,5],[-6,3],[-15,9]])
        point('tree0',x,y,4,{res:'wood',hits:3,trail:true});
      for(const [x,y] of [[-19,10],[-10,9],[-6,8]])
        point('rock',x,y,2.5,{res:'stone',hits:3,trail:true});
    }
    for(const i of gatesFor(h.land)){
      const p=portals[i]
      point('rift',p.x,p.y,5.2,{gateIndex:i})
      if(!log.closed.includes(i))patrol({x:p.x,y:p.y},p.mobs.slice(0,2),3+i%3,5)
      else zoneCounter+=3+i%3
    }
    for(const [x,y] of [[-30,-41],[44,-38],[-12,50],[-53,38],[12,-63],[61,-6]]){
      point('chest',x,y,2.7)
      point('wall',x-3,y-2,3.4)
    }
    h.captives.forEach((v,i)=>{
      const x=i?32:-21,y=i?22:6
      const state=h.rescues?.[v]
      point('rescue',x,y,3.5,{v,origin:x,facing:state?.facing||1})
      if(rescueScenes[v].wagon&&state)world.at(-1).x=state.x??x+7*sin(state.phase||0)
      if(!h.rescueTrail||i)patrol({x,y},fen?['bogling','skeleton']:['goblin','slinger'],4,3.2)
    })
    // Append patrols to preserve saved indices of earlier camps.
    if(h.rescueTrail){
      patrol({x:-12,y:3},['slime'],1,1)
      patrol({x:-25,y:7},['slime'],1,2)
    }else if(searching()){
      weaponCamps.forEach((site,index)=>{
        const camp={x:site.x,y:site.y,cacheIndex:index}
        point('chest',site.x,site.y,2.8,{cacheIndex:index,done:index<s.cacheIndex})
        if(index<s.cacheIndex){
          zoneCounter+=site.guards.length
          return
        }
        patrol(camp,site.guards,site.guards.length,3.5)
      })
    }else{
      const groups=[['slime','twigling'],['wolf','boar'],['goblin','slinger'],['skeleton','wisp'],['toad','goblin']]
      for(const [x,y] of [[11,5],[5,20],[-26,-17],[32,-28],[-31,35],[10,59],[-53,-30]]){
        const site={x,y},tier=districtThreat(site,map.danger).tier
        const pool=map.danger===1?groups[tier]:map.danger===2?['bogling','toad','wisp']:['skeleton','wolf','slinger']
        patrol(site,pool,3+Math.floor(tier/2),3)
      }
    }
  }else{
    point('altar',0,-22,5)
    if(terrain.shapes.length){
      populateInterior(point,patrol,gate);
      h.gone=zone.gone;
      world=world.filter(o=>!zone.gone.includes(o.id));
      for(const node of world)if(zone.damage[node.id])node.hits=zone.damage[node.id];
      initSurvey();
      return;
    }
    for(const side of [-1,1]){
      for(let j=-20;j<10;j+=6)put('torch',side*2,j,1.7)
      point('chest',side*16,-9,2.6)
      for(let j=0;j<5;j++){
        const x=side*(5+randomSite()*15),y=-17+j*7
        point(gate.relic==='heartwood'?'tree3':'iron',x,y,gate.relic==='heartwood'?4.2:3,{res:gate.relic,hits:3,rare:true})
      }
    }
    if(!log.closed.includes(h.inside)){
      for(const [x,y] of [[0,0],[-15,-10],[15,-10],[0,-21]]){
        const mobs=gate.mobs.filter(k=>!M[k].elite)
        patrol({x,y},mobs,5+h.inside%3,4)
      }
      if(gate.mobs.length===3 && M[gate.mobs[2]].elite)patrol({x:0,y:-18},gate.mobs.slice(2),1,2)
      if(h.awake)spawn(map.boss,0,7).hp=h.bossHP||gate.hp
    }
  }
  function scatterSites(n,place){
    for(let i=0;i<n;i++){
      const pos=at(center,randomSite()*tau,(limit-2)*Math.sqrt(randomSite()))
      if(!onLand(pos.x,pos.y)||dist(center,pos)<5||wet(pos.x,pos.y)||reserve.some(o=>dist(pos,o)<3.3))continue
      place(pos)
    }
  }
  scatterSites(gate?32:146,({x,y})=>{
    if(trailDistance(x,y)>1)put('tree'+Math.floor(randomSite()*4),x,y,3.1+randomSite()*1.7,{res:h.land==='forest'?'wood':'bark',hits:3})
  })
  scatterSites(gate?10:72,({x,y})=>put('rock',x,y,2.5,{res:'stone',hits:3}))
  for(const [,id,n] of map.plants)scatterSites(gate?6:n*2,({x,y})=>put('plant',x,y,1.8,{item:id}))
  if(!gate)for(let i=0;i<160;i++){
    const p=at(center,i*tau/160,limit+2.4)
    put('tree'+i%4,p.x,p.y,4.5+randomSite()*2)
  }
  if(!gate&&!h.rescueTrail){
    for(const o of world)if(dist(o,center)<6.5)Object.assign(o,at(center,angle(center,o),8))
  }
  h.gone=zone.gone
  world=world.filter(o=>!zone.gone.includes(o.id))
  for(const node of world)if(zone.damage[node.id])node.hits=zone.damage[node.id]
  initSurvey()
}
function patrolIdle(e,dt){
  const home=e.camp
  if(!home)return false
  const distance=dist(h,home)
  if(distance<11||distance<16&&(e.pursuing||e.flash>0)){
    e.pursuing=true
    return false
  }
  e.pursuing=false
  e.wind=e.rush=0
  const dest=at(home,e.phase+h.t*.37,e.orbit)
  Object.assign(e,at(e,angle(e,dest),min(dist(e,dest),dt*3)))
  return true
}
function closePortal(rewards){
  const log=regionLog(h.land), id=h.inside
  if(log.closed.includes(id))return
  log.closed.push(id)
  if(!s.town.trophies.includes(id))s.town.trophies.push(id)
  if(h.land==='pass')add(rewards,'rimeglass',4+2*(id%3))
  h.clears++
  if(h.land!=='pass'&&id%3===2&&!s.bosses.includes(map.boss))s.bosses.push(map.boss)
  h.secured??={}
  for(const [item,count] of entries(rewards)){
    add(s.items,item,count)
    add(h.secured,item,count)
    if(CROPS[item]||item==='glowcap')s.stats.plants+=count
  }
  h.awake=false
  save()
  tone(660,1)
  say(currentGate().boss+' defeated · '+litStones(h.land).length+'/3 stones awake')
}
let survey, surveyLast
function initSurvey(){
  const r=radius(), step=r/20
  const log=regionLog(h.land)
  const fog=currentGate()?zoneState().fog:log.fog
  const cells=[]
  for(let y=-20;y<=20;y++)for(let x=-20;x<=20;x++){
    if(!onLand(x*step,y*step))continue
    cells.push({x:x*step,y:y*step,id:(y+20)*41+x+20})
  }
  survey={cells,fog,r,step,count:cells.filter(cell=>fog[cell.id]).length}
  surveyLast=null
  explore()
}
function coverage(){
  return Math.floor(100*survey.count/survey.cells.length)
}
function explore(){
  if(surveyLast&&dist(h,surveyLast)<.8)return
  surveyLast={x:h.x,y:h.y}
  const log=regionLog(h.land)
  for(const cell of survey.cells){
    if(!survey.fog[cell.id]&&dist(h,cell)<(currentGate()?8:14)){
      survey.fog[cell.id]=1
      survey.count++
    }
  }
  if(h.waypoint&&dist(h,h.waypoint)<3)h.waypoint=null
  if(searching() && !h.waypoint){
    const site=weaponCamps[s.cacheIndex]
    if(site && dist(h,site)>6)h.waypoint={x:site.x,y:site.y,size:1}
  }
  if(currentGate())return
  for(const i of gatesFor(h.land)){
    if(!log.found.includes(i)&&dist(h,portals[i])<14){
      log.found.push(i)
      say('Discovered '+portals[i].name+' · Rank '+portals[i].rank)
      save()
    }
  }
  const milestone=Math.floor(coverage()/25)
  if(milestone>log.paid){
    log.paid=milestone
    const amount=[0,20,40,65,125][milestone]
    add(s.items,'gold',amount)
    save()
    say(map.name+' · '+milestone*25+'% explored · +'+amount+' gold')
  }
}
function revealed(point){
  return survey.fog[(round(point.y/survey.step)+20)*41+round(point.x/survey.step)+20]
}
function drawSurvey(el,large=false){
  const ctx=el.getContext('2d'), size=el.width, mid=size/2
  const scale=size*.46/(large?survey.r:currentGate()?18:23)
  const px=x=>mid+(x-(large?0:h.x))*scale
  const py=y=>mid+(y-(large?0:h.y))*scale
  const log=regionLog(h.land)
  ctx.fillStyle='#102534'
  ctx.fillRect(0,0,size,size)
  ctx.save()
  ctx.beginPath()
  ctx.arc(mid,mid,size*.469,0,tau)
  ctx.clip()
  const mist=ctx.createRadialGradient(mid,mid,0,mid,mid,mid)
  mist.addColorStop(0,'#395368')
  mist.addColorStop(1,'#162d42')
  ctx.fillStyle=mist
  ctx.fillRect(0,0,size,size)
  ctx.save()
  ctx.strokeStyle='#d7bd8540'
  ctx.lineWidth=1
  for(let i=0;i<12;i++){
    ctx.translate(mid,mid)
    ctx.rotate(tau/12)
    ctx.translate(-mid,-mid)
    ctx.beginPath()
    ctx.moveTo(mid,mid*.08)
    ctx.lineTo(mid,mid*.17)
    ctx.stroke()
  }
  ctx.restore()
  if(large){
    ctx.fillStyle='#ebc989'
    ctx.textAlign='center'
    ctx.font='bold 21px Georgia'
    ctx.fillText('N',mid,51)
    ctx.globalAlpha=.12
    for(let i=1;i<4;i++){
      ctx.beginPath()
      ctx.arc(mid,mid,i*mid*.23,0,tau)
      ctx.strokeStyle='#ffe2af'
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  const d=scale*survey.step
  for(const cell of survey.cells){
    if(!survey.fog[cell.id])continue
    ctx.fillStyle=wet(cell.x,cell.y)?'#428ca3':trailDistance(cell.x,cell.y)<1?'#e5c28b':map.danger===1?'#648956':h.land==='pass'?'#a3bdce':'#417671'
    const x=px(cell.x),y=py(cell.y)
    if(x<-d||y<-d||x>size+d||y>size+d)continue
    ctx.beginPath()
    ctx.arc(x,y,d*.78,0,tau)
    ctx.fill()
  }
  function pin(point,color,r,text=''){
    ctx.beginPath()
    ctx.arc(px(point.x),py(point.y),r,0,tau)
    ctx.fillStyle=color
    ctx.fill()
    ctx.strokeStyle='#102033'
    ctx.lineWidth=2
    ctx.stroke()
    if(text){
      ctx.font='bold '+round(r*1.45)+'px sans-serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillStyle='#12162a'
      ctx.fillText(text,px(point.x),py(point.y)+1)
    }
  }
  if(large&&!currentGate()){
    for(const i of gatesFor(h.land)){
      if(!log.found.includes(i))pin(portals[i],'#afc2c9',17,'?')
    }
  }
  for(const obj of world){
    if(obj.cacheIndex!=null){
      if(obj.cacheIndex===s.cacheIndex)pin(obj,'#ffdc66',large?14:8,String(s.cacheIndex+1))
    }else if(obj.k==='rift'){
      const i=obj.gateIndex
      if(log.found.includes(i))pin(obj,log.closed.includes(i)?'#aeb6ae':portals[i].color,large?18:12,log.closed.includes(i)?'✓':portals[i].rank)
    }else if(revealed(obj)){
      if(obj.k==='rescue'){
        pin(obj,'#85efff',large?11:6)
        const goal=objective(obj)
        if(goal.icon||goal.moving)pin(goal,'#ffda59',large?8:4)
      }
      if(obj.k==='chest')pin(obj,'#ffd76a',large?10:5)
      if(obj.rare)pin(obj,'#e1a8ff',large?8:4)
      if((obj.res||obj.item)&&!obj.rare)pin(obj,obj.res==='stone'?'#d5dbdd':'#b9dc86',large?4:3)
    }
    if(obj.k==='altar'&&!isSealed())pin(obj,'#ff916c',large?15:9,'!')
  }
  for(const e of enemies)if(e.hp>0&&dist(h,e)<13)pin(e,'#ff6254',large?7:5)
  if(!currentGate()&&s.b.inn&&!searching())pin(center,'#ffcd62',large?13:6,'✦')
  if(h.waypoint)pin(h.waypoint,'#ffd764',large?14:8,'+')
  pin(h,'#fffaf0',large?11:8)
  ctx.restore()
  ctx.strokeStyle='#e4b96e'
  ctx.lineWidth=3
  ctx.beginPath()
  ctx.arc(mid,mid,size*.47,0,tau)
  ctx.stroke()
}
function regionChart(){
  if(h.ritual)return pause()
  const log=regionLog(h.land)
  sheet((currentGate()?.name||map.name)+' · '+coverage()+'%',()=>
    row(localThreat(h).name+' · '+rateThreat(localThreat(h).level))+'<canvas id="survey" width="640" height="640" aria-label="Exploration map"></canvas>'+
    sub('Tap to mark a route · White hero · Red foes · Gold chests · Blue villagers · Green plants and trees · Grey stone')+
    (!currentGate()&&s.b.inn&&!searching()?btn('Heart of the realm · '+litStones(h.land).length+'/3',()=>markRoute(center),'gold'):'')+
    (currentGate()?row('Purple resources · Orange altar')+btn('Mark altar',()=>markRoute({x:0,y:-22})):
    gatesFor(h.land).map(i=>{
      const gate=portals[i]
      const known=log.found.includes(i)
      const direction=['North','Southwest','Southeast'][i%3]
      return btn('Rank '+gate.rank+' · '+(known?gate.name:direction+' trail')+
        sub(log.closed.includes(i)?'Sealed':known?'View portal':'Follow the trail'),()=>known?showPortal(i,regionChart):markRoute(gate))
    }).join(''))+(h.waypoint?btn('Clear route',()=>{h.waypoint=null;clear()}):''))
  const el=$('survey')
  drawSurvey(el,true)
  el.onclick=e=>{
    const rect=el.getBoundingClientRect()
    const point={x:((e.clientX-rect.left)/rect.width-.5)*radius()/.46,y:((e.clientY-rect.top)/rect.height-.5)*radius()/.46}
    if(onLand(point.x,point.y))markRoute(point)
  }
}
function updateCompass(){
  drawSurvey($('compass'))
  const area=localThreat(h)
  $('explored').textContent=coverage()+'% · Lv '+area.level
  if(h.areaName!==area.name){
    if(h.areaName&&!h.rescueTrail&&!h.ritual&&!currentGate())say(area.name+' · Lv '+area.level+(area.level>s.growth.lv+3?' · Danger':''))
    h.areaName=area.name
  }
  const button=$('gateAction'), gate=currentGate(), i=nearbyGate()
  if(h.ritual){button.hidden=true;return}
  if(heartNearby()){
    button.hidden=false
    button.textContent=regionLog(h.land).restored?'Restored tree':litStones(h.land).length===3?'Begin ritual':'Rune circle · '+litStones(h.land).length+'/3'
    return
  }
  button.hidden=!gate&&i==null
  if(gate)button.textContent=isSealed()?'Back to overworld':'Leave portal'
  else if(i!=null)button.textContent=portals[i].rank+' · '+portals[i].name
}
function innNeeds(){
  return keys(B.inn.cost[0]).filter(k=>(s.items[k]||0)+(h.loot[k]||0)<B.inn.cost[0][k])
}
function guideInn(){
  if(!h.rescueTrail||h.horn||ui.firstChild)return
  const missing=innNeeds(), rescued=s.rescued.length||h.free.length
  if((!h.waypoint||h.waypoint.guide)&&(!rescued||missing.length)){
    let nearest
    for(const o of world){
      if(o.done||!(rescued?o.trail&&missing.includes(o.res):o.v==='marta'))continue
      if(!nearest||dist(o,h)<dist(nearest,h))nearest=o
    }
    if(nearest?.v)nearest=objective(nearest)
    h.waypoint=nearest?{x:nearest.x,y:nearest.y,size:1,guide:true}:null
  }
  if(rescued&&!missing.length&&h.waypoint?.guide)h.waypoint=null
  if(missing.length||h.taughtHorn||(!rescued&&h.taughtMaterials))return
  held={}; walk=0; pad=null;
  h.taughtMaterials=true;
  if(rescued)h.taughtHorn=true;
  save()
  sheet('Supplies gathered',()=>row(costText(B.inn.cost[0]))+
    row(rescued?'The Inn can be rebuilt. Tap Horn or press H and stand still for three seconds. Moving cancels the call.':'The wood and stone are ready. Follow the gold diamond to free Marta before blowing the horn.')+
    (rescued?btn('Blow horn · Return home',()=>{clear();horn()},'gold'):'')+
    btn(rescued?'Keep exploring':'Find Marta',clear),null)
  if(rescued)ui.dataset.returnLesson='yes'
}
function fieldTask(){
  if(searching())return trailTask()
  if(h.ritual)return ritualText(h.ritual)
  if(h.journey&&s.b.inn&&!currentGate()&&!regionLog(h.land).restored&&litStones(h.land).length===3)
    return 'Ritual ready · '+ceil(dist(h,center))+' m to centre'
  if(h.rescueTrail)return !(s.rescued.length||h.free.length)?(h.rescues?.marta?.step?'Unlock Marta’s cage':'Find Marta’s key'):innNeeds().length?costText(B.inn.cost[0]):'Horn · Return home'
  const nearby=world.find(o=>o.v&&dist(h,o)<11)
  if(nearby)return V[nearby.v].name+' · '+objective(nearby).name
  if(!s.b.inn&&!currentGate())return 'Horn · Return to town'

  if(currentGate())return isSealed()?'Portal sealed':h.awake?'Rank '+currentGate().rank+' · '+currentGate().name:terrain.kind+' · Find the northern altar'
  const log=regionLog(h.land)
  if(h.waypoint)return 'Waypoint · '+ceil(dist(h,h.waypoint))+' m'
  if(log.restored&&!log.found.length)return 'Restored · Follow the trails'
  if(!log.found.length)return 'North trail · Rank '+portals[gatesFor(h.land)[0]].rank
  return map.name+' · '+log.closed.length+'/3 sealed'
}
function paintRift(obj,x,y,z){
  const i=obj.gateIndex, gate=portals[i]
  const closed=gate&&regionLog(h.land).closed.includes(i)
  const cell=gate?(closed?6:(gate.cell??i)):7
  const size=z*obj.size
  oval(x,y-size*.07,size*.45,size*.1,'#15182277')
  if(gate&&!closed)glow(x,y-size*.43,size*(.67+.06*sin(clock*3)),gate.color+'88')
  c.drawImage(art.rifts,cell%3*300,Math.floor(cell/3)*300,300,300,x-size/2,y-size,size,size)
  if(gate&&!closed){
    for(let j=0;j<10;j++){
      const phase=(clock*.42+j*.21)%1
      oval(x+size*.3*sin(j*13+phase),y-phase*size,1.7,2,gate.color)
    }
  }
  if(gate)label(x,y-size-3,closed?'Sealed':gate.rank+' · '+gate.name,closed?'#ded5bc':gate.color,15)
}

function chart(local) {
  let a = canvas(840, 354),
    ctx = a.getContext("2d"),
    { oval: o, box: b, path: p, grad: g } = tools(ctx),
    r = rand(356);
  b(0, 0, 840, 354, 0, g(0, 354, "#3d7184", "#79aaaa"));
  for (let i = 0; i < 430; i++)
    o(r() * 840, r() * 354, 16 * r(), 1.5, "#ffefcb66");
  if (local) {
    o(420, 177, 328, 172, "#8fbc78", 5, "#ffdc98");
    for (let a of world) {
      let color = {
        rescue: "#59cbff",
        chest: "#ffda4e",
        event: h.t >= map.eventAt ? "#e299ff" : null,
        altar: "#ff8d3d",
      }[a.k];
      if (color)
        o(420 + a.x * 5, 177 + a.y * 2.65, 10, 10, color, 3, "#2d1c3d");
    }
    o(420 + h.x * 5, 177 + h.y * 2.65, 12, 12, "white", 4, "#342546");
  }
  return (
    '<img style="float:none;width:100%;height:auto;margin:0;border-radius:13px" src="' +
    a.toDataURL() +
    '">'
  );
}
function atlas() {
  if(trip?.journey)return regionChart()
  if (trip)
    return sheet(
      map.name,
      () =>
        chart(true) +
        row(
          "Blue · Villagers &nbsp; Orange · Altar &nbsp; Purple · Event<br>Gold · Chests &nbsp; White · You",
        ),
    );
  openInterior('worldTree','yggdrasil',clear,()=>'<div class="nineLeaves">'+
    futureRealms.map(name=>'<div class="sealedLeaf"><span>'+name+sub('Sealed')+'</span></div>').join('')+
    each(MAPS,(k,v)=>{
    const locks=travelLocks(k);
    return btn('<span>'+v.name+sub(locks.length?'Locked':!s.b.inn?'Rescue trail':searching()?'Lost weapons':regionLog(k).restored?'✦ Restored':litStones(k).length===3?'Ritual ready':litStones(k).length+'/3 stones')+'</span>',()=>{
      if(!locks.length)return prepare(k);
      sheet(v.name,()=>realmBanner(k)+row(locks.join('<br>'))+btn('Back to Yggdrasil',atlas),atlas);
    },'leaf '+k+(s.regions?.[k]?.restored?' awakened':litStones(k).length===3?' calling':!locks.length&&k!=='forest'?' budding':''));
  })+'</div><footer><div>Yggdrasil</div>'+btn('‹ Village',clear)+'</footer>');
}
function realmBanner(k){
  return k==='pass'?'<img class="passBanner" alt="Skeld Pass" src="'+art.skeld.src+'">':'<div class="realmBanner '+k+'"></div>';
}
function travelLocks(k){
  if(k==='forest')return [];
  if(!s.b.inn)return ['Rebuild the Inn'];
  if(searching())return ['Find the lost weapons'];
  const prior=k==='pass'?'fen':'forest'
  return s.legacyRoads?.[k]||s.regions?.[prior]?.restored?[]:['Restore '+MAPS[prior].name+' by defeating the '+guardians[prior].name]
}
const fieldKits = {
  scout:{name:'Scout’s boots',detail:'+10% speed',bonus:{speed:.10}},
  guard:{name:'Shield straps',detail:'+3 armour',bonus:{armor:3}},
  gather:{name:'Work gloves',detail:'+35% gathering',bonus:{gather:.35}}
};
function prepare(k, meals = [], kit='scout', route=null) {
  if(travelLocks(k).length)return atlas();
  if(searching())return sheet('The lost weapons',()=>realmBanner(k)+growthRow()+
    row(trailTask()+sub('Every third swing pushes foes back. Keep moving between hits, then search the marked chest. Every find restores 32% health and survives defeat.'))+
    btn('Set out · Wooden stick',()=>start(k,meals,'scout'),'gold')+
    s.pantry.map((meal,i)=>btn((meals.includes(i)?'✓ ':'')+D[meal.k].name+sub(D[meal.k].t),()=>prepare(k,meals.includes(i)?[]:[i]))).join(''),atlas)
  if(!s.b.inn)return sheet('Forest Valley',()=>realmBanner(k)+growthRow()+
    row(s.rescued.length?'Gather supplies for the Inn':'Rescue Marta, the missing cook'+sub('Follow the gold diamond to the brass key, then stand beside Marta’s cage to unlock it.'))+
    row(costText(B.inn.cost[0])+sub('Stand near trees and rocks to gather. Tap Horn to go home at any time.'))+
    btn('Set out · Work gloves',()=>start(k,[],'gather'),'gold'),atlas);
  const log=regionLog(k);
  const again = () => prepare(k,meals,kit,route);
  sheet(
    MAPS[k].name,
    () =>
      realmBanner(k)+growthRow()+
      (k==='pass'?sub('Gather rimeglass for the forge with gobsteel tools or by defeating a boss.'):'')+
      row('Portal ranks · '+gatesFor(k).map(i=>portals[i].rank).join(' / ')+sub('Sound the horn to bring supplies home.'))+
      row(log.restored?'Restored · '+guardians[k].blessing:litStones(k).length===3?'The circle is ready. Tap Begin ritual at the sapling.':'Seal all three portals, then return to the rune circle at the centre.')+
      (log.restored&&log.closed.length===3?btn('Discover a new set of portals',()=>{
        const log=regionLog(k)
        log.closed=[]
        log.round++
        save()
        again()
      }):'')+
      btn("Set out · " + CLASSES[s.hero].name, () => start(k, meals,kit,route), "gold") +
      '<h3>Potion · one dose</h3>'+ (keys(elixirs).filter(id=>potionStock()[id]).map(id=>
        btn(badge(id)+elixirs[id].name+' × '+s.elixirs[id]+sub(elixirs[id].text),()=>{potionSelect(id);again()},s.belt===id?'selectedKit':'')
      ).join('')||sub('Brew a potion at the village alchemist.'))+
      '<h3>Field kit</h3><div class="kitChoices">'+each(fieldKits,(id,v)=>
        btn(v.name+sub(v.detail),()=>prepare(k,meals,id,route),kit===id?'selectedKit':''))+'</div>'+
      '<h3>Trail to follow</h3><div class="trailChoices">'+
      btn('Free roam',()=>prepare(k,meals,kit,null),route===null?'selectedKit':'')+
      gatesFor(k).filter(i=>!log.closed.includes(i)).map(i=>
        btn(['North','Southwest','Southeast'][i%3]+' · '+portals[i].rank,
          ()=>prepare(k,meals,kit,i),route===i?'selectedKit':'')).join('')+'</div><h3>Hero</h3>'+
      each(s.heroes, (id, v) =>
        btn(
          pic(id) +
            (s.hero == id ? "◆ " : "") +
            CLASSES[id].name +
            " · Mastery " +
            v.lv +
            sub(CLASSES[id].blurb),
          () => {
            s.hero = id;
            again();
          },
        ),
      ) +
      "<h3>Pantry</h3>" +
      (s.pantry
        .map((x, i) =>
          btn(
            (meals.includes(i) ? "✓ " : "") +
              Q[x.q].name +
              " " +
              D[x.k].name +
              sub(D[x.k].t),
            () => {
              if (meals.includes(i)) meals.splice(meals.indexOf(i), 1);
              else meals.push(i);
              again();
            },
          ),
        )
        .join("") || sub("Cook at the inn to bring a meal.")),
    atlas,
  );
}
function apply(o, p, m = 1) {
  for (let [k, n] of entries(p || {})) add(o, k, n * m);
}
function start(land, meals, kit="scout", route=null) {
  if(travelLocks(land).length)return atlas();
  let v = CLASSES[s.hero];
  map = MAPS[land];
  h = trip = {
    land,
    journey:true, rescueTrail:!s.b.inn, inside:null, zones:{}, clears:0,
    x: 0,
    y: 0,
    t: 0,
    seed: Date.now() >>> 0,
    loot: {},
    kills: 0,
    lv: 1,
    xp: 0,
    runes: 0,
    pass: {},
    weapons: {},
    cd: {},

    inv: 1,
    gather: 0,
    roll: learn("insight") ? 2 : 0,
    free: [],
    gone: [],
    captives: searching()?[]:map.villagers.filter(k=>!has(k)&&(s.b.inn||k==='marta')).slice(0,2),
    stats: heroStats(s.gear),
  };
  s.growth.best=max(s.growth.best,s.growth.lv+Math.floor(vals(s.gear).reduce((n,it)=>n+(GEAR[it?.k]?.lv||0),0)/3))
  h.belt=potionStock()[s.belt]?s.belt:null;
  h.companion=s.b.inn&&!searching()?s.town.pet:null;
  if(searching()){
    const site=weaponCamps[s.cacheIndex]
    if(site)h.waypoint={x:site.x,y:site.y,size:1}
  }
  h.training=s.town.friends[h.companion];
  if(h.companion==='bear')h.stats.armor+=3;
  if(h.companion==='fox')h.stats.magnet+=.2;
  h.kit=kit;
  apply(h.stats,fieldKits[kit].bonus);
  if(gatesFor(land).includes(route)&&!regionLog(land).closed.includes(route)){
    const {x,y}=portals[route];
    h.waypoint={x,y,size:1};
  }
  for (let k of v.start) h.weapons[k] = 1;
  s.pantry = s.pantry.filter((x, i) => {
    if (!meals.includes(i)) return true;
    apply(h.stats, D[x.k].p, Q[x.q].m);
    s.stats.ate++;
  });
  h.hp = h.stats.hp;
  if (land == "fen") s.stats.fen++;
  save();
  resume();
  if(h.rescueTrail){guideInn();return say(s.rescued.length?'Gather supplies by the gold diamond':'Follow the gold diamond to Marta’s key')}
  if(litStones(land).length===3&&!regionLog(land).restored)return say('At the sapling · Tap Begin ritual when ready')
  if(searching())return say('Defeat the guards by the golden chest')
  say(fieldKits[kit].name+" packed · "+(h.waypoint?"Follow the gold waypoint":"Tap the compass for routes"));
}
function finish(dead) {
  let notes = [],
    g = level(),
    xp =
      round(h.lv * 6 + h.kills * 0.12 + (h.journey?0:h.t/8) + (h.journey?h.clears*60:h.won?60:0)) *
      map.danger;
  if(h.ritual)notes.push(regionLog(h.land).checkpoint?'Guardian checkpoint saved · Retry at the central sapling.':'Your seals remain lit. Start the waves again at the central sapling.')
  for(const [k,n] of entries(h.secured||{}))notes.push(ITEMS[k].name+" × "+n+" secured")
  for (let k in h.loot) {
    let n = (h.loot[k] = ceil(h.loot[k] * (dead ? 0.6 : 1)));
    add(s.items, k, n);
    if (CROPS[k] || ["mushroom", "glowcap"].includes(k)) s.stats.plants += n;
  }
  for (let k of h.free) {
    s.rescued.push(k);
    notes.push(V[k].name + " came home. " + V[k].t);
  }
  if (h.won && !s.bosses.includes(map.boss)) s.bosses.push(map.boss);
  for (let [k, id] of [
    ["ulf", "wood"],
    ["sten", "stone"],
  ])
    if (has(k)) {
      add(s.items, id, 8);
      notes.push(V[k].name + " brought 8 " + id);
    }
  guests();
  if (has("marta"))
    for (let v of [...s.guests]) {
      let n = serve(v);
      if (n) notes.push("Marta earned " + n + " gold");
    }
  reportTrip(notes);
  s.stats.trips++;
  if (!dead) s.stats.home++;
  g.xp += xp;
  while (g.lv < 20 && g.xp >= classNeed(g.lv)) g.xp -= classNeed(g.lv++);
  trip = null;
  if(!s.b.inn&&s.rescued.length)notes.push(can(B.inn.cost[0])?'Rebuild the Inn to learn where the weapons are hidden.':'Visit Forest Valley again for the remaining supplies.');
  const beforeLevel=s.town.level;
  check();
  if(s.town.level>beforeLevel)notes.push('Town advanced · '+settlements[s.town.level-1]);
  hud.innerHTML = "";
  sheet(
    dead ? "Fallen · 60% kept" : "Welcome home",
    () =>
      row(timer(h.t) + " · " + h.kills + " slain · +" + xp + " class XP") +
      row('Permanent gains · +'+fmt(h.earnedHP)+' HP · +'+fmt(h.earnedATK)+' ATK'+sub('Hero level '+s.growth.lv+' · Kept even when fallen'))+
      each(h.loot, (k, n) => ITEMS[k].name + " × " + n + " &nbsp; ") +
      notes.map(row).join("") +
      btn("Return to village", resume, "gold"),
    null,
  );
}
function generate() {
  terrain=trip?.journey?makeTerrain():null;
  tiles = {};
  enemies = [];
  pets = [];
  effects = [];
  combatFx.length=0;
  interaction=null;
  shots = [];
  drops = [];
  world = [];
  near = null;
  let r = rand(h.seed || 42),
    put = (k, x, y, size, extra = {}) =>
      world.push({ k, x, y, size, id: world.length, ...extra }),
    tree = (x, y) =>
      put(
        "tree" + (map?.danger == 2 ? 2 : r() < 0.5 ? 0 : pickSeed()),
        x,
        y,
        4 + r() * 3,
        { res: map?.danger == 2 ? "bark" : "wood", hits: 3 },
      ),
    pickSeed = () => (r() < 0.09 ? 2 : r() < 0.5 ? 1 : 3);
  if (!trip) {
    put("gate", 0, -19.23, 7.6);
    put("fire", 0, -3.9, 2.5);
    for(let i=0;i<36;i++){
      let t=i*tau/36, d=3.25+.12*sin(i*4)
      put(i%5==0?'flowers':'rock',9.8+d*cos(t),-1.3+d*sin(t),.5+.6*(1+sin(i*7))*.5)
    }
    put("elder", -3.7, 2, 2.9);
    for (let [k, v] of entries(B)) {
      let [x, z] = v.pos;
      put(k, (x - z) * Math.SQRT1_2, (x + z) * Math.SQRT1_2, 7);
    }
    for (let i = 0; i < 68; i++) {
      let t = (i * tau) / 68;
      if (i != 51 && i != 50 && i != 52)
        put("wall", 20 * cos(t), 20 * sin(t), 4.4);
    }
    for (let i = 0; i < 330; i++) {
      let a = r() * tau,
        d = 23 + r() * 19;
      tree(cos(a) * d, sin(a) * d);
    }
    for (let i = 0; i < 39; i++) {
      let a = r() * tau,
        d = 12 + r() * 6,
        x = cos(a) * d,
        y = sin(a) * d;
      if (
        abs(cos(a)) > 0.18 &&
        !world.some((o) => B[o.k] && dist(o, { x, y }) < 6.3) &&
        !wet(x, y)
      )
        tree(x, y);
    }
    for (let k of s.rescued)
      put("elder", 0, 0, 2.4, { vill: k, phase: r() * tau });
    return;
  }
  if(h.journey)return buildRegion(put)
  function scatter(k, n, size, extra) {
    while (n--) {
      let t = r() * tau,
        d = 3 + 57 * Math.sqrt(r());
      put(k, d * cos(t), d * sin(t), size, extra);
    }
  }
  put("rune", 0, -1, 3);

  put("chest", 9, 4, 2.6);
  scatter("chest", 5, 2.6);
  for (let v of h.captives) scatter("rescue", 1, 3.5, { v });
  put("altar", 0, -40, 4);
  for (let i = 0; i < 8; i++)
    put(i < 5 ? "rune" : "rock", (i - 3.5) * 1.7, -44 + abs(i - 3.5) * 0.6, 3, {
      run: i,
    });
  for (let i = 4; i < 40; i += 5)
    for (let j of [-2, 2]) put("torch", j, -i, 1.6);
  put("event", -23, 10, 4);
  put("rock", -3, 3, 3, { res: "stone", hits: 3 });
  tree(3, -3);
  for (let i = 0; i < 214; i++) {
    let t = r() * tau,
      d = 4 + 57 * Math.sqrt(r()),
      x = cos(t) * d,
      y = sin(t) * d;
    if (
      wet(x, y) ||
      (abs(x) < 3 && y < 0 && y > -46) ||
      world.some((o) => (o.v || o.k == "chest") && hypot(o.x - x, o.y - y) < 2)
    ) {
      i--;
      continue;
    }
    tree(x, y);
  }
  for (let i = 0; i < 200; i++)
    tree(65 * cos((i * tau) / 200), 65 * sin((i * tau) / 200));
  scatter("rock", map.danger == 1 ? 48 : 34, 2.8, { res: "stone", hits: 3 });
  if (map.danger == 2) scatter("iron", 18, 3, { res: "bogiron", hits: 4 });
  scatter("wall", 13, 3);
  for (let [, id, n] of map.plants) scatter("plant", n, 1.6, { item: id });
  world = world.filter((o) => !h.gone.includes(o.id));
  if(h.t===0) {
    for(let i=0;i<6;i++)spawn(map.waves[0][2],i*tau/6,5.7+i*.64)
  }
  if (h.awake && !h.won) spawn(map.boss, 0, 8).hp = h.bossHP || M[map.boss].hp;
}
function burst(a, r, col) {
  effects.push({ x: a.x, y: a.y, r, col, t: 0.34, max: 0.34 });
}
function float(a, text, col = "#fff8ce") {
  effects.push({ x: a.x, y: a.y, text, col, t: 0.68, max: 0.68 });
}
function drop(a, k, n = 1) {
  let b = at(a, random() * tau, random());
  fitLand(b);
  drops.push({ ...b, k, n, t: 0 });
  if (drops.length > 220) {
    let x = drops[0],
      y = drops.find((z) => z != x && z.k == x.k);
    if (y) {
      y.n += x.n;
      drops.shift();
    }
  }
}
function heal(n) {
  h.hp = min(h.stats.hp, h.hp + n);
}
function stash(o, big = false) {
  drop(o, "gold", big ? 42 : 12);
  drop(o, "xp", big ? 40 : 9);
  if (big || random() < 0.35) drop(o, "heart");
  for (let i = 0; i < (big ? 6 : 2); i++)
    drop(
      o,
      pick((h.journey&&!currentGate()?map.mats.filter(k=>!["tusk","crown","heartwood","bogiron","rimeglass"].includes(k)):map.mats.slice(0,-1)).filter((k) => k != "bogiron" || h.stats.tier)),
      3,
    );
  tone(800);
}
function trade(o) {
  sheet(
    "Wandering trader · " + (h.loot.gold || 0) + " gold",
    () =>
      [
        ["Healing draught", 10, () => heal(h.stats.hp * 0.7)],
        [
          "Temper weapon",
          18,
          () => {
            let k = keys(h.weapons)
              .filter((k) => h.weapons[k] < 5)
              .sort((a, b) => h.weapons[b] - h.weapons[a])[0];
            if (k) h.weapons[k]++;
            else h.stats.might += 0.15;
          },
        ],
        ["Rune stone", 14, () => (h.runes = min(5, h.runes + 1))],
      ]
        .map(([name, n, fn]) =>
          btn(
            name + " · " + n * map.danger,
            () => {
              h.loot.gold -= n * map.danger;
              fn();
              o.done = true;
              clear();
            },
            "",
            (h.loot.gold || 0) < n * map.danger,
          ),
        )
        .join(""),
    () => {
      o.wait = true;
      clear();
    },
  );
}
const eventName = () =>
  ["Goblin camp", "Cursed chest", "Wandering trader"][s.stats.trips % 3];
function collect(dt) {
  let node;
  interaction = null;
  for (let o of world) {
    if (o.done) continue;
    if(o.cacheIndex!=null){searchCache(o,dt);continue}
    if(o.v){rescueStep(o,dt);continue}
    if(o.k!=="event"&&!o.time&&(abs(o.x-h.x)>6||abs(o.y-h.y)>6))continue;
    let d = dist(h, o);

    if (o.k == "event" && h.t >= map.eventAt) {
      if (d > 4) o.wait = false;
      if (d < 4 && !o.wait) {
        if (s.stats.trips % 3 == 2) {
          trade(o);
          return;
        }
        if (
          o.fight &&
          s.stats.trips % 3 == 1 &&
          Math.floor(h.t * 2) != Math.floor((h.t - dt) * 2)
        )
          spawn(map.danger == 1 ? "twigling" : "bogling", random() * tau, 6);
        if (
          !o.fight &&
          (!(s.stats.trips % 3) || (o.time = (o.time || 0) + dt) >= 1.2)
        ) {
          o.fight = true;
          o.left = 24;
          ring(map.danger == 1 ? "goblin" : "skeleton", 9, true);
        }
        if (o.fight) {
          o.left -= dt;
          interaction = {name:eventName(), fill:1-o.left/24};
          if (s.stats.trips % 3 ? o.left <= 0 : !enemies.some((e) => e.guard)) {
            stash(o, true);
            o.done = true;
          }
        }
      } else if (s.stats.trips % 3 == 1 && d >= 4) o.left = 24;
    }
    if (d > 6) {
      o.time = 0;
      continue;
    }
    if (o.res && d < 2.85) {
      if (o.k == "iron" && !h.stats.tier)
        interaction ??= {name:"Gobsteel tools needed",fill:0};
      else if (!node || d < dist(h, node)) node = o;
    }
    if (o.item && d < 1.7) {
      drop(o, o.item, random() < 0.25 ? 2 : 1);
      o.done = true;
    }
    let time = o.k == "chest"
        ? 0.8
        : o.k == "altar" && !h.awake && !isSealed()
          ? 3.5
          : 0;
    if (time) {
      o.time = d < 2.2 ? (o.time || 0) + dt : 0;
      if(o.time){
        const name=o.k==='chest' ? 'Opening chest' : 'Awakening boss'
        interaction={name, fill:o.time/time}
      }
      if (o.time >= time) {
        if(o.k==="altar"&&h.journey)o.time=0;
        else o.done = true;
        if (o.k == "chest") {
          stash(o);
          if (h.captives.length - h.free.length < 2)
            h.runes = min(5, h.runes + 1);
        } else wake();
      }
    }
  }
  if(node){
    const interval=.245/(1+h.stats.gather)
    const total=node.k==='iron'&&!h.journey?4:3
    const mining=node.k==='rock'||node.k==='iron'
    const name=(mining?'Mining ':'Chopping ')+ITEMS[node.res].name.toLowerCase()
    const untilLastHit=max(0,h.gather-dt)+(node.hits-1)*interval
    node.harvestDuration ??= (total-1)*interval+(node.hits===total?h.gather:0)
    interaction ??= {name,fill:1-untilLastHit/node.harvestDuration}
  }
  if (node && (h.gather -= dt) <= 0) {
    h.gather = 0.245 / (1 + h.stats.gather);
    node.hits--;
      if(h.journey)zoneState().damage[node.id]=node.hits;
    burst(node, 1, "#ffe291");
    cue(node.k==="rock"||node.k==="iron"?"metal":"wood");
    drop(node, node.res, !currentGate()&&s.regions?.[h.land]?.restored&&!node.hits?3:2);
    node.done = !node.hits;
  }
  for (let i = world.length - 1; i >= 0; i--)
    if (world[i].done) h.gone.push(world.splice(i, 1)[0].id);
  for (let i = drops.length - 1; i >= 0; i--) {
    let o = drops[i];
    o.t += dt;
    if (dist(h, o) < 3.9 * (1 + h.stats.magnet) || o.pull) {
      o.pull = true;
      Object.assign(o, at(o, angle(o, h), min(dist(o, h), dt * 33)));
      if (dist(o, h) < 0.5) {
        drops.splice(i, 1);
        if (o.k == "xp") h.xp += o.n * (1 + h.stats.xp);
        else if (o.k == "heart") heal(25);
        else {
          add(h.loot, o.k, o.n);
          float(h, "+" + o.n + " " + ITEMS[o.k].name, "#ffe085");
        }
      }
    }
  }
}
const badges = {};
function badge(k){
 if(k==='stick')return portrait('wanderer').replace('<img','<img class=badge')
 const key=W[k]?.ally||({might:'sword',haste:'boots',keen:'bow',wisdom:'bolt',regrowth:'herb',guard:'shield',vigor:'heart',aura:'fireball',thorn:'briar',reach:'axe',magnet:'charm',moon:'wisp',focus:'bolt',fourth:'charm',wind:'heart',insight:'bow',bones:'boneguard',mead:'heart',tart:'berry',skewer:'mushroom',broth:'glowcap',stew:'roast',feast:'roast',toadfry:'toad'})[k]||({edge:'sword',armor:'armor',tool:'axe',charm:'charm',helm:'armor',ring:'charm'})[GEAR[k]?.slot]||k
 if(!badges[key]){let a=canvas(96,96);a.getContext('2d').drawImage(sprite(key),0,0,96,96);badges[key]=a.toDataURL()}
 return '<img class=badge alt="" src="'+badges[key]+'">'
}
function upgrade() {
  let pool = [];
  for (let [k, v] of entries(W)) {
    let n = h.weapons[k] || 0;
    if (
      (v.cls && v.cls != s.hero) ||
      (k==='wolf' && !n && !s.town.friends.petwolf) ||
      (v.research && !learn(v.research)) ||
      (!n && (s.hero==='wanderer'||keys(h.weapons).length >= 3))
    )
      continue;
    if (n < 5)
      pool.push([
        badge(k) + v.name,
        n ? "Level " + (n + 1) + " · " + v.lv[n - 1].t : "New · " + v.d,
        () => (h.weapons[k] = n + 1),
        n ? 2 : 1,
        v.evo ? "Pairs with " + P[v.evo.need].name : "",
      ]);
    else if (n == 5 && v.evo && h.pass[v.evo.need])
      pool.push([
        badge(k) + v.evo.name,
        "Final form of " + v.name + " · " + v.evo.t,
        () => h.weapons[k]++,
        100,
      ]);
  }
  for (let [k, v] of entries(P)) {
    let n = h.pass[k] || 0;
    if (n < 5 && (n || keys(h.pass).length < 4))
      pool.push([
        badge(k) + v.name,
        "Level " + (n + 1) + " · " + v.t,
        () => {
          add(h.pass, k);
          apply(h.stats, v.p);
          heal(v.p.hp || 0);
        },
        1,
        vals(W)
          .filter((w) => w.evo?.need == k && (!w.cls || w.cls == s.hero))
          .map((x) => x.name)
          .join(" · "),
      ]);
  }
  if (!pool.length)
    pool.push(
      ["Trail rations", "Heal 40%", () => heal(h.stats.hp * 0.4), 1],
      ["Coin pouch", "25 gold", () => add(h.loot, "gold", 25), 1],
    );
  pool.forEach((a) => (a.rank = random() ** (1 / a[3])));
  pool.sort((a, b) => b.rank - a.rank);
  sheet(
    "Expedition " + h.lv + " · Temporary gift",
    () =>
      pool
        .slice(0, learn("fourth") ? 4 : 3)
        .map(([name, t, fn, wt, pair], i) => {
          let f = () => {
            fn();
            h.inv = 0.7;
            for (let e of enemies)
              if (dist(e, h) < 4) Object.assign(e, at(e, angle(h, e), 3));
            clear();
            save();
          };
          cards.push(f);
          return btn(
            i + 1 + " · " + name + sub(t) + (pair ? sub(pair) : ""),
            f,
            wt == 100 ? "gold" : "",
          );
        })
        .join("") +
      (h.roll
        ? btn("Reroll · " + h.roll, () => {
            h.roll--;
            upgrade();
          })
        : ""),
    null,
  );
}
const fmt=n=>Number((n||0).toFixed(3))
function growthRow(){
 const g=s.growth
 return row('Hero level '+g.lv+' · '+fmt(g.xp)+' / '+growthNeed(g.lv)+' XP'+sub('Permanent · +'+fmt(g.hp)+' health · +'+fmt(g.atk)+' damage')+sub(CLASSES[s.hero].name+' mastery '+level().lv+' · Each kill grants health or damage.'))
}
function rateThreat(level){
 const gap=level-s.growth.lv
 return 'Recommended Lv '+level+' · You '+s.growth.lv+sub(gap>5?'Very dangerous':gap>1?'Challenging':gap<-3?'Easy':'Matched')
}
function localThreat(p){
 if(h.ritual)return {level:guardianLevels[map.danger-1],name:'Ritual'}
 if(currentGate())return {level:gateLevels[h.inside],name:currentGate().name}
 return districtThreat(p,map.danger)
}
function setThreat(e,site){
 const m=M[e.k],area=localThreat(site)
 e.level=area.level
 if(m.boss||h.ritual)return
 const mult=currentGate()?[1.55,1.45,1.65,1.4,1.6,1.8,3.3,2.7,4.2][h.inside]:
   [1,1.3,1.7,2.25,2.9][area.tier]*[1,1.05,1.85][map.danger-1]
 e.hp=e.maxHp=Math.round(m.hp*(m.elite?Math.min(1.32,mult):mult))
 if(m.elite){
   e.mod=(h.seed+(e.patrolId||0))%2?'Armoured':'Fierce'
   if(e.mod==='Armoured')e.hp=e.maxHp=round(e.hp*1.2)
 }
}
function earnGrowth(e,m){
 const g=s.growth,lv=g.lv,oldHP=g.hp,oldAtk=g.atk
 const key=e.guardian?h.land:m.boss?'gate'+h.inside:null
 const weight=e.guardian?20:m.boss?8:m.elite?4:m.hp<=20?.4:m.hp>=60||e.k==='boar'?1.5:.8
 const before=heroStats(s.gear)
 const {hp,atk}=grow(g,e.level||localThreat(e).level,weight,key,random,h.ritual && !key ? .12 : 1)
 h.earnedHP=(h.earnedHP||0)+hp;h.earnedATK=(h.earnedATK||0)+atk
 const after=heroStats(s.gear)
 for(const k of ['hp','might','haste','dodgeChance'])h.stats[k]+=after[k]-before[k]
 h.hp=min(h.stats.hp,h.hp+after.hp-before.hp)
 h.sparks??=[]
 for(const [value,col] of [[hp,'#ff6675'],[atk,'#ffcf54']]){
   if(value)h.sparks.push({x:e.x,y:e.y,t:h.t,col})
 }
 if(h.kills<4 && !h.ritual && !key)float(h,hp?'+'+fmt(hp)+' HP':'+'+fmt(atk)+' ATK',hp?'#ffa1ab':'#ffd350')
 else if(g.lv!==lv)float(h,'Hero Lv '+g.lv,'#ffeab1')
 else if(Math.floor(g.hp)>Math.floor(oldHP))float(h,'+'+(Math.floor(g.hp)-Math.floor(oldHP))+' HP','#ffa1ab')
 else if(Math.floor(g.atk)>Math.floor(oldAtk))float(h,'+1 ATK','#ffd350')
}
function paintGrowth(X,Y,z){
 if(!h.sparks?.length)return
 h.sparks=h.sparks.filter(f=>h.t-f.t<.55)
 for(const f of h.sparks){
   const u=(h.t-f.t)/.55
   const x=X(f)*(1-u)+X(h)*u,y=Y(f)*(1-u)+Y(h)*u-z*(1+1.8*sin(Math.PI*u))
   glow(x,y,12,f.col);oval(x,y,3,3,f.col,1,'#ffffdc')
 }
}

function spawn(k, t = random() * tau, d = 18) {
  let v = M[k],
    m = h.t / 60;
  let e = {
    ...at(h, t, d),
    k,
    hp:
      v.hp *
      (v.boss
        ? 1
        : 1 + map.hpGrow * m + 0.022 * m * m * (h.t > map.bossAt ? 2 : 1)),
    cd: 1,
    turn: 0,
    phase: random() * tau,
    freeze: 0,
    slow: 0,
    flash: 0,
  };
  if(h.journey){
    e.hp=v.boss?(currentGate()?.hp||guardians[h.land].hp):v.hp
  }
  e.maxHp=e.hp;
  if(h.journey)setThreat(e,e)
  fitLand(e);
  enemies.push(e);
  return e;
}
function ring(k, n, guard = false) {
  for (let i = 0; i < n; i++)
    spawn(k, (i * tau) / n, guard ? 6 : 10).guard = guard;
  tone(103, 0.7);
}
function wake() {
  if (h.awake || isSealed()) return;
  h.awake = true;
  h.bossHP=spawn(map.boss, 0, 7).hp;
  say((currentGate()?.boss||M[map.boss].name) + " wakes from its sleep");
  tone(72, 1.6);
}
function hurt(e, dmg) {
  if(h.god||h.inv>0||h.wardUntil>h.t)return;
  if(h.rescueTrail)dmg*=.85
  if(e.camp?.cacheIndex!=null)dmg*=.8
  if(e.mod==='Fierce')dmg*=1.25
  if(e.level)dmg*=1+.018*e.level
  h.inv=.52;
  if(random()<dodgeChance(h.stats,h.pass.boots)){
    float(h,'Dodged','#aeefff');
    return;
  }
  if (random() < CLASSES[s.hero].block) {
    if(s.hero==='warrior'){
      h.counterUntil=h.t+2
      h.cd.sword=0
    }
    float(h, "Block");
    tone(510);
    Object.assign(e, at(e, angle(h, e), 2));
    return;
  }
  h.hp -= (s.regions?.pass?.restored ? .95 : 1)*(h.ritual?.stage==='waves' ? .76 : 1)*max(1, (dmg * 18) / (18 + h.stats.armor));
  shake = 0.15;
  tone(90, 0.2);
  if (opt.Vibration) navigator.vibrate?.(28);
}
function hit(e, v, a = h) {
  if (e.hp <= 0||!clearPath(a,e)) return;
  let crit = random() < h.stats.crit,
    n = (v.dmg+(v.source===CLASSES[s.hero].start[0]?s.growth.atk:0)) * (h.rageUntil>h.t?1.75:1) * (1 + h.stats.might) * (crit ? 2 : 1),
    m = M[e.k];
  cue(({sword:"blade",bow:"arrow",bolt:"spark",moon:"spark",shield:"blade",axe:"blade",thorn:"wood"})[v.source]);
  if(v.source==='bow'){
    const distance=dist(h,e)
    if(distance<3)n*=.7
    else if(distance>=5)n*=1.2
  }
  e.hp -= n;
  e.flash = 0.085;
  e.recoilAngle=angle(a,e)
  const impact=v.source==='bow'?'arrow':'impact'
  if(v.source==='bow')effectAt(e,impact,.22,1.5,atan2(.5*sin(a.t),cos(a.t)))
  effectAt(e,e.hp<=0?'defeat':'impact',e.hp<=0?.35:.18,e.hp<=0?1.8:crit?1.4:.8)
  if(e.hp<=0&&e.freeze>0)effectAt(e,'shard',.32,2.3)
  if (v.knock)
    Object.assign(e, at(e, angle(a, e), (v.knock * 0.13) / (m.heavy || 1)));
  if(v.freeze){
    e.freeze=v.freeze
    e.bound=v.source==='druid'
  }
  if (v.slow) e.slow = 1.6;
  if (v.leech) heal(v.leech);
  if (crit || !e.last || clock - e.last > 0.18) {
    float(
      e,
      round(n + (e.bank || 0)) + (crit ? "!" : ""),
      crit ? "#ffcb43" : "#fff",
    );
    e.last = clock;
    e.bank = 0;
  } else add(e, "bank", n);
  if(m.boss)h.bossHP=max(0,e.hp)
  if (e.hp > 0) return;
  earnGrowth(e,m)
  if(e.guardian){h.kills++;restoreLand();return}
  if(e.patrolId!=null)zoneState().slain.push(e.patrolId);
  h.kills++;
  h.chain=h.t<(h.chainUntil||0)?h.chain+1:1
  h.chainUntil=h.t+2.75
  if(h.chain%10===0){
    add(h.loot,"gold",3);float(h,h.chain+" streak · +3g","#ffdc6b");tone(880,.22)
  }
  const rewards = m.boss && h.journey ? {} : null;
  drop(e, "xp", m.xp);
  const lootTable = m.boss && h.land==='pass' ? [['gold',1,65,90],['essence',1,2,4]] : m.drops;
  for (let [k, ch, l = 1, r = l] of lootTable)
    if (!(h.journey&&!currentGate()&&["heartwood","bogiron","rimeglass"].includes(k)) && random() < ch) {
      let n = l + Math.floor(random() * (r - l + 1)) + (m.boss ? h.runes : 0);
      if (m.boss) add(rewards || h.loot, k, n);
      else drop(e, k, n);
    }
  if (m.elite) h.runes = min(5, h.runes + 1);
  if (m.boss) {
    if(h.journey){
      closePortal(rewards)
      return
    }
    h.won = true;
    say(m.name + " defeated · Sound the horn to return");
    tone(660, 1);
  }
}
function area(a, r, v, col = "#ffce6a") {
  cue(({fireball:"fire",aura:"fire",storm:"storm",frost:"ice",druid:"roots",priest:"grace",spirit:"grace",mace:"grace"})[v.source]);
  spellEffect(a,r,v);
  if(v.source!=="fireball"&&v.source!=="storm")burst(a, r, col);
  for (let e of enemies) if (dist(a, e) <= r + M[e.k].r) hit(e, v, a);
}
function projectile(a, t, v, bad = false) {
  if(!bad)cue(({bow:"bow",bolt:"cast",moon:"cast",fireball:"cast",imp:"cast"})[v.source]);
  shots.push({
    x: a.x,
    y: a.y,
    t,
    v,
    bad,
    life: v.life || v.range / v.speed,
    duration: v.life || v.range / v.speed,
    seen: v.volley || new Set(),
    pierce: v.pierce || 0,
  });
}
function nearest(a, r) {
  let target;
  for (let e of enemies)
    if (
      e.hp > 0 &&
      dist(e, a) <= r &&
      (a!==h||r<=4||!zoom||(abs(e.x-h.x-lookX)*zoom<w/2 && abs(e.y-h.y-lookY)*zoom<H)) &&
      dist(h, e) <= (a===h?18:6) && clearPath(a,e)
    ) {
      target = e;
      r = dist(e, a);
    }
  return target;
}
const tuned=new Map()
function weapon(k) {
  const old=tuned.get(k)
  if(old&&old.level===h.weapons[k]&&old.area===h.stats.area)return old.v
  let w = W[k],
    v = { ...w.s, kind: w.kind, source:k },
    n = h.weapons[k];
  for (let i = 1; i < n; i++) {
    let f = i == 5 ? w.evo : w.lv[i - 1];
    apply(v, f.p);
    for (let id in f.x) v[id] *= f.x[id];
  }
  v.area = (v.area || 0) * (1 + h.stats.area);
  if (v.range) v.range *= 1 + h.stats.area;
  if(v.kind==='shot'||v.kind==='boomerang')v.speed*=1.28
  if(v.kind==='summon')v.speed*=1.5
  tuned.set(k,{level:n,area:h.stats.area,v})
  return v;
}
function meleeSwing(v,angleToEnemy){
  if(v.source==='stick'){
    h.stickHits=((h.stickHits||0)+1)%3
    if(h.stickHits===0){
      v={...v,knock:14,count:2,dmg:v.dmg*1.25}
      float(h,'Shove','#ffe4a9')
    }
  }
  const sword=v.source==='sword' && s.hero==='warrior'
  const counter=sword && h.counterUntil>h.t
  if(sword){
    h.combo=(h.combo||0)+1
    h.counterUntil=0
  }
  const finisher=sword && h.combo%3===0
  const sweep=finisher || v.count>1
  const damageScale=counter?1.8:finisher?1.55:1
  const strike={...v,dmg:v.dmg*damageScale}
  h.double=sweep
  let connected=false
  for(const enemy of enemies){
    if(enemy.hp<=0 || dist(h,enemy)>v.range+M[enemy.k].r)continue
    if(!sweep && cos(angleToEnemy-angle(h,enemy))<=-.16)continue
    if(!clearPath(h,enemy))continue
    hit(enemy,strike)
    connected=true
  }
  if(!connected || (!finisher && !counter))return
  if(finisher)heal(3)
  cue('metal')
  burst(h,1.6,'#ffe485')
  float(h,counter?'Counter!':'Sweep!','#ffe597')
}
function attack(dt) {
  if(s.b.inn && h.companion){
  const species=h.companion;
  const profile=companions[species];
  let friend=pets.find(p=>p.id==='companion');
  if(!friend){
    friend={k:species,id:'companion',x:h.x,y:h.y,cd:0};
    pets.push(friend);
  }
  const prey=nearest(friend,7);
  const target=prey||at(h,2.4,1.55);
  friend.running=dist(friend,target)>(prey?1:.4);
  if(friend.running){
    friend.faceLeft=target.x<friend.x;
    walkLand(friend,at(friend,angle(friend,target),min(dist(friend,target),14*dt)));
  }
  if(dist(friend,h)>6||!clearPath(h,friend))Object.assign(friend,{x:h.x,y:h.y});
  if((friend.cd-=dt)<=0&&prey&&dist(friend,prey)<1.5){
    hit(prey,{dmg:profile.damage*(1+.25*((h.training||1)-1))},friend);
    friend.cd=profile.delay;
  }
  }
  for (let k in h.weapons) {
    let v = weapon(k),
      kind = v.kind;
    if (kind == "summon") {
      for (let i = 0; i < v.count; i++) {
        let id = k + i,
          a = pets.find((p) => p.id == id);
        if (!a) {
          a = { id, k: W[k].ally, ...at(h, i, 1.5), cd: 0 };
          pets.push(a);
        }
        if(dist(h,a)>6||!clearPath(h,a))Object.assign(a,{x:h.x,y:h.y});
        let e = nearest(a, 10),
          b = e || at(h, clock * 0.7 + i * 2, 2);
        if(abs(b.x-a.x)>.2)a.faceLeft=b.x<a.x;
        if (dist(a, b) > (e ? v.ranged || 1 : 0.25))
          walkLand(a, at(a, angle(a, b), v.speed * dt));
        if(dist(h,a)>6||!onLand(a.x,a.y))Object.assign(a,{x:h.x,y:h.y});
        if ((a.cd -= dt) <= 0 && e && dist(a, e) < (v.ranged || 1.6)) {
          a.cd = v.cd * .88 / (1 + h.stats.haste);
          if (v.ranged)
            projectile(a, angle(a, e), { ...v, range: 10, speed: 13 });
          else if (v.area) area(a, v.area, v);
          else hit(e, v, a);
        }
      }
      continue;
    }
    if ((h.cd[k] = (h.cd[k] || 0) - dt) > 0) continue;
    let e = nearest(
      h,
      (v.range || v.area || 18) + (kind == "arc" || kind == "slam" ? .4 : 0),
    );
    if (!e && kind != "orbit") continue;
    h.cd[k] = v.cd * .88 / (1 + h.stats.haste);
    let t = e ? angle(h, e) : dir;
    if(k===CLASSES[s.hero].start[0]){
      h.swing=.26;h.aim=t;h.blade=kind==="arc"?v.range:0
      h.double=kind==="arc"&&v.count>1
    }
    if(kind==="arc"||kind==="boomerang")cue("swing");
    if(kind==="spikes")cue("roots");
    if(k==='bow')v={...v,volley:new Set()}
    if (kind == "arc") {
      meleeSwing(v,t)
    } else if (kind == "aura" || kind == "nova")
      area(h, v.area, v, kind == "nova" ? "#7defff" : "#ff9935");
    else
      for (let i = 0; i < v.count; i++) {
        let a = t + (i - (v.count - 1) / 2) * (v.spread || 0.52);
        if (kind == "slam") area(e, v.area, v);
        else if (kind == "orbit")
          area(
            at(h, clock * v.speed + (tau * i) / v.count, v.range),
            1.3,
            v,
            "#81ecff",
          );
        else if (kind == "strike") {
          let b = pick(
            enemies.filter(
              (x) =>
                dist(h, x) <= 18 &&
                abs(x.x - h.x) * zoom < w / 2 &&
                abs(x.y - h.y) * zoom < H,
            ),
          );
          if (b) {
            area(b, v.area, v, "#bbebff");

          }
        } else if (kind == "spikes") {
          for (let j = 1; j <= v.range; j += 1.4)
            effectAt(at(h,a,j),"thorn",.39,2.1,0,j*.014);
          for (let b of enemies)
            if (
              dist(h, b) <= v.range &&
              abs(sin(angle(h, b) - a) * dist(h, b)) < v.area &&
              cos(angle(h, b) - a) > 0
            )
              hit(b, v);
        } else if (kind == "lob")
          projectile(h, t, { ...v, range: dist(h, e), speed: 9 });
        else projectile(h, a, v);
      }
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    let b = shots[i],
      v = b.v;
    b.life -= dt;
    if (v.homing) {
      let e = nearest(b, 10);
      if (e) {
        let d = angle(b, e) - b.t;
        b.t += clamp(atan2(sin(d), cos(d)), -v.homing * dt, v.homing * dt);
      }
    }
    if (v.kind == "boomerang" && b.life <= 0 && !b.back) {
      b.back = true;
      b.life = 2;
      b.seen.clear();
    }
    if (b.back) {
      b.t = angle(b, h);
      if (dist(h, b) < 0.6) b.life = 0;
    }
    Object.assign(b, at(b, b.t, v.speed * dt));
    if(!onLand(b.x,b.y)){shots.splice(i,1);continue}
    if (b.bad) {
      if (dist(b, h) < 0.85) {
        hurt(b, v.dmg);
        b.life = 0;
      }
    } else if (v.kind == "lob") {
      if (b.life <= 0) area(b, v.area, v);
    } else
      for (let e of enemies)
        if (e.hp>0 && !b.seen.has(e) && dist(e, b) < (v.area || 0.46) + M[e.k].r) {
          b.seen.add(e);
          if (v.boom) area(b, v.boom, v);
          else hit(e, v, b);
          if (v.kind != "boomerang" && b.pierce-- <= 0) {
            b.life = 0;
            break;
          }
        }
    if (b.life <= 0) shots.splice(i, 1);
  }
}
const crowdGrid=new Map()
function approach(){
  let a=walk&&random()<.56?dir+(random()-.5)*2.4:random()*tau
  const edge=min(w/(2*zoom*max(.01,abs(cos(a)))),H/(zoom*max(.01,abs(sin(a)))))
  return [a,clamp(edge+1,9,15)]
}
function waveSchedule(dt) {
  let t = h.t,
    cap = opt.Quality == "Low" ? 130 : 190;
  const guarded=enemies.some(x=>x.guard)
  if(!h.awake&&t>=14&&Math.floor(t/14)>Math.floor((t-dt)/14)&&enemies.length<cap-8){
    const kind=map.waves.filter(row=>row[0]<=t&&t<row[1]).at(-1)?.[2]||map.waves[0][2]
    const a=walk?dir:random()*tau
    for(let j=-2;j<=2;j++)spawn(kind,a+j*.36,9+abs(j)*.6)
    tone(145,.25)
  }
  for (let [l, r, k, a, b] of map.waves)
    if (
      t >= l &&
      t < r &&
      enemies.length < cap &&
      random() <
        dt *
          (a + ((b - a) * (t - l)) / (r - l)) *
          (h.awake && !h.won ? 0.45 : guarded ? 0.55 : 1.25+1.6*max(0,1-t/105))
    )
      spawn(k,...approach());
  for (let [time, k, n] of [...map.rings, ...map.elites])
    if (t >= time && t - dt < time) {
      say(M[k].name + (n ? "s close in from every side" : " approaches"));
      ring(k, n || 1);
    }
  if (t >= map.eventAt && t - dt < map.eventAt)
    say(eventName() + " · Follow the purple marker");
  if (t >= map.bossAt || h.runes >= 5) wake();
}
function monsters(dt) {
  const t=h.t
  if(!h.journey)waveSchedule(dt)
  const grid=crowdGrid;grid.clear();
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i],
      v = M[e.k];
    if (e.hp <= 0) {
      enemies.splice(i, 1);
      continue;
    }
    if(patrolIdle(e,dt))continue
    if(!clearPath(e,h)){e.wind=e.rush=0;continue}
    if (v.boss) h.bossHP = e.hp;
    e.flash -= dt; e.strike=(e.strike||0)-dt;
    e.slow -= dt;
    if(e.freeze>0){
      e.freeze-=dt
      if(e.freeze>0)continue
      if(!e.bound)effectAt(e,'shard',.34,2.5)
    }
    let d = dist(e, h),
      a = angle(e, h),
      speed = v.speed * (v.boss?1.16:1.38) * (e.slow > 0 ? 0.5 : 1),
      fast = v.boss && e.hp < e.maxHp * 0.4;
    if (!h.journey && d > 28 && !e.guard&&!e.wind) {Object.assign(e, at(h,...approach()));continue}
    if (e.wind) {
      if ((e.wind -= dt) <= 0) {
        let u = e.move;
        e.wind = 0;
        if(e.guardian)e.strike=.39;
        e.cd = fast ? 1.1 : v.boss ? 2.5 : 3;
        if (u == "charge") e.rush = 0.48;
        else if (u == "summon") ring(e.guardian?guardians[h.land].adds:v.adds, e.guardian?(enemies.length>18?0:3):8);
        else if (u == "spit" || u == "ranged") {
          for (let j = u == "spit" ? -2 : 0; j <= (u == "spit" ? 2 : 0); j++)
            projectile(
              e,
              e.a + j * 0.25,
              { range: 15, speed: 8, dmg: v.dmg, source:v.shot==="spear"?"spear":"spit" },
              true,
            );
        } else {
          if (u == "leap") Object.assign(e, e.target);
          burst(e, e.radius, "#ff8037");
          if (dist(e, h) < e.radius) hurt(e, v.dmg);
        }
      }
      continue;
    }
    if (e.rush > 0) {
      e.rush -= dt;
      Object.assign(e, at(e, e.a, 21 * dt));
    } else if (
      (e.cd -= dt) <= 0 &&
      (v.boss ||
        (v.smash && d < 3) ||
        (v.ai == "charge" && d < 8) ||
        (v.ai == "ranged" && d < 11))
    ) {
      const moves=e.guardian?bossPatterns.slice((map.danger-1)*3,map.danger*3).flat():v.boss&&h.journey?bossPatterns[h.inside]:v.moves
      e.move = v.boss
        ? moves[e.turn++ % moves.length]
        : v.smash
          ? "slam"
          : v.ai;
      e.a = a;
      e.wind = e.duration = fast ? 0.57 : 0.98;
      e.target = e.move == "leap" ? { x: h.x, y: h.y } : { x: e.x, y: e.y };
      e.radius = v.boss ? 4.5 : 3;
    } else if (d > v.r + 0.35) {
      if (!v.fly && wet(e.x, e.y)) speed *= 0.66;
      if (v.ai == "hop") speed *= max(0, sin(t * 5 + e.phase)) * 3;
      if(e.k==='wolf'&&d>2&&d<8)a+=sin(e.phase)>0?.54:-.54
      if(v.ai==='ranged'&&d<8){
        a+=d<4?Math.PI:(sin(e.phase)>0?1:-1)*Math.PI/2
        speed*=d<4?.85:.44
      }
      e.x+=cos(a)*speed*dt;e.y+=sin(a)*speed*dt;
    }
    let cell = Math.floor(e.x * 1.5) + 512 * Math.floor(e.y * 1.5),
      b = grid.get(cell);
    if (b && !v.boss) Object.assign(e, at(e, angle(b, e), dt * 2));
    grid.set(cell, e);
    if (d < v.r + 0.62){if(h.inv<=0)e.strike=.2;hurt(e,v.dmg)}
  }
}
const isTouch = () =>
  opt.Controls == "Touch" || (opt.Controls == "Auto" && touch);
const districtNames=['Market District','Town Square','Adventure District']
const plotsByRoad=[[0,1,5],[],[2,3,4]]
const roadLevels=[3,1,4]
const repairs=[
 {wood:12,stone:6},{wood:14,stone:4},{wood:18,hide:4},
 {wood:20,stone:16},{stone:15,heartwood:2},{wood:16,stone:8}
]
const services=['Trade goods','Go fishing','Tend companions','Contract board','Engrave runes','Trophies & lighting']
const shopNotes=['Sell surplus supplies or buy from the travelling merchant.','Catch trout to trade or feed your companions.','Befriend and train a fox, wolf or bear.','Take contracts and collect rewards for expeditions.','Add a rune to an equipped item.','Display a boss trophy and choose the lighting.']
let district=1,slide=null,swipeOrigin=null,ignoreTapUntil=0
function roadOpen(to){return s.town.level>=roadLevels[to]}
function visitRoad(to){
 if(to<0||to>2||to===district||trip)return
 if(!roadOpen(to)){
   return sheet(districtNames[to],()=>row('The road opens at '+settlements[roadLevels[to]-1]+'.')+
     row(plotsByRoad[to].map(i=>localShops[i].name).join(' · '))+btn('View town goals',townHub,'gold'))
 }
 clear()
 const dir=Math.sign(to-district)
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&w&&H){
   const previous=canvas(round(w*ratio),round(H*ratio))
   previous.getContext('2d').drawImage($('scene'),0,0)
   slide={previous,dir,start:clock}
 }
 district=to
 villageHUD()
 if(slide)$('green').animate?.([{transform:'translateX('+dir*w+'px)'},{transform:'translateX(0)'}],{duration:340,easing:'cubic-bezier(.33,1,.67,1)'})
}
function beginSwipe(e){
 if(trip||title||ui.firstChild||e.isPrimary===false||e.button!==0)return
 swipeOrigin={x:e.clientX,y:e.clientY,id:e.pointerId}
}
function endSwipe(e){
 if(!swipeOrigin||swipeOrigin.id!==e.pointerId)return
 const dx=e.clientX-swipeOrigin.x,dy=e.clientY-swipeOrigin.y
 swipeOrigin=null
 if(trip||title||ui.firstChild||abs(dx)<48||abs(dx)<abs(dy)*1.55)return
 ignoreTapUntil=performance.now()+370
 visitRoad(district-Math.sign(dx))
}
addEventListener('pointerdown',beginSwipe,true)
addEventListener('pointerup',endSwipe,true)
addEventListener('pointercancel',()=>{swipeOrigin=null},true)
addEventListener('click',e=>{
 if(e.detail&&performance.now()<ignoreTapUntil){e.preventDefault();e.stopImmediatePropagation()}
},true)
function shopDoor(i){
 const shop=localShops[i]
 const to=shop.level===3?0:2
 if(!roadOpen(to))return visitRoad(to)
 if(district!==to){visitRoad(to);slide=null;$('green').getAnimations?.().forEach(a=>a.finish())}
 if(!s.town.restored[i]){
   return sheet(shop.name,()=>'<div class="ruinPortrait" style="background-position:'+(i%2*100)+'% '+Math.floor(i/2)*50+'%"></div>'+
     row(shopNotes[i])+buy('Restore '+shop.name,repairs[i],()=>{
       s.town.restored[i]=true
       cue('wood')
       clear()
       say(shop.name+' restored')
     }))
 }
 const t=s.town
 const summary=[
   (s.items.gold||0)+' gold', (s.items.fish||0)+' trout in your pack',
   companions[t.pet].name+' · Level '+t.friends[t.pet],
   keys(t.contracts).length+' / 3 contracts accepted',
   vals(s.gear).filter(g=>g.rune).length+' runes equipped',
   t.display!=null?portals[t.display].boss:t.trophies.length+' trophies'
 ][i]
 openInterior('outpost','town',clear,()=>'<div class="roomPainting '+(i===5?t.decor:'')+'" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></div>'+
   '<div class="lintel">'+btn('‹ District',clear)+'<strong>'+shop.name+'</strong></div>'+
   btn(services[i],shop.open,'station')+
   '<footer><div>'+summary+'</div>'+btn('Inventory',()=>characterSheet(()=>shopDoor(i)))+
   btn(i===1?'Visit Beast Keeper':i===4?'Blacksmith':'Town guide',()=>{
     if(i===1)return shopDoor(2)
     if(i===4){visitRoad(1);return hall('forge')}
     townHub()
   })+'</footer>')
 ui.firstChild.style.backgroundImage='none'
 roomSound=i===4?'smithy':'village'
}
function districtLinks(){
 const road=to=>'<button id="road'+to+'" class="road '+(to<district?'west':'east')+'"><span></span></button>'
 if(district===1)return road(0)+road(2)
 return '<div class="districtName">'+districtNames[district]+'</div>'+road(1)+plotsByRoad[district].map(i=>'<button id="shop'+i+'" class="outerShop"><span>'+localShops[i].name+'</span></button>').join('')
}
function labelRoads(){
 for(const to of district===1?[0,2]:[1]){
   const el=$('road'+to),name=['Market','Square','Adventure'][to]
   el.firstChild.textContent=to<district?'‹ '+name:name+' ›'
   el.classList.toggle('barred',!roadOpen(to))
   el.onclick=()=>visitRoad(to)
 }
}
function townFigures(width,height){
 const unit=min(width,height*.65),mid=width*.5
 const baseline=height*(district===1?.602:.537)
 const walkers=s.rescued.slice(0,district===1?1:2)
 walkers.forEach((v,i)=>{
   const a=clock*.44+i*3.14
   const x=mid+width*((i||district===1?1:-1)*(district===1?.167:.274)+(district===1?.021:.048)*sin(a))
   const y=height*((district===1?(i?.519:.544):.486)+.019*sin(a*1.6))
   c.save();c.translate(x,y)
   c.scale(cos(a)<0?-1:1,1)
   draw(c,v,0,-abs(sin(a*10))*unit*.003,unit*.071)
   c.restore()
 })
 oval(mid,baseline,unit*.046,unit*.013,'#48251682',1.5,'#ffe482')
 heroPose(mid,baseline,unit*.034)
 if(!s.b.inn||searching())return
 const size=unit*(s.town.pet==='bear'?.081:.058)
 c.save();c.translate(mid+unit*.073,baseline);c.scale(-1,1)
 draw(c,s.town.pet,0,0,size*(1+.016*sin(clock*3)))
 c.restore()
}
function paintShops(width,height,highlight){
 const positions=district===0?[[.237,.377],[.77,.347],[.5,.836]]:[[.234,.393],[.767,.393],[.5,.836]]
 plotsByRoad[district].forEach((i,j)=>{
   const el=$('shop'+i),x=positions[j][0]*width,y=positions[j][1]*height
   const side=min(width*(j===2?.399:.419),height*(j===2?.247:.262))
   const built=s.town.restored[i]
   const bounds=[width,height,district].join()
   if(el.dataset.box!==bounds){
     el.dataset.box=bounds
     el.style.cssText='left:'+(x-side/2)+'px;top:'+(y-side)+'px;width:'+side+'px;height:'+(side+18)+'px'
   }
   el.classList.toggle('ready',!built&&can(repairs[i]))
   const d=highlight(el,x,y,side)?side*1.045:side
   oval(x,y-d*.09,d*.435,d*.082,'#2a190f55')
   c.drawImage(built?art.shopfronts:art.derelict,i%2*512+2,Math.floor(i/2)*512+2,508,508,x-d/2,y-d,d,d)
   c.restore()
 })
}

const plots=['inn','tower','garden','forge']
let selectedPlot=''
function updateSign(){
 const sign=$('town')
 if(sign)content(sign,'<b>Town Guide</b><em>'+settlements[s.town.level-1]+'</em>')
}
function villageHUD(){
 selectedPlot=''
 const central='<button id="portal"><span>Travel</span></button>'+plots.map(k=>'<button id="lot-'+k+'"><span></span></button>').join('')+'<button id="chemist"><span>Alchemist</span></button><button id="town" aria-label="Open town guide and village activities"></button>'
 hud.innerHTML='<div id="green" class="district'+district+'">'+(district===1?central+treeButtons():'')+districtLinks()+'<button id="resident" aria-label="Pack and equipment"></button></div><div id="wealth"><div id="top" class="chip"></div><button id="atlas">Map</button><button id="menu" aria-label="Village menu">☰</button></div><div id="dock"><button id="task"></button><button id="use">Pack</button></div>'
 labelRoads()
 $('atlas').onclick=atlas
 if(district===1){
  $('portal').onclick=$('atlas').onclick=atlas
   realmOrder.forEach((k,i)=>{if($('twig'+i))$('twig'+i).onclick=()=>branchSheet(k)})
   $('town').onclick=townHub
   $('chemist').onclick=()=>alchemist()
   plots.forEach(k=>$('lot-'+k).onclick=()=>hall(k))
 }else plotsByRoad[district].forEach(i=>$('shop'+i).onclick=()=>shopDoor(i))
 const targets=district===1?['town','chemist','portal',...plots.map(k=>'lot-'+k)]:plotsByRoad[district].map(i=>'shop'+i)
 for(const id of targets){
   const el=$(id)
   const select=()=>{
     if(selectedPlot)$(selectedPlot).classList.remove('chosenLot')
     el.classList.add('chosenLot')
     selectedPlot=id
   }
   el.onpointerdown=el.onfocus=select
 }
 $('menu').onclick=pause
 $('resident').onclick=$('use').onclick=()=>characterSheet()
 $('task').onclick=()=>searching()?trailIntro():goals()
 updateHud()
}
function greenScene(){
 const height=Math.min(H-110,w*1.74),width=Math.min(w,height*.68),left=(w-width)/2,top=(H-height)/2
 const g=$('green')
 if(!g)return
 const layout=[width,height,w,H,ratio,s.town.level,district].join()
 if(g.dataset.size!==layout){
  g.dataset.size=layout
  g.style.cssText='width:'+width+'px;height:'+height+'px;left:'+left+'px;top:'+top+'px'
  const stage=canvas(Math.round(w*ratio),Math.round(H*ratio)),ctx=stage.getContext('2d')
  ctx.scale(ratio,ratio)
  ctx.filter='blur(14px) brightness(.45)'
  const stageIndex=s.town.level-1
  const view=district!==1?[art.districts,district===0?2:726,2,720,1082]:[art.seasons,stageIndex%2*512+2,Math.floor(stageIndex/2)*768+2,508,764]
  ctx.drawImage(...view,-40,-40,w+80,H+80)
  ctx.filter='none'
  ctx.drawImage(...view,left,top,width,height)
  g.base=stage
 }
 c.save()
 if(slide){
   const fraction=clamp((clock-slide.start)/.34,0,1)
   const offset=slide.dir*w*(1-fraction)**3
   c.drawImage(slide.previous,offset-slide.dir*w,0,w,H)
   c.translate(offset,0)
   if(fraction>=1)slide=null
 }
 c.drawImage(g.base,0,0,w,H)
 c.save();c.translate(left,top)
 const mid=width*.5
 function highlight(el,x,y,d){
   const focused=selectedPlot?selectedPlot===el.id:el.matches(':hover,:focus-visible,:active')
   c.save()
   if(focused){
     glow(x,y-d*.46,d*.72,'#ffd354d9')
     oval(x,y-d*.08,d*.47,d*.11,'#ffd76055',3,'#fff19b')
     c.shadowColor='#ffe15f'
     c.shadowBlur=13*ratio
     c.filter='brightness(1.19) saturate(1.22)'
   }
   return focused
 }
 function glow(x,y,r,color){
  const light=c.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,'transparent')
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2)
 }
 if(district!==1){
   paintShops(width,height,highlight)
   townFigures(width,height)
   c.restore();c.restore()
   return
 }
 c.globalCompositeOperation='lighter'
 glow(mid,height*.13,width*(.11+.015*sin(clock*3)),'#18dced80')
 for(let i=0;i<14;i++){
  let a=(clock*.45+i*.37)%1
  oval(mid+width*.065*sin(i*9+a),height*(.19-a*.135),1,1,'#afffff')
 }
 c.restore()
 c.save();c.translate(left,top)
 villageTree(width,height)
 plots.forEach((k,i)=>{
  const x=width*(i%2?.784:.216),y=height*(i<2?.394:.827)
  const el=$('lot-'+k),lv=s.b[k],dt=clock-(world.find(o=>o.k===k)?.built??-9)
  const baseSize=Math.min(width*.395,height*.264)
  const p=clamp(dt/1.4,0,1),d=baseSize*(highlight(el,x,y,baseSize)?1.045:1)
  if(el.dataset.box!==layout){
   el.dataset.box=layout
   el.style.cssText='left:'+(x-baseSize/2)+'px;top:'+(y-baseSize)+'px;width:'+baseSize+'px;height:'+(baseSize+17)+'px'
  }
  const needed=k==='garden'?2:k==='tower'?3:1;
  const locked=!lv&&(s.town.level<needed||k==='forge'&&(!s.b.inn||searching())||k==='inn'&&!s.rescued.length)
  const name=B[k].name+(lv?' · '+lv:'')
  if(el.firstChild.textContent!==name)el.firstChild.textContent=name
  el.classList.toggle('barred',locked)
  el.classList.toggle('ready',!locked&&lv<3&&can(B[k].cost[lv]))
  oval(x,y-d*.1,d*.44,d*.095,'#351b1866')
  function house(level,scale){
    const side=d*scale
    const col=level%2
    if(level<2){
      c.drawImage(art.stead,col*443.5+2,i*443.5+2,439,439,x-side/2,y-side,side,side)
      return
    }
    const [left,top,sw,sh]=[
      [[0,0,441,412],[445,0,442,414]],
      [[0,413,441,467],[445,416,442,458]],
      [[0,880,444,420],[445,875,442,412]],
      [[0,1300,425,470],[426,1288,461,486]]
    ][i][col]
    c.drawImage(art.upgrades,left,top,sw,sh,x-side/2,y-side,side,side)
  }
  if(p<1){
   c.globalAlpha=1-p;house(max(0,lv-1),1);c.globalAlpha=p
  }
  house(lv,1-.2*(1-p)+.075*sin(p*3.14159*3)*(1-p))
  c.restore()
  c.globalAlpha=1
  if(p<1)for(let j=0;j<38;j++){
   c.globalAlpha=1-p
   oval(x+sin(j*17)*d*.52*p,y-d*(.07+p*(.4+.6*sin(j*7)**2)),2,3,j%2?'#fffac3':'#fbb742')
  }
  c.globalAlpha=1
  if(lv&&k==='forge'){
   glow(x-d*.1,y-d*.34,d*.19,'#ffab3288')
   for(let j=0;j<6;j++){
    let a=(clock*.42+j/6)%1
    c.globalAlpha=.33*(1-a)
    oval(x+d*(.21+.055*sin(a*5)),y-d*(.94+a*.34),d*(.024+.052*a),d*.042,'#fff7dd')
   }
   c.globalAlpha=1
  }
 })
 const stallSize=Math.min(width*.224,height*.129),sx=width*.17-stallSize/2,sy=height*.548-stallSize
 highlight($('chemist'),sx+stallSize/2,sy+stallSize,stallSize)
 if(s.alchemyBuilt)c.drawImage(sprite('stall'),sx,sy,stallSize,stallSize)
 else c.drawImage(art.implements,0,0,887,887,sx,sy,stallSize,stallSize)
 c.restore()
 const fire=height*.5
 const sizeOfFire=width*.19
 glow(mid,fire,width*(.13+.01*sin(clock*12)),'#ff8025c9')
 c.save()
 c.globalCompositeOperation='screen'
 const frameIndex=Math.floor(clock*15)%16
 c.drawImage(art.hearth,frameIndex%4*192,Math.floor(frameIndex/4)*192,192,192,
   mid-sizeOfFire/2,fire-sizeOfFire*.88,sizeOfFire,sizeOfFire)
 c.restore()
 townFigures(width,height)
 c.restore();c.restore()
}

function bars() {
  if(!trip)return villageHUD()
  hud.innerHTML =
    '<div class=row><div class=chip id=top style="flex:1;max-width:430px"></div><button id=atlas>Map</button><button id=menu>❚❚</button></div><div id=task class=chip style="margin-top:6px;width:fit-content;max-width:410px"></div><div id=boss></div><div class="row bot ' +
    (opt["Left handed"] ? "left" : "") +
    '">' +
    (trip
      ? "<span id=streak></span><button id=horn>Horn</button><button id=potion></button>"
      : "<button class=gold id=use></button>") +
    "</div>";
  if(h.journey){
    hud.insertAdjacentHTML('beforeend','<button id="mini" aria-label="Open exploration map"><canvas id="compass" width="220" height="220"></canvas><span id="explored"></span></button><button id="gateAction" class="gold" hidden></button>')
    $('mini').onclick=regionChart
    $('gateAction').onclick=gateAction
  }
  $("menu").onclick = pause;
  $("atlas").onclick = atlas;
  if (trip) {
    $("horn").onclick = horn;
    $('potion').onclick=drink;
  } else $("use").onclick = interact;
  updateHud();
}
function content(el,value){
  if(el._last!==value){el.innerHTML=value;el._last=value}
}
function updateHud() {
  let task = quest?.t || "The village stands strong",
    k = quest?.b || keys(B).find((k) => !s.b[k]);
  if (trip) {
    content($("top"),
      "♥ " +
      ceil(h.hp) +
      " · Lv " +
      s.growth.lv +
      " · " +
      timer(h.t) +
      " · " +
      (h.loot.gold || 0) + "g · " + h.kills + " KOs" +
      '<meter max="' +
      h.stats.hp +
      '" value="' +
      h.hp +
      '"></meter><progress value="' +
      h.xp +
      '" max="' +
      heroNeed(h.lv) +
      '"></progress>');
    task = k && !s.b[k]
      ? B[k].name + " · " + costText(B[k].cost[0])
      : "Runes · " + min(5,h.runes) + "/5";
    if(h.journey){task=fieldTask();updateCompass()}
    $("boss").innerHTML =
      h.awake && !h.won
        ? "<div class=chip>" +
          (h.ritual?guardians[h.land].name:currentGate()?.boss||M[map.boss].name) +
          '<progress max="' +
          (h.ritual?guardians[h.land].hp:currentGate()?.hp||M[map.boss].hp) +
          '" value="' +
          h.bossHP +
          '"></progress></div>'
        : "";
    const slot=$('potion'), effect=h.rageUntil>h.t?'rage':h.wardUntil>h.t?'ward':null;
    const id=h.belt||effect;
    slot.disabled=!h.belt;
    const seconds=effect?ceil((effect==='rage'?h.rageUntil:h.wardUntil)-h.t):0;
    const key=(id||'empty')+seconds;
    if(slot.dataset.key!==key){
      slot.dataset.key=key;
      slot.innerHTML=id?badge(id)+sub(elixirs[id].name+(seconds?' '+seconds+'s':'')):'Potion'+sub('Empty');
    }
    const streak=$("streak")
    const active=h.chain>=3&&h.chainUntil>h.t
    streak.hidden=!active
    if(active){
      content(streak,h.chain+" × streak")
      streak.style.setProperty('--time',((h.chainUntil-h.t)/2.75*100)+'%')
    }
    content($("horn"),"Horn" + sub(isTouch() ? "Home" : "H"));
  } else {
    if(district===1){
      updateSign()
      $('chemist').classList.toggle('barred',!s.alchemyBuilt&&s.town.level<2)
      $('chemist').classList.toggle('ready',!s.alchemyBuilt&&s.town.level>=2&&can(stallCost))
    }
    let resources=['gold','wood','stone'].map(k=>badge(k)+(s.items[k]||0)).join(' ')
    if($('top').dataset.resources!=resources){$('top').dataset.resources=resources;$('top').innerHTML=resources}

  }
  if(!trip&&searching())task=trailTask()
  if($("task").textContent!==task)$("task").textContent=task;
}
function interact() {
  if (near?.vill) return sheet(V[near.vill].name, () => V[near.vill].t);
  if (B[near?.k]) hall(near.k);
  else if (near?.k == "gate") atlas();
  else if (near?.k == "elder")
    sheet(
      "Village elder",
      () => row(quest?.tip || "Welcome home.") + btn("Goals", goals),
    );
  else if (near?.k == "fire") pause();
  else goals();
}
function horn() {
  if(trip?.ritual&&['fusion','bloom'].includes(h.ritual.stage))return
  if (trip && !h.horn && !ui.firstChild) {
    h.horn = 3;
    cue("horn");
  }
}
addEventListener("keydown", (e) => {
  if(!trip&&(e.key==="Tab"||((e.key==="Enter"||e.key===" ")&&e.target.tagName==="BUTTON")))return;
  if (e.repeat) return;
  let k = e.key.toLowerCase();
  unlock();
  if (opt.Controls == "Touch" && k != "escape") return;
  touch = false;
  if (k == "escape") {
    if (ui.firstChild) back?.();
    else pause();
    return;
  }
  if (ui.firstChild) {
    if(k==="h"&&ui.dataset.returnLesson){clear();horn();return}
    if(cards.length&&/^(w|a|s|d|arrowup|arrowleft|arrowdown|arrowright)$/.test(k))held[k]=1;
    if (cards[+k - 1]) cards[+k - 1]();
    else if (craftInput && k == " ") {
      e.preventDefault();
      craftInput.key();
    }
    return;
  }
  e.preventDefault();
  if(!trip&&!title&&(k==='arrowleft'||k==='arrowright'))return visitRoad(district+(k==='arrowleft'?-1:1))
  held[k] = 1;
  if (k == "m") atlas();
  if (k == "e" || k == "enter") {
    if (!trip) interact();
    else if(h.journey)gateAction();
  }
  if (k == "p") drink();
  if (k == "h") horn();
  if ("+-=".includes(k))
    opt.Zoom = clamp(opt.Zoom + (k == "-" ? -0.1 : 0.1), 0.6, 1.7);
});
addEventListener("keyup", (e) => delete held[e.key.toLowerCase()]);
addEventListener("blur", () => {
  held = {};
  pad = null;
});
addEventListener("wheel", (e) => {
  if (trip&&!ui.firstChild) opt.Zoom = clamp(opt.Zoom - e.deltaY * 0.001, 0.6, 1.7);
});
let pointers = new Map(),
  pinch;
$("scene").onpointerdown = (e) => {
  if(!trip)return;
  if (opt.Controls == "Keyboard" && e.pointerType == "touch") return;
  unlock();
  touch = e.pointerType != "mouse";
  $("scene").setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size == 1) pad = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  else {
    pad = null;
    pinch = dist(...pointers.values()) / opt.Zoom;
  }
};
$("scene").onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pad) {
    pad.dx = e.clientX - pad.x;
    pad.dy = e.clientY - pad.y;
    const length=hypot(pad.dx,pad.dy)
    if(length>35){
      pad.dx*=35/length; pad.dy*=35/length
      pad.x=e.clientX-pad.dx;pad.y=e.clientY-pad.dy
    }
  } else if (pointers.size == 2)
    opt.Zoom = clamp(dist(...pointers.values()) / pinch, 0.6, 1.7);
};
$("scene").onpointerup = $("scene").onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  pad = null;
};
addEventListener("pagehide", () => {
  if (!title) save();
});
document.onvisibilitychange = () => {
  last=0;
  if (document.hidden && !title) {
    save();
    if (!ui.firstChild) pause();
  }
};
function steer() {
  let dx = +(held.d || held.arrowright || 0) - (held.a || held.arrowleft || 0),
    dy = +(held.s || held.arrowdown || 0) - (held.w || held.arrowup || 0);
  if (pad && hypot(pad.dx, pad.dy) > 3) {
    dx = pad.dx;
    dy = pad.dy;
  }
  walk = dx || dy;
  if (walk) dir = atan2(dy*1.65, dx);
}
// Compensate for vertical foreshortening, with a small cost for depth movement.
function step(dt) {
  if(!trip)return
  if(ritualTick(dt))return
  steer()
  const base=walk?CLASSES[s.hero].speed*1.52*(1+h.stats.speed):0;
  const stride=base*dt*(wet(h.x,h.y)?.9:1)/Math.sqrt(1-.63*sin(dir)**2);
  const prevX=h.x,prevY=h.y;
  walkLand(h,at(h,dir,stride));
  if(h.ritual&&dist(h,center)>17)Object.assign(h,at(center,angle(center,h),17))
  movePose(dt,h.x-prevX,h.y-prevY);
  if (!trip) {
    near = null;
    for (let o of world) {
      if (o.vill) Object.assign(o, at(center, o.phase + clock * 0.14, 5));
      if (
        (o.k in B || ["fire", "elder", "gate"].includes(o.k)) &&
        dist(h, o) < (B[o.k] ? 4.6 : 3) &&
        (!near || dist(h, o) < dist(h, near))
      )
        near = o;
    }
    if (h.y < -17.5 && abs(h.x) < 2.5) {
      h.y = -15.7;
      atlas();
    }
    return;
  }
  h.t += dt;
  if(h.journey&&!h.ritual)explore()
  heal(h.stats.regen * dt);
  for(const k of ['inv','swing'])h[k]=(h[k]||0)-dt;
  if (h.horn > 0) {
    if (walk) {
      h.horn = 0;
      say("You moved. Sound the horn again.");
    } else if ((h.horn -= dt) <= 0) return finish(false);
  }
  collect(dt);
  if(h.rescueTrail)guideInn();
  if (ui.firstChild) return;
  monsters(dt);
  for(const e of enemies)fitLand(e);
  attack(dt);
  if(h.ritual?.stage==='bloom')return
  for(const e of enemies)fitLand(e);
  if (h.hp <= 0) {
    if (learn("wind") && !h.revived) {
      h.revived = true;
      h.hp = h.stats.hp / 2;
      h.inv = 2;
      say("Second wind");
    } else return finish(true);
  }
  if (h.xp >= heroNeed(h.lv)) {
    h.xp -= heroNeed(h.lv++);
    tone(780, 0.6);
    upgrade();
  }
  if (Math.floor(h.t / 4) != Math.floor((h.t - dt) / 4)) save();
  if (!s.stats.trips)
    for (let [t, msg] of [
      [8, "Dodge is automatic · Drink your potion when needed"],
      [16, "Collect gems to choose new powers"],
      [28, "Sound the horn and stand still to keep your loot"],
    ])
      if (h.t >= t && h.t - dt < t) say(msg);
}
function resize() {
  w = innerWidth;
  H = innerHeight;
  ratio = opt.Quality == "Low" ? min(1,Math.sqrt(850000/(w*H))) : opt.Quality=="High"?min(2,devicePixelRatio):min(1.6,devicePixelRatio,Math.sqrt(1380000/(w*H)));
  $("scene").width = w * ratio;
  $("scene").height = H * ratio;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  sky = null;
}
function landscape() {
  if (!sky) sky = vista(w * ratio, H * ratio);
  c.drawImage(sky, 0, 0, w, H);
  let x=w*.51,y=H*.88,size=H*.18
  glow(x,y-size*.25,size*(1+.07*sin(clock*9)),'#ff8e2a62')
  for (let i = 0; i < 76; i++) {
    let f = (clock * 0.17 + i * 0.613) % 1;
    oval(
      i < 36
        ? x + sin(i * 6.2 + clock) * size * 0.3 * f
        : w * ((i * 0.383 + sin(clock + i) * 0.012) % 1),
      i < 36 ? y - size * f * 1.3 : H * (1 - f),
      (i % 3) + 1,
      1.8,
      "#ffdb7eaa",
    );
  }
}
function wet(x, y) {
  return trip
    ? abs(x - 23 - 5 * sin(y * 0.17)) < (map.danger == 2 ? 4 : 1.8) ||
        hypot(x + 15, y - 16) < 5
    : hypot(x - 9.8, y + 1.3) < 3.3;
}
function ground(X, Y) {
  let id = X + "," + Y;
  if (tiles[id]) return tiles[id];
  if (keys(tiles).length > 92) delete tiles[keys(tiles)[0]];
  let a = canvas(386, 386),
    ctx = a.getContext("2d"),
    { oval: o, path: p, box: b } = tools(ctx),
    r = rand(X * 563 + Y * 8253 + 791),
    fen = map?.danger == 2;
  function type(x, y) {
    if (wet(x, y)) return 2;
    if (
      trip
        ? abs(x + sin(y * 0.4)) < 1.45 && y < 2 && y > -45
        : min(abs(x), abs(y - x), abs(x + y)) < 1.6 || hypot(x, y) < 5
    )
      return 1;
    return 0;
  }
  function texture(target,img){
   target.save()
   target.translate(X%2?386:0,Y%2?386:0)
   target.scale(X%2?-1:1,Y%2?-1:1)
   target.drawImage(img,0,0,386,386)
   target.restore()
  }
  if(terrain?.shapes.length){
    texture(ctx,terrain.kind==='Dungeon'?art.paving:art.grass);
    ctx.fillStyle=terrain.kind==='Dungeon'?'#1e243d66':'#302138bd';
    ctx.fillRect(0,0,386,386);
    for(let i=0;i<50;i++)o(r()*386,r()*386,2+r()*6,1+r()*2,'#17162445');
    // Stamp only the outer wall, leaving room and passage intersections open.
    const cave=terrain.kind==='Cave';
    for(let tx=0;tx<12;tx++)for(let ty=0;ty<24;ty++){
      const u=X*12+tx+.5,v=Y*24+ty+.5;
      if(!onLand(u,v))continue;
      const px=tx*32,py=ty*16;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        if(onLand(u+dx,v+dy))continue;
        if(cave){
          draw(ctx,'rock',px+16+dx*10,py+17+dy*6,23+r()*12);
        }else{
          const left=px+(dx===1?23:0),top=py+(dy===1?7:0);
          ctx.fillStyle='#16172a';
          ctx.fillRect(left,top,dx?9:32,dy?9:16);
          ctx.fillStyle='#97866d';
          ctx.fillRect(left+1,top+1,dx?6:30,dy?5:14);
          ctx.fillStyle='#dfcba1';
          ctx.fillRect(left+1,top+1,dx?2:30,2);
        }
      }
    }
    return tiles[id]=a;
  }
  texture(ctx,art.grass)
  const snowy=map?.danger===3;
  ctx.fillStyle=snowy?'#dceef5d9':fen?'#094650aa':'#42422528'
  ctx.fillRect(0,0,386,386)
  // Wild tiles far from water and the altar trail only need the meadow.
  const plain=trip&&!h?.journey&&(X<-2||X>2||((X<1)&&(Y>1||Y< -2)))
  const pathLayer=canvas(386,386),g=pathLayer.getContext('2d')
  if(!plain){
  texture(g,art.paving)
  const mask=canvas(194,194),brush=mask.getContext('2d')
  const pixels=brush.createImageData(194,194)
  for(let y=0;y<194;y++)for(let x=0;x<194;x++){
   const u=X*12+x/16,v=Y*24+y/8
   const f=.14*sin(4*u+v)+.13*cos(v*3-u)+.15*r()
   let d=trip?max(abs(u+sin(v*.4))-1.4,v-2,-45-v):min(abs(u)-1.14,abs(v-u)-1.7,abs(u+v)-1.7,abs(hypot(u,v)-4.3)-1.2)
   if(trip&&h.journey)d=trailDistance(u,v)
   if(wet(u,v)){
    ctx.fillStyle=snowy?'#85bccc':fen?'#2b6166':hypot(u-9.8,v+1.3)>2.5?'#53aea0':'#267682'
    ctx.fillRect(x*2,y*2,2,2)
    if(r()<.08)o(x*2,y*2,2+r()*7,1,'#9cf7e04a')
   }else if(d+f<.45){
     pixels.data[(y*194+x)*4+3]=(.45-d-f)*370
   }
  }
  brush.putImageData(pixels,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,388,388)
  ctx.globalAlpha=trip?.67:.94;ctx.drawImage(pathLayer,0,0);ctx.globalAlpha=1
  }
  for(let i=0;i<165;i++){
   let x=r()*384,y=r()*384,u=X*12+x/32,v=Y*24+y/16,t=type(u,v)
   if(snowy){o(x,y,3+r()*5,1,'#f6fdff99')}
   else if(t==2){o(x,y,6,3,'#77a750');if(i%3==0)o(x,y-2,3,2,'#ffebf3')}
   else if(!t&&i%(trip?21:8)==0&&x>14&&x<370&&y>28)draw(ctx,'flowers',x,y,9+r()*21)
   if(i%4==0)tools(ctx).glow(x,y,min(x,y,384-x,384-y,30+r()*75),i%3?'#ffe59526':'#22294744')
  }
  return (tiles[id] = a);
}
function label(x, y, t, col = "#fff8d8", size = 15) {
  c.font = "800 " + size + "px Baloo";
  c.textAlign = "center";
  c.lineWidth = 4;
  c.strokeStyle = "#2b1a32";
  c.strokeText(t, x, y);
  c.fillStyle = col;
  c.fillText(t, x, y);
}
// The atlas rows correspond to lateral, rear, front, and combat poses.
let footPhase=0, facing=0, strideAngle=0, motion=false, lookX=0,lookY=0
function movePose(dt,dx,dy){
 motion=abs(dx)+abs(dy)>.0001
 if(motion){
  strideAngle=atan2(dy,dx)
  if(abs(dx)>.0001) facing=dx<0?-1:1
  footPhase=(footPhase+min(dt*18,hypot(dx,dy*.61)*1.62))%4
 }
 const follow=1-Math.exp(-dt*10)
 lookX+=((motion?cos(strideAngle)*1.12:0)-lookX)*follow
 lookY+=((motion?sin(strideAngle)*1.45:0)-lookY)*follow
}
function heroPose(cx,cy,z){
 const fighting=trip&&h.swing>0
 const side=fighting?(cos(h.aim||0)<0?-1:1):facing||1
 const front=sin(strideAngle)
 const row=abs(front)>.92?(front<0?4:8):0
 const i=s.hero==='wanderer'?(s.sex==='female'?8:0)+(fighting?4+clamp(Math.floor((.26-h.swing)*16),0,3):motion?Math.floor(footPhase):1):fighting?(h.swing>.19?13:h.swing>.085?14:15):motion?row+Math.floor(footPhase):12
 const size=z*(trip?2.78:3.05)
 const breath=!motion&&!fighting?1+.018*sin(clock*3):1
 c.save()
 c.translate(cx,cy);c.scale(side,1)
 oval(0,0,size*.38,size*.104,'#21142c80')
 if(s.gear.charm)glow(0,-size*.48,size*.68,'#65ffedde')
 c.drawImage(art[s.hero==="ranger"&&s.sex==="male"?"rangerM":s.hero],i%4*160,Math.floor(i/4)*160,160,160,-size*.5,-size*.967*breath,size,size*breath)
 if(s.gear.armor)c.drawImage(sprite("shield"),-size*.43,-size*.46,size*.28,size*.28)
 if(s.gear.edge&&fighting)glow(size*.34,-size*.55,size*.32,'#ffdb75cd')
 c.restore()
 if(!trip)return
 const length=clamp(size*.8,36,78)
 if(h.inv>0)oval(cx,cy,z*1.12,z*.49,null,1.7,'#99faff')
 bar(cx,cy-size*breath-4,length,h.hp/h.stats.hp,'#6bf4a1',6)
 if(fighting&&h.blade&&h.swing<.21){
   const elapsed=1-h.swing/.21
   crescent(cx,cy-z*.65,h.aim||0,z*h.blade,elapsed)
   if(h.double) crescent(cx,cy-z*.65,(h.aim||0)+Math.PI,z*h.blade,elapsed)
 }
}
function bar(x,y,width,fraction,col,height=4){
 x=round(x-width*.5);y=round(y)
 c.fillStyle='#1c1221';c.fillRect(x-1,y-1,width+2,height+2)
 c.fillStyle=col;c.fillRect(x,y,clamp(fraction,0,1)*width,height)
}
// Keep the action readout in world space. A timed interaction wins over a nearby resource.
let interaction = null
function actionMeter(cx,cy,z){
  const action=h.horn>0 ? {name:"Returning home",fill:1-h.horn/3} : interaction
  if(!action)return
  const fraction=clamp(action.fill,0,1)
  const width=min(174,w-32)
  const x=round(clamp(cx,width/2+6,w-width/2-6))
  const top=round(min(cy+max(16,z*.59),H-49))
  const left=x-width/2
  c.save()
  box(left,top+2,width,39,11,'#130f16ae')
  box(left,top,width,39,11,'#48230ff5',1.6,'#e5b65f')
  c.textBaseline='middle'
  c.textAlign='center'
  c.font='700 14px Baloo, sans-serif'
  c.fillStyle='#ffefcd'
  c.fillText(action.name,x,top+12,width-13)
  box(left+9,top+23,width-18,9,5,'#091322',1,'#9c7443')
  const length=(width-22)*fraction
  if(length>0){
    box(left+11,top+25,length,5,3,grad(top+25,5,'#fff2a3','#ffad3d'))
    const end=left+11+length
    glow(end,top+27.5,9,'#ffd66a99')
    path('#fff8d0',0,end-3,top+27.5,end,top+23,end+3,top+27.5,end,top+32)
  }
  c.restore()
}

const combatFx=[]
function effectAt(subject,kind,life,size=1,direction=0,delay=0){
  if(combatFx.length>=(opt.Quality==='Low'?40:88))combatFx.shift()
  combatFx.push({x:subject.x,y:subject.y,kind,life,size,direction,start:h.t+delay,seed:Math.floor(random()*65535)})
}
function weaponSprite(index,x,y,size){
  c.drawImage(art.arsenal,index%3*300+3,Math.floor(index/3)*300+3,294,294,x,y,size,size)
}
function lightFrame(row,frame,x,y,width,height=width){
  c.save()
  c.globalCompositeOperation='screen'
  c.drawImage(art.radiance,clamp(frame,0,3)*256+2,row*256+2,252,252,x,y,width,height)
  c.restore()
}
function crescent(x,y,a,r,p){
  c.save()
  c.translate(x,y)
  c.scale(1,.62)
  c.rotate(a-.42+p*.84)
  c.globalAlpha=min(1,(1-p)*4)
  lightFrame(3,Math.floor(p*4),-r*.8,-r*1.49,2.12*r,2.98*r)
  c.restore()
}
function paintShot(b,x,y,z){
  const kind=b.v.source
  const length=clamp(z*1.8,32,60)
  const lob=b.v.kind==='lob'
  const progress=clamp(1-b.life/b.duration,0,1)
  const lift=lob?4*progress*(1-progress)*z*2.5:0
  if(lob)oval(x,y,z*.35,z*.13,'#1b0c1755')
  c.save()
  c.translate(x,y-z*.87-lift)
  c.rotate(atan2(.5*sin(b.t)+(lob?(progress-.5)*1.65:0),cos(b.t)))
  if(kind==='spear'||kind==='bow'){
    const span=length*(b.bad?1.16:1)
    glow(0,0,span*.32,b.bad?'#ff5839dd':'#ffdc8288')
    weaponSprite(b.bad?1:0,-span*.86,-span*.486,span)
  }else if(b.bad){
    glow(0,0,z,'#ff653dbb')
    weaponSprite(7,-length*.43,-length*.28,length*.64)
  }else if(b.v.kind==='boomerang'){
    c.rotate(h.t*17)
    weaponSprite(2,-length*.5,-length*.5,length)
  }else if(lob||kind==='imp'){
    const span=length*(lob?1.92:1.15)
    glow(0,0,span*.48,'#ff7c26bb')
    lightFrame(0,Math.floor(h.t*22)%4,-span*.76,-span*.5,span)
  }else{
    const moon=kind==='moon'
    glow(0,0,length*.59,moon?'#ac74ffbd':'#73cdffb5')
    weaponSprite(moon?8:6,-length*.76,-length*.49,length)
  }
  c.restore()
}
function boltForks(size,seed){
  const rng=rand(seed)
  c.beginPath()
  let last=0
  c.moveTo(0,0)
  for(let i=1;i<=13;i++){
    const y=-size*i/13
    last+=size*(rng()-.46)*.17
    c.lineTo(last,y)
    if(i%3===1){
      const side=rng()>.5?1:-1
      c.lineTo(last+size*.09*side,y+size*.04)
      c.lineTo(last+size*.07*side,y+size*.07)
      c.lineTo(last+size*.18*side,y+size*.16)
      c.moveTo(last,y)
    }
  }
  for(const [width,color] of [[11,'#636aff55'],[5,'#83bfff'],[2,'#f3feff']]){
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
}
function paintCombat(X,Y,z){
  for(let i=combatFx.length-1;i>=0;i--){
    const fx=combatFx[i]
    const p=(h.t-fx.start)/fx.life
    if(p>=1){combatFx.splice(i,1);continue}
    if(p<0)continue
    const x=X(fx), y=Y(fx), size=z*fx.size
    if(x<-size||x>w+size||y<-size||y>H+size)continue
    c.save()
    c.translate(x,y)
    c.globalAlpha=min(1,(1-p)*3)
    const frame=Math.floor(p*4)
    switch(fx.kind){
      case 'thunder':
        glow(0,-z*.65,z*1.9,'#9defffcc')
        boltForks(max(140,z*8),fx.seed+Math.floor(p*3))
        break
      case 'blast':
        glow(0,-z*.55,size*.72,'#ff9a3bb0')
        lightFrame(1,frame,-size*.5,-size*.68,size)
        break
      case 'shard':
        lightFrame(2,frame,-size*.5,-size*.84,size)
        break
      case 'thorn':
        weaponSprite(4,-size*.5,-size*(.5+sin(p*Math.PI)*.49),size)
        break
      case 'grace':
        glow(0,-size*.44,size*.72,'#ffe384b0')
        weaponSprite(5,-size*.5,-size*(.85+.3*p),size)
        break
      case 'arrow':
        c.translate(0,-z*.9)
        c.rotate(fx.direction)
        weaponSprite(0,-size*.8,-size*.48,size)
        break
      default:{
        const falling=fx.kind==='defeat'
        const count=falling?10:6
        c.translate(0,-z*.87)
        glow(0,0,size*(1-p),falling?'#ffc477d9':'#fff9cae0')
        for(let n=0;n<count;n++){
          const angle=fx.seed+n*tau/count
          const distance=size*(.1+p*(.55+.17*(n%4)))
          const dx=cos(angle)*distance,dy=sin(angle)*distance*.8+size*p*p*.52
          c.strokeStyle=n%2?'#fffac4':'#ffac45'
          c.lineWidth=2.5*(1-p)+.4
          c.beginPath()
          c.moveTo(dx,dy)
          c.lineTo(dx+cos(angle)*size*.2,dy+sin(angle)*size*.16)
          c.stroke()
        }
      }
    }
    c.restore()
  }
}
function spellEffect(a,r,v){
  switch(v.source){
    case 'fireball':
      effectAt(a,'blast',.47,2.38*r)
      break
    case 'storm':
      effectAt(a,'thunder',.24,2*r)
      break
    case 'frost':
    case 'druid':
    case 'priest':{
      const type={frost:'shard',druid:'thorn',priest:'grace'}[v.source]
      const count=opt.Quality==='Low'?6:10
      for(let j=0;j<count;j++){
        effectAt(at(a,j*tau/count,r*.82),type,.44,clamp(r*.7,1.8,3.1),0,j*.006)
      }
      break
    }
    case 'mace':
    case 'spirit':
      effectAt(a,'grace',.33,2.5)
      break
    case 'aura':
      for(let j=0;j<5;j++)effectAt(at(a,j*tau/5+h.t,r*.86),'blast',.26,1.45)
      break
  }
}

const motionRows=['slime','twigling','boar','wolf','goblin','slinger','brute','mossjaw','bogling','toad','wisp','skeleton','fenbrute','miremother','petwolf','fox']
const cycleCache=new Map()
function animateCreature(o,k,x,y,w,flip,h){
 if(o.guardian){
   c.save()
   glow(x,y-w*.43,w*.62,guardians[h.land].color+'68')
   guardianImage(o.wind?1:o.rush>0||o.strike>0?2:0,x,y,w*(1+.024*sin(h.t*4)))
   c.restore();return true
 }
 const index=motionRows.indexOf(k)
 if(index<0)return false
 const t=h?.t||clock,phase=o.phase||0
 const pose=k==="fox"&&!o.running?0:o.freeze>0?1:o.wind?1:o.rush>0||o.flash>0||o.strike>0?3:
 (k==='slime'||k==='toad')?Math.floor(((t*5+phase)%tau)*4/tau):
 [0,1,2,1][Math.floor(t*(k==='wolf'||k==='petwolf'?13:9)+phase)%4]
 const side=Math.max(16,Math.round(w*ratio/4)*4)
 const hue=M[k]?.boss&&currentGate()?bossHues[h.inside]:-1;
 const key=[index,pose,side,flip,hue].join('/');
 let img=cycleCache.get(key)
 if(!img){
   if(cycleCache.size>=200)cycleCache.delete(cycleCache.keys().next().value)
   img=canvas(side,side)
   const ctx=img.getContext('2d')
   if(flip){ctx.translate(side,0);ctx.scale(-1,1)}
   tools(ctx).oval(side*.5,side*.9,side*.35,side*.075,'#1a172b6b')
   if(hue>0)ctx.filter='hue-rotate('+hue+'deg) saturate(1.45)';
   ctx.drawImage(art['pack'+(index>>2)],pose*160,(index%4)*160,160,160,0,0,side,side)
   if(M[k]?.boss&&currentGate()){
     ctx.filter='none';
     ctx.globalCompositeOperation='source-atop';
     ctx.fillStyle=currentGate().color+'55';
     ctx.fillRect(0,0,side,side);
   }
   cycleCache.set(key,img)
 }
 c.drawImage(img,x-side*.5/ratio,y-side*.955/ratio,side/ratio,side/ratio)
 return true
}

const visible=[],marks=[], healthRows=[]
function render() {
  if (title) return landscape();
  if(!trip)return greenScene();
  zoom = (trip?clamp(Math.sqrt(w*H)/30,19,38):clamp(Math.sqrt(w * H) / 25, 22, 45)) * opt.Zoom;
  if(h.ritual)zoom=min(zoom,w/(h.ritual.stage==='fusion'?18:15),H/25)
  let portraitTown=!trip&&w<H, z = zoom, horizontal=portraitTown?z*.81:z,
    v = z / 2,
    cx = w / 2-(trip?lookX*z:0),
    cy = H * (portraitTown?.6:.54)-(trip?lookY*v:0),
    ox = cx - h.x * horizontal,
    oy = cy - h.y * v,
    X = (a) => ox + a.x * horizontal,
    Y = (a) => oy + a.y * v;
  c.save();
  if (shake > 0 && opt.Shake) c.translate(random() * 7 - 3, random() * 7 - 3);
  c.save();
  if(terrain)clipRealm(ox,oy,horizontal,v);
  for (let i = Math.floor(-ox / (horizontal * 12)); i <= (w - ox) / (horizontal * 12); i++)
    for (let j = Math.floor(-oy / (z * 12)); j <= (H - oy) / (z * 12); j++)
      c.drawImage(
        ground(i, j),
        Math.floor(ox + i * horizontal * 12),
        Math.floor(oy + j * z * 12),
        ceil(horizontal * 12) + 2,
        ceil(z * 12) + 2,
      );
  if(terrain){
    c.fillStyle=['#134e393d','#98caff66','#7e389651','#ff882241','#7e052567','#e8af2552','#65aaff39','#65d8bc38','#aa8cda38'][h.inside];
    c.fillRect(0,0,w,H);
  }
  c.restore();
  if(h.journey&&s.b.inn&&!searching()&&!currentGate())drawHeart(ox,oy,z)
  let f = h.journey ? (currentGate() ? .39 : 0) : h.t / map.bossAt,
    night = clamp((f - 0.2) * 1.2, 0, 0.66);
  visible.length=marks.length=healthRows.length=0;
  if(h.ritual)for(const tear of h.ritual.tears){
    if(abs(X(tear)-cx)>w*.45||abs(Y(tear)-cy)>H*.38)marks.push([{...tear,size:1},'#ff949b'])
  }
  if(h.waypoint)marks.push([h.waypoint,"#ffdb6c"])
  if(h.journey&&!h.rescueTrail&&!currentGate())for(const o of world){
    if(o.v&&dist(o,h)<11){
      const goal=objective(o)
      if(goal.icon)marks.push([goal,"#ffdb6c"])
    }
  }
  const goal = questMark(quest, s);
  for (let o of world) {
    let x = X(o),
      y = Y(o),
      k = o.k;
    if (k == "event" && h.t < map.eventAt) continue;
    let col =
      !trip && k == goal
        ? "#ffd045"
        : k == "rescue"
          ? "#85e7ff"
          : k == "altar" && !h.awake && !isSealed()
            ? "#ff9937"
            : k == "event"
              ? "#e498ff"
              : null;
    if(o.cacheIndex!=null&&o.cacheIndex===s.cacheIndex)glow(x,y-z,2.5*z,'#ffd040a8')
    if (col&&(!h.journey||k==="altar"||revealed(o))) marks.push([o, col]);
    if (x < -z * 4 || x > w + z * 4 || y < -20 || y > H + z * 7) continue;
    if (o.fight) oval(x, y, z * 4, v * 4, "#ce81ff36", 3, "#f0adff");
    visible.push(o);
  }
  for (let a of [enemies, pets, drops])
    for (let o of a)
      if (X(o) > -150 && X(o) < w + 150 && Y(o) > -20 && Y(o) < H + 230)
        visible.push(o);
  visible.sort((a, b) => a.y - b.y);
  for (let o of visible) {
    let x = X(o),
      y = Y(o),
      k = o.k,
      m = M[k],
      size = o.size || (m ? (m.boss ? 6 : m.elite ? 4 : 1.55 + m.r) : 1.7);
    if(o.v && k==='rescue'){
      paintRescue(o,x,y,z)
      continue;
    }
    if(k==="rift"||k==="sign"){
      paintRift(o,x,y,z)
      continue
    }
    if(o.rare)glow(x,y-z,z*2,o.res==="rimeglass"?"#81edffe0":"#d0a1ffa0")
    if (o.n) {
      let col =
        k == "xp"
          ? o.n > 8
            ? "#e489ff"
            : "#7afaff"
          : k == "heart"
            ? "#ff799b"
            : "#ffd453";
      y -= 8 + sin(clock * 4 + x) * 3 + max(0, 1 - o.t * 3) * 18;
      path(col, 1.5, x, y - 8, x + 6, y, x, y + 8, x - 6, y);
      oval(x - 1, y - 3, 2, 2, "white");
      continue;
    }
    if (o.run != null && o.run < h.runes) glow(x, y - 24, 40, "#00fff9");
    if(k=='fire'&&night<.1){draw(c,'cold',x,y,3.4*z);continue}
    if(k=='torch'&&night<.1){box(x-2,y-z,4,z,1,'#70412d');box(x-5,y-z,10,7,2,'#474150');continue}
    if(k.startsWith('tree')){
      if(k=='tree0')k=['tree0','tree4','tree5'][o.id%3]
      if(k=='tree2'&&o.id%3==1)k='tree6'
      if(k=='tree3'&&o.id%2)k='tree7'
    }
    if(k=='plant')k=o.item
    if(trip&&k.startsWith('tree'))size*=.80
    if(m&&!m.elite&&!m.boss)size*=.92
    if(k=='gate')glow(x,y-size*z*.39,z*3,'#36fff5ad')
    if(m&&o.freeze<=0){
      if(m.ai==='hop')y-=max(0,sin(h.t*5+o.phase))*z*.58
      else if(m.fly)y-=z*(.36+.18*sin(clock*4+o.phase))
      else if(!o.wind)y-=abs(sin(h.t*8+o.phase))*z*.09
    }
    if (
      (k.startsWith("tree") || B[k] || k == "wall") &&
      abs(x - cx) < size * z * 0.42 &&
      y > cy &&
      y - cy < size * z * 0.76
    )
      c.globalAlpha = 0.39;
    if(trip&&k.startsWith('tree')&&(enemies.length>50||enemies.some(e=>abs(e.x-o.x)<size*.39&&e.y<o.y&&o.y-e.y<size*1.6)))c.globalAlpha=.49
    if(m&&o.flash>0){
      const shift=z*.26*sin(Math.PI*o.flash/.085)/(m.heavy||1)
      x+=cos(o.recoilAngle)*shift
      y+=sin(o.recoilAngle)*shift*.5-shift*.42
      c.globalAlpha=.84
    }
    if (o.built && clock - o.built < 0.6)
      size *= 0.4 + 0.6 * Math.sin((clock - o.built) * 2.62);
    if (m && o.wind) y -= 7 * (1 - o.wind / o.duration);
    if(m&&o.hp>0&&!m.boss&&(m.elite||o.hp<o.maxHp||dist(h,o)<7))healthRows.push(o)
    const mirror=m?o.x>h.x:(k==="fox"||!o.size)&&o.faceLeft
    if(!animateCreature(o,k,x,y,size*z,mirror,h)){
    if(mirror){c.save();c.translate(2*x,0);c.scale(-1,1)}
    actor(
      c,
      o.vill
        ? o.vill
        : k == "event"
          ? ["camp", "chest", "arne"][s.stats.trips % 3]
          : k,
      x,
      y,
      size * z,
      B[k]
        ? s.b[k]
        : k == "rune"
          ? Number(o.run < h.runes)
          : o.item
            ? o.id % 3
            : 0, ratio,
    );
    c.globalAlpha = 1;
    if(mirror)c.restore();}
    c.globalAlpha=1;
    if(o.flash>0){
      const r=1-o.flash/.085
      c.fillStyle='#fff2bc'
      for(let i=0;i<5;i++){
        const a=i*1.257+o.phase
        c.fillRect(x+cos(a)*r*17,y-z+sin(a)*r*17,3,3)
      }
    }
    if(o.freeze>0){
      const cageSize=min(size*z*.88,z*3.5)
      c.globalAlpha=.83
      weaponSprite(o.bound?4:3,x-cageSize*.5,y-cageSize*.91,cageSize)
      c.globalAlpha=1
    }
    if ((B[k] || k == "gate" || o.vill || k == "elder" || k == "event")&&x>32&&x<w-32&&y-size*z*.97>122)
      label(
        x,
        y - size * z * 0.97,
        B[k]?.name ||
          V[o.vill]?.name ||
          (k == "gate" ? "World map" : k == "event" ? eventName() : "Elder"),
      );
  }
  if (night) {
    box(0, 0, w, H, 0, f >= 1 ? "#500d396e" : "rgba(26,20,86," + night + ")");
    for (let o of visible)
      if (o.k == "torch") glow(X(o), Y(o), z * 3.5, "#ff9b3988");
    for (let i = 0; i < 45; i++)
      oval(
        (i * 337 + clock * 9) % w,
        ((i * 511) % H) + 10 * sin(i + clock),
        2,
        2,
        "#ffe98cb3",
      );
  }
  for (let e of enemies)
    if (e.wind) {
      let r = 1 - e.wind / e.duration;
      if (["charge", "spit", "ranged"].includes(e.move)) {
        c.save();
        c.translate(X(e), Y(e));
        c.scale(1, 0.5);
        let fan = e.move == "spit" ? 2 : 0;
        for (let j = -fan; j <= fan; j++) {
          c.save();
          c.rotate(e.a + j * 0.25);
          let width = e.move == "charge" ? z * 1.7 : 9,
            length = e.move == "charge" ? 10.2 : 15;
          box(0, -width / 2, length * z, width, 3, "#ff3b2f55", 2, "#ff3b2f");
          box(0, -width / 2, length * z * r, width, 3, "#ff3b2fa8");
          c.restore();
        }
        c.restore();
      } else {
        let x = X(e.target),
          y = Y(e.target),
          d = e.radius * z;
        oval(x, y, d, d / 2, "#ff3b2f44", 3, "#ff3b2f");
        oval(x, y, d * r, (d * r) / 2, "#ff3b2f9a");
      }
    }
  healthRows.sort((a,b)=>(M[b.k].elite||0)-(M[a.k].elite||0)||a.hp/a.maxHp-b.hp/b.maxHp)
  const occupied=new Set()
  for(const e of healthRows){
    const m=M[e.k], x=X(e),y=Y(e)-z*(m.elite?4:(1.55+m.r)*.92)-4
    const cell=round(x/36)+round(y/13)*1024
    if(occupied.has(cell)||abs(x-cx)<z*1.6&&abs(y-cy+z*2.75)<20)continue
    occupied.add(cell)
    if(e.mod){c.save();c.textAlign='center';c.font='bold 13px Georgia';c.fillStyle='#ffe188';c.strokeStyle='#261008';c.lineWidth=3;c.strokeText(e.mod,x,y-6);c.fillText(e.mod,x,y-6);c.restore()}
    bar(x,y,m.elite?49:clamp(z*1.12,21,37),e.hp/e.maxHp,m.elite?'#ffbf5d':'#f0646d')
  }
  paintGrowth(X,Y,z);paintCombat(X,Y,z)
  for(const shot of shots)paintShot(shot,X(shot),Y(shot),z)
  if (h.weapons?.shield) {
    let b = weapon("shield");
    for (let i = 0; i < b.count; i++) {
      let o = at(h, clock * b.speed + (tau * i) / b.count, b.range);
      oval(X(o), Y(o) - 12, 9, 13, "#4e6897", 3, "#ffda69");
    }
  }
  oval(cx,cy,z*1.06,v*.9,"#ffd64422",2,"#ffe089")
  if(h.horn>0)drawReturnGate(cx,cy,z);
  if(h.wardUntil>h.t||h.rageUntil>h.t)glow(cx,cy-z,z*2,h.wardUntil>h.t?'#68daffac':'#ff732baa');
  c.save();
  if(h.horn>0)c.globalAlpha=min(1,h.horn*2);
  heroPose(cx,cy,z);
  c.restore();
  for (let o of effects) {
    c.globalAlpha = max(0, o.t / o.max);
    if (o.text)
      label(
        X(o),
        Y(o) - 2 * z - 50 * (1 - c.globalAlpha),
        o.text,
        o.col,
        15 * opt.Numbers,
      );
    else
      oval(
        X(o),
        Y(o),
        o.r * z * (1 - c.globalAlpha),
        o.r * v * (1 - c.globalAlpha),
        null,
        2.5,
        o.col,
      );
  }
  c.globalAlpha = 1;
  for (let [o, col] of marks) {
    let x = X(o) - cx,
      y = Y(o) - cy - o.size * z * 0.92,
      r = min(
        1,
        (cx - 23) / abs(x),
        (cy - 149) / abs(y),
        (H - cy - 120) / abs(y),
      );
    x = cx + x * r;
    y = cy + y * r + sin(clock * 4) * 4;
    path(col, 2, x, y - 12, x + 10, y, x, y + 12, x - 10, y);
    oval(x - 2, y - 3, 3, 3, "#fff8bc");
  }
  if (pad) {
    oval(pad.x, pad.y, 44, 44, "#23173155", 2, "#ffffffaa");
    let a = atan2(pad.dy, pad.dx);
    oval(pad.x + cos(a) * 29, pad.y + sin(a) * 29, 19, 19, "#fff9");
  }
  if(h.land==='pass'){
    const flakes=opt.Quality==='Low'?22:66;
    for(let i=0;i<flakes;i++){
      const drift=clock*(12+i%9)+sin(clock+i)*12;
      const x=(i*137+drift+w)%w;
      const y=(i*89+clock*(24+i%21))%H;
      oval(x,y,1+i%3*.38,1.2,'#f6ffffbc');
    }
  }
  actionMeter(cx,cy,z)
  c.restore();
}
let last = 0,
  uiTime = 0,
  slow = 0;
function frame(ms) {
  if(hud.inert!==!!ui.firstChild)hud.inert=!!ui.firstChild;
  let dt = last ? clamp((ms-last)/1000,0,.15) : 0;
  if(opt.Quality==="Auto"&&!title&&!ui.firstChild&&ratio>.75){
    slow=clamp(slow+(dt>.024?1:-.12),0,9)
    if(slow>=9){
      slow=0;ratio=max(.75,ratio*.82)
      $("scene").width=w*ratio;$("scene").height=H*ratio
      c.setTransform(ratio,0,0,ratio,0,0);sky=null
    }
  }
  last = ms;
  clock += dt;
  shake -= dt;
  if (!title && !ui.firstChild && !document.hidden){
    const steps=ceil(dt*55)
    for(let i=0;i<steps&&!ui.firstChild;i++)step(dt/steps)
  }
  craftInput?.tick()
  if (clock > uiTime) {
    uiTime = clock + 0.1;
    if (!title && $("top") && !ui.firstChild) updateHud();
    if (!title && !trip && s.b.inn) {
      if($('arrival'))$('arrival').textContent=max(0,ceil((s.last+25000-Date.now())/1000))+'s'
      let count = s.guests.length;
      guests();
      if (
        count != s.guests.length &&
        ui.querySelector(".chamber.inn")
      )
        hall("inn");
    }
    if(ui.querySelector(".nursery")) refreshBeds();
    for (let el of ui.querySelectorAll("progress"))
      el.value =
        (Date.now() - el.dataset.start) / (el.dataset.end - el.dataset.start);
  }
  for (let i = effects.length - 1; i >= 0; i--)
    if ((effects[i].t -= dt) <= 0) effects.splice(i, 1);
  render();
  requestAnimationFrame(frame);
}
addEventListener("resize", resize);
resize();
for(const name of ['craftAtlas','implements','seasons','rescueKit','derelict','sacred'])document.documentElement.style.setProperty('--'+name,'url('+art[name].src+')')
const paper=canvas(610,610)
paper.getContext('2d').drawImage(art.craftAtlas,7,7,610,610,0,0,610,610)
document.documentElement.style.setProperty('--paper','url('+paper.toDataURL()+')')
document.documentElement.style.setProperty('--town','url('+art.town.src+')')
document.documentElement.style.setProperty('--realms','url('+art.realms.src+')')
document.documentElement.style.setProperty('--food','url('+art.provisions.src+')')
home();
requestAnimationFrame(frame);
if (
  /iPhone|iPad/.test(navigator.userAgent) &&
  !navigator.standalone &&
  !read("guide")
) {
  say("Safari · Share → Add to Home Screen");
  write("guide", true);
}
if ("serviceWorker" in navigator && location.protocol != "file:")
  navigator.serviceWorker.register("./sw.js").catch(() => {});

window.hh = {
  stress(n = 150) {
    if (trip) ring("slime", Math.min(n, 190));
  },
  give(k, n = 1) {
    if (!s || !ITEMS[k]) return;
    add(s.items, k, n);
    check();
  },
  game: {
    get wilds() {
      return trip;
    },
    startWilds(k = "forest") {
      if (s && MAPS[k]) start(k, []);
    },
    get village() {
      return s;
    },
  },
};
if (/Android/.test(navigator.userAgent)) {
  const arm = () => history.pushState({ game: true }, "", location.href);
  arm();
  addEventListener("popstate", () => {
    if (!title || back) {
      if (ui.firstChild) back?.();
      else pause();
      arm();
    }
  });
}

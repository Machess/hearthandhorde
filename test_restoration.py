from pathlib import Path
from subprocess import run
import tempfile
from sys import executable
run([executable,'bundle.py'],check=True)
src=Path('Hearth-and-Horde-v0.26.0.html').read_text().split('<script type=module>')[1].split('</script>')[0]
tmp=tempfile.TemporaryDirectory()
test=Path(tmp.name)/'game.mjs'
head="""
const context=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:20}),drawImage(image){if(!image)throw Error('missing texture')}},{get:(o,k)=>o[k]??(()=>context)});
const fake=()=>({getContext:()=>context,style:{setProperty(){}},dataset:{},matches:()=>false,querySelector:fake,querySelectorAll:()=>[],classList:{add(){},remove(){},toggle(){},contains(){return false}},insertAdjacentHTML(){},firstChild:{style:{}},toDataURL:()=>'data:',width:220,height:220});
const elements={};
const document={createElement:fake,getElementById:id=>elements[id]??=fake(),addEventListener(){},documentElement:fake()};
const window={},localStorage={},navigator={},addEventListener=()=>{},Image=class {width=1248;decode(){return Promise.resolve()}};
"""
test.write_text(head+src[:src.index('addEventListener("resize"')]+"""
w=390;H=844;ratio=1;choose();actions[1]();
import assert from 'node:assert/strict';
Object.defineProperty(ui,'firstChild',{get(){return this.innerHTML?fake():null}})
render();updateHud()
assert.equal(s.q,0)
start('forest',[])
for(const o of world.filter(o=>o.trail)){
 h.x=o.x;h.y=o.y
 for(let n=0;n<90&&!ui.firstChild;n++)step(.016)
 if(ui.firstChild)break
}
assert(ui.innerHTML.includes('Find Marta'))
actions[0]()
h.x=-21;h.y=6
for(let i=0;i<200;i++)step(.016)
assert(!h.free.includes('marta'))
h.x=-16;h.y=5
for(let i=0;i<45;i++)step(.016)
save();resume()
assert.equal(h.rescues.marta.step,1)
h.x=-21;h.y=6
for(let n=0;n<205&&!ui.firstChild;n++)step(.016)
assert(ui.innerHTML.includes('Blow horn'))
actions[1]();step(.016);assert(!ui.firstChild)
horn();held.d=1;step(.016);assert(!h.horn);held={}
console.log('Supplies first, rescue, keep exploring, horn cancellation passed')
choose();actions[1]()

hall('forge');assert(ui.innerHTML.includes('Rescue'))
prepare('forest');assert(!ui.innerHTML.includes('Portal ranks'))
actions[1]();render();updateHud();assert(!world.some(o=>o.k==='rift'))
assert.equal(h.waypoint.x,-16)
for(let j=0;j<14&&!ui.firstChild;j++){
 let o=h.waypoint
 if(!o)break;
 h.x=o.x;h.y=o.y;render();updateHud()
 for(let frame=0;frame<230&&!ui.firstChild;frame++)step(.016)
 save()
 if(!ui.firstChild)resume()
}
console.log(h.free,h.loot,h.waypoint,ui.innerHTML.slice(0,100))
assert(h.free.includes('marta'))
assert(ui.innerHTML.includes('Blow horn'))
actions[0]();assert.equal(h.horn,3)
for(let n=0;n<190&&!ui.firstChild;n++)step(.016)
assert(!trip);actions[0]();assert.equal(s.q,3)
hall('inn');actions[1]();assert(s.b.inn);assert.equal(s.hero,'wanderer');assert(ui.innerHTML.includes('lost weapons'));assert.equal(gatesFor('forest').length,0)
function recoverWeapons(choice){
  prepare('forest');actions[1]()
  assert.equal(h.companion,null)
  assert.deepEqual(h.weapons,{stick:1})
  for(const [i,site] of weaponCamps.entries()){
    assert.equal(s.cacheIndex,i)
    assert.equal(h.waypoint.x,site.x)
    Object.assign(h,{x:site.x,y:site.y})
    const guards=enemies.filter(e=>e.camp?.cacheIndex===i)
    assert.equal(guards.length,site.guards.length)
    for(let j=0;j<90;j++)collect(.02)
    assert.equal(s.cacheIndex,i)
    for(const e of guards)hit(e,{dmg:2000})
    for(let j=0;j<80;j++)collect(.02)
    assert.equal(s.cacheIndex,i+1)
    save();resume();render();updateHud()
    if(i===0){
      finish(true);resume();start('forest',[])
      assert.equal(s.cacheIndex,1)
      assert(!enemies.some(e=>e.camp?.cacheIndex===0))
    }
  }
  finish(false);resume();assert(ui.innerHTML.includes('Choose your weapon'))
  actions[choice]()
  assert.equal(s.hero,choice===0?'warrior':'ranger')
  assert.equal(gatesFor('forest').length,3)
  assert(!searching())
}
recoverWeapons(0)
assert(!s.heroes.ranger)
start('forest',[])
enemies=[];h.hp=50;h.stats.crit=0
const front=spawn('boar',0,1),rear=spawn('boar',Math.PI,1)
front.hp=rear.hp=300
for(let i=0;i<3;i++)meleeSwing(weapon('sword'),0)
assert.equal(h.hp,53);assert(rear.hp<300)
h.counterUntil=h.t+2
const hp=rear.hp
meleeSwing(weapon('sword'),Math.PI)
assert(hp-rear.hp>20)
finish(false);resume()
console.log('Guarded caches, defeat checkpoint, return, Warrior sweep and counter passed')
assert(can(D.skewer.cost))
hall('inn');actions[0]();actions[1]();clock+=.72;craftInput.tick();craftInput.key()
assert.equal(s.pantry[0].k,'skewer')
actions[0]();actions[1]();assert.equal(s.stats.fed,1)
console.log('Rescue, reload, harvest, pause, horn, Inn and first order passed')
s.items={wood:80,stone:60,herb:15,berry:12,jelly:12,mushroom:12}
s.b.forge=1;check();assert(s.heroes.ranger);alchemist();actions[1]();assert(s.alchemyBuilt)
render()
for(const id of keys(elixirs)){
 alchemist(id);actions[5]();
 const resources=JSON.stringify(s.items)
 actions[2]()
 assert.equal(JSON.stringify(s.items),resources)
 for(const [k,n] of entries(elixirs[id].cost)){
  for(let a=0;a<n;a++)actions[2+['berry','herb','jelly','mushroom'].indexOf(k)]()
 }
 for(let a=0;a<3;a++)actions[a+2]()
 assert.equal(s.belt,id);assert.equal(s.elixirs[id],1)
 assert(ui.innerHTML.includes('bottled'))
 start('forest',[]);h.hp=2;drink();drink();assert.equal(s.elixirs[id],0);assert.equal(h.belt,null);
 if(id==='healing')assert(h.hp>2);
 if(id==='rage')assert(h.rageUntil===12);
 if(id==='ward'){h.inv=0;hurt({x:0,y:3},20);assert.equal(h.hp,2)}
 resume();assert.equal(h.belt,null);trip=null;save();resume()
}
console.log('Brew, pack, use and reload passed')
craft(keys(D)[0]);clock+=.75;craftInput.tick();craftInput.key();assert.equal(s.pantry.length,1)
const itemKey=keys(GEAR)[0]
craft(itemKey)
for(let j=0;j<3;j++){
 clock+=.72*(1.65-j*.15);craftInput.tick();craftInput.key();await new Promise(r=>setTimeout(r,460))
}
assert.equal(s.gear[GEAR[itemKey].slot].q,2)
console.log('Meal, three timed strikes, Masterwork gear passed')
s.legacyRoads={fen:true,pass:true};s.bosses=['mossjaw','miremother'];s.b={forge:3,garden:1,inn:1,tower:1};
s.heroes[s.hero].lv=6;
for(const land of keys(MAPS)){
 prepare(land);start(land,[]);
 render();updateHud();
 for(const o of world.filter(o=>o.v)){h.x=o.x;h.y=o.y;render()}
 for(const i of gatesFor(land)){
  h.x=portals[i].x;h.y=portals[i].y;crossGate(i);
  render();h.x=0;h.y=-22;wake();h.horn=1;attack(.01);render();updateHud();crossGate(null);
 }
 trip=null;
}
console.log('All realm/hero/portal draw calls passed')
for(const [key,scene] of entries(rescueScenes)){
 const land=MAPS.forest.villagers.includes(key)?'forest':'fen'
 s.rescued=MAPS[land].villagers.filter(v=>v!==key)
 start(land,[])
 for(let i=0;i<scene.steps.length;i++){
   let o=world.find(o=>o.v===key)
   assert(o)
   assert.equal(rescueState(o).step,i)
   if(scene.wagon&&!i){
     const initial=o.x
     collect(.1)
     assert.notEqual(o.x,initial)
   }
   let target=objective(o)
   assert(onLand(target.x,target.y))
   h.x=target.x;h.y=target.y;render()
   for(let frame=0;frame<120&&!o.done&&rescueState(o).step===i;frame++)collect(.016)
   save();resume()
 }
 assert.deepEqual(h.free,[key])
 assert(!world.some(o=>o.v===key))
 trip=null
}
console.log('All eight rescues, movement, key requirement and reload passed')
save();resume()
for(const stage of [1,2,3,4]){
 s.town.level=stage;render();updateHud();townHub()
 assert(ui.innerHTML.includes('stage'+stage))
 clear()
 for(const id of ['lot-tower','lot-forge','chemist','town']){
   $(id).onpointerdown();assert.equal(selectedPlot,id);render()
 }
}
console.log('Four guide views and focus controls passed')
choose();actions[1]();render()
assert.equal($('lot-tower').firstChild.textContent,'Wizard Tower')
assert.equal($('lot-garden').firstChild.textContent,'Garden')
visitRoad(0);assert.equal(district,1);clear()
s.b.inn=s.b.forge=s.b.garden=1;s.rescued=['marta','brom'];check()
assert.equal(s.town.level,3)
visitRoad(2);assert.equal(district,1);clear()
function swipe(delta){
 beginSwipe({button:0,pointerId:1,clientX:185,clientY:110})
 endSwipe({pointerId:1,clientX:185+delta,clientY:119})
 clock+=1;render()
}
swipe(90);assert.equal(district,0)
shopDoor(0);actions[1]();assert(!s.town.restored[0]);clear()
s.items={wood:200,stone:200,heartwood:20,hide:20,gold:200}
for(const index of [0,2]){
 if(index===2){
   swipe(-95);assert.equal(district,1)
   s.b.tower=1;s.town.trophies=[0];check()
   assert(ui.innerHTML.includes('Profession unlocked'));actions[0]();swipe(-95);assert.equal(district,2)
 }
 for(const i of plotsByRoad[index]){
   $('shop'+i).onclick();assert(ui.innerHTML.includes('Restore'))
   actions[1]();assert(s.town.restored[i])
   render()
   shopDoor(i);assert(ui.innerHTML.includes('roomPainting'))
   actions[1]();assert(ui.innerHTML.includes(localShops[i].name))
   actions[0]();assert(ui.innerHTML.includes('roomPainting'));clear()
 }
}
save();resume()
assert(s.town.restored.every(Boolean))
assert.equal(district,1)
delete s.town.restored
settle();assert(s.town.restored.every(Boolean))
console.log('Road locks, swipe navigation, all six rebuilds, interiors, activity links and migration passed')
choose();actions[1]();s.b.inn=1;s.rescued=['marta'];s.q=4;s.bosses=['mossjaw','miremother'];s.heroes[s.hero].lv=6
assert(travelLocks('fen').length);assert(travelLocks('pass').length)
for(const land of realmOrder){
 assert(!travelLocks(land).length)
 start(land,[]);h.god=true;h.xp=-1e6
 const def=guardians[land],before=heroStats(s.gear)
 render();heartMenu();assert(!ui.innerHTML.includes('Begin ritual'));clear()
 for(const id of gatesFor(land)){
   Object.assign(h,{x:portals[id].x,y:portals[id].y});crossGate(id);wake()
   hit(enemies.find(o=>M[o.k].boss),{dmg:1e6})
   crossGate(null);assert(litStones(land).includes(id))
 }
 Object.assign(h,{x:0,y:0});heartMenu();assert(ui.innerHTML.includes('Begin ritual'));actions[1]()
 assert.equal(h.ritual.stage,'waves')
 const stages=new Set()
 for(let frame=0;frame<3650;frame++){
   step(.05);stages.add(h.ritual.wave)
   if(frame%220===0){render();updateHud()}
   if(frame===1700){
     const count=enemies.length,time=h.ritual.time
     save();resume();assert.equal(enemies.length,count);assert.equal(h.ritual.time,time)
   }
   if(h.ritual.stage==='fusion')break
 }
 assert.equal(stages.size,6);assert.equal(h.ritual.stage,'fusion')
 assert(regionLog(land).checkpoint)
 for(let i=0;i<210;i++){step(.05);if(i%10===0)render()}
 assert.equal(h.ritual.stage,'guardian')
 save();resume();assert(enemies.some(e=>e.guardian));render()
 if(land==='forest'){
   h.god=false;h.hp=0;step(.03);assert(!trip);assert(regionLog(land).checkpoint)
   resume();start(land,[]);beginRitual(true);assert.equal(h.ritual.stage,'guardian')
   h.god=true;h.xp=-1e6
 }
 const guardian=enemies.find(e=>e.guardian)
 for(let n=1;n<=3;n++){
   guardian.hp=def.hp*(1.01-(n-1)*.37)
   for(let f=0;f<125;f++){step(.05);if(f%30===0)render()}
   assert.equal(h.ritual.phase,n)
 }
 const bank=s.items.gold
 hit(guardian,{dmg:1e6});assert(regionLog(land).restored)
 assert.equal(s.items.gold,bank+map.danger*250)
 save();resume()
 for(let f=0;f<90&&h.ritual;f++){step(.05);if(f%20===0)render()}
 assert(!h.ritual);assert(ui.innerHTML.includes('Legendary chest'))
 if(land==='forest'){
   const blessed=heroStats(s.gear).hp
   regionLog(land).restored=false
   assert.equal(blessed,heroStats(s.gear).hp*1.1)
   regionLog(land).restored=true
 }
 if(land==='fen')assert.equal(heroStats(s.gear).gather,before.gather+.1)
 actions[0]();assert(!trip);resume();assert(growthScene)
 clock+=3;render();assert(!regionLog(land).homecoming);assert(ui.innerHTML.includes(def.branch))
 clear();resume();assert(!growthScene)
 start(land,[]);beginRitual(true)
 const prior=s.items.gold;hit(enemies.find(e=>e.guardian),{dmg:1e6})
 assert.equal(s.items.gold,prior);assert(!regionLog(land).homecoming)
 finish(false);resume()
 console.log(land,'six waves, fusion, phases, save, bloom, homecoming, replay passed')
}


for(const [idx,sex] of [[1,'male'],[2,'female']]){
 choose();actions[idx]()
 assert.equal(s.sex,sex);assert.equal(s.hero,'wanderer')
 start('forest',[],'gather')
 assert.deepEqual(h.weapons,{stick:1})
 assert.equal(h.hp,75);attack(.01);assert.equal(pets.length,0)
 const foe=spawn('slime',0,1)
 for(let n=0;n<2;n++)hit(foe,weapon('stick'))
 assert.equal(foe.hp,3)
 hit(foe,weapon('stick'));assert.equal(h.kills,1)
 assert(s.growth.hp||s.growth.atk)
 const previous=JSON.stringify(s.growth)
 finish(true);resume();assert.equal(JSON.stringify(s.growth),previous)
 s.items.wood=20;s.items.stone=8;s.rescued=['marta'];check();hall('inn');actions[1]()
 recoverWeapons(1)
 assert.equal(s.hero,'ranger');assert.equal(s.sex,sex)
 assert(!s.heroes.warrior)
 start('forest',[]);assert.deepEqual(h.weapons,{bow:1})
 enemies=[];pets=[];h.companion=null;h.stats.crit=0;h.weapons.bow=4
 const close=spawn('boar',0,1.5)
 close.hp=200
 attack(.01)
 assert.equal(shots.length,3)
 assert.equal(new Set(shots.map(b=>b.seen)).size,1)
 for(let f=0;f<20;f++)attack(.01)
 assert(Math.abs(200-close.hp-(weapon('bow').dmg+s.growth.atk)*.7*(1+h.stats.might))<.001)
 for(let i=0;i<10;i++)hit(spawn('slime',0,1),{dmg:1000})
 assert(s.growth.lv>1&&s.growth.hp>0&&s.growth.atk>0)
 const fresh={...s.growth}
 save();resume();assert.deepEqual(s.growth,fresh)
 trip=null;delete s.sex;delete s.growth;s.heroes.ranger.lv=9;save();resume()
 assert.equal(s.growth.lv,9);assert.equal(s.hero,'ranger')
}
console.log('Both origins, three-hit slime, no pet, growth on death, Ranger, reload and legacy migration passed')
process.exit(0)
""")

run(['node',str(test)],check=True)
tmp.cleanup()

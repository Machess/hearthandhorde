// Separate practice build only. Start each trial with a new village in its own save slot.
function trialMenu(){
 sheet('Ritual trials',()=>sub('Choose a realm. Your campaign save stays separate. Each trial starts fresh.')+
 realmOrder.map(k=>btn(MAPS[k].name+sub(guardians[k].name),()=>trialChoice(k))).join(''),home)
}
function trialChoice(k){
 sheet(MAPS[k].name,()=>realmBanner(k)+row('You have a level 12 Warrior, a trained wolf and one healing potion. Move to dodge. Attacks are automatic.')+
 btn('Survive all six waves · 3:00',()=>trialStart(k,false),'gold')+
 btn('Jump to the Convergence',()=>trialStart(k,true)),trialMenu)
}
function trialStart(k,skip){
 choose();actions[1]()
 s.legacyRoads={fen:true,pass:true}
 s.hero='warrior';s.heroes.warrior={lv:12,xp:0};s.growth.lv=s.growth.best={forest:16,fen:28,pass:42}[k];s.growth.hp=s.growth.lv*5;s.growth.atk=s.growth.lv*.5;s.stats.trips=2;s.q=18
 s.b={inn:3,forge:3,tower:2,garden:2}
 s.rescued=['marta','brom','ivy','liv']
 s.gear={edge:{k:'edge3',q:2},armor:{k:'armor3',q:2}}
 s.town.pet='petwolf';s.town.friends.petwolf=5
 s.elixirs={healing:1};s.belt='healing';s.alchemyBuilt=true
 for(const id of realmOrder){
   const log=regionLog(id)
   log.closed=regionalGates[id].slice();log.found=log.closed.slice()
   s.town.trophies.push(...log.closed)
   if(id===k)break
   log.restored=true;log.checkpoint=true
 }
 s.town.restored=localShops.map(()=>true)
 start(k,[],'scout')
 h.weapons={sword:4,shield:3,bolt:4}
 if(skip){h.weapons.storm=4;h.weapons.frost=3;h.lv=13}
 beginRitual(false)
 if(skip){h.ritual.time=180;ritualTick(0)}
 save();updateHud()
}

// Permanent growth is shared across professions. Expedition levels buy temporary gifts.
export const gateLevels=[4,8,13,17,21,25,29,33,38]
export const guardianLevels=[16,28,42]
const lands=[
 ['Whispering Meadow','Birchwood Trail','Goblin Border','Ancient Forest','Cursed Ruins'],
 ['Reed Landing','Mossy Crossing','Drowned Path','Wisp Hollow','Sunken Walls'],
 ['Pine Landing','Snowline','Wolf Ridge','Ice Shelf','Frozen Cairns']
]
export function districtThreat(p,danger){
 const radius=Math.hypot(p.x,p.y)
 const tier=radius<16?0:radius<30?1:radius<43?2:radius<56?3:4
 return {tier,name:lands[danger-1][tier],level:[0,16,28][danger-1]+[1,3,6,9,12][tier]}
}
export const growthNeed=lv=>12+lv*3
export function growthFactor(g,level){
 const diff=g.best-level
 return diff>=12?.05:diff>=8?.25:diff>=4?.6:diff<=-7?1.5:diff<=-3?1.25:1
}
export function grow(g,level,weight,bossKey,random,pace=1){
 const first=bossKey&&!g.claims[bossKey]
 if(first)g.claims[bossKey]=true
 const rate=first?1:growthFactor(g,level)*pace
 const life=g.streak>=3?false:g.streak<=-3?true:random()<.5
 g.streak=life?Math.max(0,g.streak||0)+1:Math.min(0,g.streak||0)-1
 const amount=(first?weight:bossKey?4:weight)*rate
 const hp=first||life?amount:0, atk=first||!life?amount/10:0
 const fixed=n=>Math.round(n*1e6)/1e6
 g.hp=fixed(g.hp+hp)
 g.atk=fixed(g.atk+atk)
 g.xp=fixed(g.xp+rate*(first?weight*4:weight>=4?12:weight>=1.5?7:weight>=.8?5:3))
 while(g.xp>=growthNeed(g.lv)){g.xp=fixed(g.xp-growthNeed(g.lv));g.lv++}
 g.best=Math.max(g.best,g.lv)
 return {hp,atk}
}

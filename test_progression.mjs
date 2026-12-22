import assert from 'node:assert/strict'
import {grow,growthFactor,districtThreat,gateLevels} from './www/progression.js'
const g={xp:0,lv:1,hp:0,atk:0,best:1,claims:{}}
const r=()=>0
for(let n=0;n<100;n++){
 const {hp,atk}=grow(g,1,.8,null,r)
 assert(hp>0!==atk>0)
 assert(Math.abs(g.streak)<=3)
}
assert(g.lv>1&&g.atk>0&&g.hp>0)
assert.equal(growthFactor({best:14},1),.05)
assert.equal(growthFactor({best:4},4),1)
assert.equal(growthFactor({best:4},12),1.5)
assert.deepEqual(grow(g,1,8,'gate0',r),{hp:8,atk:.8})
const repeated=grow(g,1,8,'gate0',r)
assert(!repeated.hp||!repeated.atk)
for(let i=1;i<=3;i++){
 const levels=[0,17,32,45,60].map(x=>districtThreat({x,y:0},i).level)
 assert(levels.every((l,k)=>k===0||l>levels[k-1]))
}
assert.equal(gateLevels.length,9)
console.log('Growth, streak guard, farming penalties, boss claims and area levels passed')

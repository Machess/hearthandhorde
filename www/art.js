import { CLASSES, MONSTERS, BUILDINGS } from "./data.js";
export const tau = 2 * Math.PI,
  rand = (seed) => () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
export const canvas = (w, h) =>
  Object.assign(document.createElement("canvas"), { width: w, height: h });
const cache = {},
  ink = "#231529",
  gold = "#ffd270";
export function tools(c) {
  c.lineJoin = c.lineCap = "round";
  function fill(f, l = 0, s = ink) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (l) {
      c.lineWidth = l;
      c.strokeStyle = s;
      c.stroke();
    }
  }
  function oval(x, y, w, h, ...a) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    fill(...a);
  }
  function path(f, l, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    fill(f, l);
  }
  function box(x, y, w, h, r, ...a) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(...a);
  }
  function grad(y, h, ...cols) {
    let g = c.createLinearGradient(0, y, 0, y + h);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    return g;
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  return { oval, path, box, grad, glow };
}
const sheets={
 heroes:"warrior ranger wizard druid priest elder fox petwolf bear imp spirit boneguard marta brom ivy arne",
 trees:"tree0 tree1 tree2 tree3 tree4 tree5 tree6 tree7 rock iron berry herb mushroom glowcap flowers torch",
 houses:"inn forge garden tower inn0 forge0 garden0 tower0 gate wall cold fire chest cage rune altar",
 foes:"slime twigling boar wolf goblin slinger brute mossjaw bogling toad wisp skeleton fenbrute miremother briar camp",
 icons:"gold wood sword bow axe shield bolt mace heart fireball frost storm boots charm armor roast"
}
export const art={}
const storyFrames={}
await Promise.all([...Object.keys(sheets),...Object.keys(CLASSES),'rangerM','radiance','arsenal','skeld','yggdrasil','town','guardians','treeArch','sacred','districts','shopfronts','derelict','seasons','rescueKit','workshop','implements','craftAtlas','realms','brews','atlas','rifts','upgrades','larder','glass','study','hearth','provisions','tavern','smithy','valley','stead','pack0','pack1','pack2','pack3','grass','paving','title'].map(async name=>{
 const image=new Image()
 image.src=globalThis.storyData?.[name]||'art/'+name+'.webp'
 await image.decode()
 art[name]=image
 if(!sheets[name])return
 const side=image.width/4
 sheets[name].split(' ').forEach((key,i)=>{
 const frame=canvas(312,312),ctx=frame.getContext('2d')
 ctx.drawImage(image,Math.round(i%4*side)+1,Math.round(Math.floor(i/4)*side)+1,311,311,0,0,312,312)
 storyFrames[key]=frame
 })
}))
const frameRows=[0,361,785,1254];
['healing','rage','ward','stall','odo','ulf','sten','liv','arne'].forEach((key,index)=>{
  const row=Math.floor(index/3),height=frameRows[row+1]-frameRows[row];
  const frame=canvas(312,312);
  const scale=308/Math.max(418,height);
  frame.getContext('2d').drawImage(art.brews,index%3*418,frameRows[row],418,height,
    (312-418*scale)/2,312-height*scale,418*scale,height*scale);
  storyFrames[key]=frame;
});
const alias={fish:'roast',rimeglass:'glowcap',stone:'rock',bogiron:'iron',bark:'wood',heartwood:'wood',meat:'roast',scrap:'iron',bone:'boneguard',essence:'wisp',hide:'bear',jelly:'slime',fang:'wolf',tusk:'boar',crown:'miremother',toadleg:'toad',sunroot:'flowers',pepper:'berry',moonpetal:'glowcap',post:'torch',plant:'herb'}
export function sprite(k,n=0){
 if(BUILDINGS[k]&&!n)k+='0'
 let base=storyFrames[alias[k]||k]||storyFrames.charm
 if(!n||(!CLASSES[k]&&!BUILDINGS[k]))return base
 let id=k+n
 if(cache[id])return cache[id]
 let a=cache[id]=canvas(312,312),ctx=a.getContext('2d')
 ctx.drawImage(base,0,0)
 if(BUILDINGS[k]){
 for(let i=1;i<n;i++)ctx.drawImage(storyFrames.flowers,35+(i-1)*180,234,68,68)
 if(n==3)ctx.drawImage(storyFrames.shield,126,87,60,60)
 }else{
 if(n&1)tools(ctx).glow(257,135,55,'#ffdf7499')
 if(n&2)ctx.drawImage(storyFrames.shield,26,151,99,99)
 if(n&4)ctx.drawImage(storyFrames.charm,145,139,34,34)
 }
 return a
}
const shadow=canvas(128,40),sc=shadow.getContext('2d')
sc.scale(1,.3125)
tools(sc).glow(64,64,64,'#291d30b0')
// Cache a single textured quad per size bucket, including the contact shadow.
const scaledSprites=new Map()
export function actor(c,k,x,y,w,n,dpr){
 const side=Math.max(16,Math.round(w*dpr/8)*8)
 const key=k+':'+n+':'+side
 let img=scaledSprites.get(key)
 if(!img){
   if(scaledSprites.size>=160)scaledSprites.delete(scaledSprites.keys().next().value)
   img=canvas(Math.ceil(side*1.1),Math.ceil(side*1.1))
   const ctx=img.getContext('2d')
   draw(ctx,k,side*.5,side*.94,side,n)
   scaledSprites.set(key,img)
 }
 c.drawImage(img,x-side*.5/dpr,y-side*.94/dpr,img.width/dpr,img.height/dpr)
}
export function draw(c,k,x,y,w,n=0){
 let img=sprite(k,n)
 c.drawImage(shadow,x-w*.49,y-w*.159,w*1.08,w*.29)
 c.drawImage(img,x-w/2,y-w*.936,w,w)
}
export function vista(w,h){
 let a=canvas(w,h),ctx=a.getContext('2d'),bg=art.title
 if(w<h){
 let sw=bg.height*w/h
 ctx.drawImage(bg,(bg.width-sw)*.53,0,sw,bg.height,0,0,w,h)
 draw(ctx,'warrior',w*.21,h*.97,w*.42)
 draw(ctx,'fox',w*.79,h*.97,w*.27)
 }else ctx.drawImage(bg,0,0,w,h)
 return a
}

import {frame} from './scene.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const pose=fs.readFileSync('scene.mjs','utf8').replaceAll('export ','').replace('let v=b(0','if(id===8)return face(power);let v=b(0')
const face=Function(pose+';return frame')()
fs.writeFileSync('Character.svg','<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><rect width="960" height="540" fill="#14202c"/>'+[0,.45,1].map((m,i)=>'<g transform="translate('+(160+320*i)+' 252)"><rect x="-88" y="46" width="176" height="135" fill="#eb7250" rx="55"/>'+face(1,8,m)+'<text x="-44" y="227" fill="#faeacb" font-size="22">'+['好奇','迟疑','紧张'][i]+'</text></g>').join('')+'</svg>')
for(let id=0;id<=7;id++){
const n=id===0?900:id===7?300:180
const sample=i=>{let svg=frame(([0,0,6,13][id]||0)+i/30,id);assert(!/NaN|undefined|Infinity/.test(svg));return createHash('sha256').update(svg).digest('hex')}
const h=Array.from({length:n},(_,i)=>sample(i))
for(let j=n-1;j>=0;j--)assert.equal(h[j],sample(j))
for(let j=0;j<50;j++){let k=Math.floor(Math.random()*n);assert.equal(h[k],sample(k))}
console.log(id,n,'forward/reverse + 50 random OK')
}

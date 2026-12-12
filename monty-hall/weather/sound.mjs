import fs from 'node:fs'
for(const duration of [10,30]){
const sr=48000,a=new Float32Array(duration*sr)
function hit(t,hz,d,g,slide=0){
for(let j=0;j<d*sr;j++){
const x=j/sr,k=Math.round(t*sr)+j
if(k<a.length)a[k]+=g*Math.min(x*120,1)*Math.exp(-6*x/d)*Math.sin(6.283185*x*(hz+x*slide))
}}
for(let i=0;i<duration*2;i++){
const t=i*.5;if(duration===30&&t>=17&&t<22.5)continue
let base=[146.83,123.47,110,130.81,98,110,146.83,130.81][Math.floor(t/4)]
if(i%4===0){hit(t,base,2,.18);hit(t,base*1.5,1.8,.08)}
hit(t,base*[4,3,5,6,4,3,2,3][i%8],.74,.072)
}
if(duration===30){
for(let t of [2.7,3.45,5.8,9.42,22.8]){hit(t,660,.36,.17);hit(t+.11,990,.55,.11)}
for(let t of [6.45,7.52,8.62,12,22.44])hit(t,200,.35,.12,1800)
for(let t of [15,16,17,18,19,20,21])hit(t,102,.24,.19,-115)
}
let b=Buffer.alloc(a.length*2);a.forEach((x,k)=>b.writeInt16LE(Math.round(x*39000*Math.min(1,(a.length-k)/24000)),k*2));fs.writeFileSync(duration+'.pcm',b)
}

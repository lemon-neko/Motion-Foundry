import fs from 'node:fs'
import {cues,frame} from './margin.mjs'
const rate=48000,N=30*rate,w=new Float32Array(N*2)
let seed=11
function note(t,hz,d,v,pan=0,noise=0,attack=.01){
let a=0
for(let i=0;i<d*rate;i++){
let x=i/rate,j=(Math.round(t*rate)+i)*2
if(j>=w.length)break
seed=seed*16807%2147483647
a=.72*a+.28*(seed/1073741824-1)
let y=v*Math.min(x/attack,1)*Math.exp(-5*x/d)*((1-noise)*Math.sin(x*hz*6.283185)+noise*a)
w[j]+=y*(1-pan);w[j+1]+=y*(1+pan)
}}
for(let i=0;i<39;i++){
let t=.15+i*.483
note(t,128,.133,.095,Math.sin(i*.62)*.45,.28)
note(t+.07,380,.115,.125,0,.91)
if(i%4===0)note(t,146.83*[2,1.5,2.5,1][i/4%4],1.69,.12)
}
for(let t of [0,2.65,5.7,8,10.8,13.1,16.6]){
 note(t,90,.52,.23,0,.6)
 note(t,73.42,2.1,.16)
}
for(let i=0;i<13;i++)note(15.2+.27*i,110+i*4,1,.065,Math.sin(i)*.4)
note(19.2,89,.22,.24)
note(21.6,120,3.4,.12,0,1,.6)
for(let i=0;i<12;i++){
const t=22.5+i*.54
note(t,[220,329.63,440,493.88,587.33,440][i%6],2.9,.1,Math.sin(i)*.4,0,.04)
if(i%3===0)note(t,110,4,.15,0,0,.09)
}
const b=Buffer.alloc(w.length*2)
for(let k=0;k<w.length;k++)b.writeInt16LE(Math.round(30500*Math.tanh(1.65*w[k])*Math.min(1,(w.length-k)/56000)),k*2)
fs.writeFileSync('margin.pcm',b)
const stamp=t=>new Date(t*1000).toISOString().slice(11,23).replace('.',',')
fs.writeFileSync('Margin.srt',cues.map(([t,s],i)=>(i+1)+'\n'+stamp(t)+' --> '+stamp(cues[i+1]?.[0]??30)+'\n'+s+'\n').join('\n'))
for(let i=0;i<900;i++)if(/NaN|undefined|Infinity/.test(frame(i/30)))throw Error(i)

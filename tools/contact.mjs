// 同一组姿态，分别验收溜开的试拍和修正后的正式动画。
// 已用右掌的逆变换消除两只手一起运动的部分。
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {assets} from './paths.mjs'
const logPrefix="[verifyContact 抱拳验收][frame=744]"
const buf=fs.readFileSync(path.join(assets,'geometry/chassis.bin'))
const frames=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4)
assert.equal(frames.length,1026*256)
const slipDistance=[1,-2.74385,-1.833381]
const smooth=x=>x*x*(3-2*x)
function pose(tick,trial){
  const start=tick*1026+2+512+31*16+12
  // 教学试拍从第 749 帧后开始滑动。正片数据原样复查，不施加试拍偏移。
  const s=trial?smooth(Math.max(0,Math.min(1,(tick-20)/42)))*.91:0
  return {frame:744+tick/4,slip:s,fist:slipDistance.map((v,i)=>frames[start+i]+v*s)}
}
function check(trial,tolerance=.03){
  const anchor=pose(0,trial).fist
  const samples=Array.from({length:256},(_,tick)=>{
    const {frame,slip,fist}=pose(tick,trial)
    const drift=Math.hypot(...fist.map((x,i)=>x-anchor[i]))
    return {frame,slip,fist,drift}
  })
  // 每秒检查 96 个采样，连同最早出现错误的放映帧送回镜头。
  const peak=Math.max(...samples.map(x=>x.drift))
  const failed=samples.find(x=>x.drift>tolerance)
  const stop=failed?Math.ceil(failed.frame):null
  return {peak,stop,tolerance,samples}
}
const trial=check(true),final=check(false)
assert(trial.stop>744&&trial.peak>1)
assert(final.stop===null&&final.peak<.001)
for(let k=0;k<256;k++)assert(Math.abs(frames[1026*k+1]-final.samples[k].drift)<.00003)
export const contact = { trial, final }
export function reportContact() {
  console.log(logPrefix,'试拍偏移首帧',trial.stop,'固定后最大偏移',final.peak,'米')
}

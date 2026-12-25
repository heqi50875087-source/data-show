import React from 'react'
import {T,R,L,Pen,Dot,pi,tau,polar,at,sector,A,colors,Mark,mono} from './kit'
export function Cover(){
 const {bg,fg,v}=colors[0]
 return <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" color={fg}>
 <R w={1080} h={1920} c={bg}/>
 <Mark x={88} y={147} t={1} c={v[0]} z={1.5}/>
 <T x={990} y={151} a="end" k={2} s={30} f={mono}>SKILL  /  01</T>
 <L x={85} X={995} y={218} Y={218} opacity={.72}/>
 <T x={79} y={495} s={154} max={935} w={440}>一份 Excel</T>
 <T x={72} y={684} s={172} max={940} w={620} c={v[0]}>变成短片</T>
 <g transform="translate(540 1134)">
 {A(48,i=>{let a=i*pi/24,r=371+34*Math.cos(a*6),len=86+47*Math.cos(a*4)
 return <R x={-14} y={-r} w={28} h={len} key={i} r={12} c={v[Math.floor(i/12)]} transform={'rotate('+i*7.5+')'}/>})}
 <T y={29} a="middle" w={240} k={-10} s={267}>36</T>
 <T y={154} a="middle" s={62} w={460}>种数据动效</T>
 </g>
 <L x={85} X={995} y={1600} Y={1600} opacity={.72}/>
 <T x={85} y={1715} s={56} max={910}>自动选图　自动配色　自动转场</T>
 </svg>
}

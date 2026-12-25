import React from 'react'
import {T,R,Dot,L,Pen,In,pi,tau,cos,sin,clamp,lerp,go,out,A,sum,prefix,fmt,at,xy,line,polar,arc,sector,ink,colors,pad,mono,song,span} from './kit'
const Center=({x=0,children,...props})=><T a="middle" x={x} {...props}>{children}</T>
function Halo({t,v,size=377}){
 return <g transform={at(0,0,size/377)}>
 {A(64,j=>{
   const angle=j*tau/64+t*.24,z=sin(t*2+j*.2945),r=(267+100*go(t,0,1.4)+z*28)*(.87+.16*go(t,.1,1.1))
   return <g key={j} transform={'rotate('+(angle*360/tau)+')'}><R x={-10} y={-r} w={20} h={48+32*z} r={10} c={v[Math.floor(j/16)]} transform={'rotate('+(25*sin(t+j*.098))+' 0 '+(-r)+')'}/></g>
 })}
 </g>
}
function Sheet({p,t,v,fg,bg}){
 const rows=p.tables[0].rows
 return <g>
 <R x={-450} y={-330} w={900} h={660} r={31} c="#FFFAED"/>
 <R x={-450} y={-330} w={900} h={110} r={31} c={fg}/><R x={-450} y={-267} w={900} h={34} c={fg}/>
 <T x={-401} y={-265} c="#F7FFDF" s={35}>{p.source}</T>
 <T x={401} y={-265} s={27} f={mono} c={bg} a="end">.XLSX</T>
 {rows.map((r,i)=>{
   const point=i===1||i===8,q=go(t,2.25+(i===8?.41:0),.64)
   return <g transform={at(0,-230+60*i)} key={i}>
    <R x={-438} w={876} h={60} c={!i?'#C2EADB':point?v[1]:'#13346D'} opacity={!i?1:point?.04+.19*q:i%2?.01:.05}/>
    {r.map((val,j)=><In key={j} t={t} s={.16+.045*i+.055*j} y={21}>
     <T x={[-396,84,394][j]} y={42} a={j?'end':'start'} s={i?34:31} w={i?(point?610:405):570} c={point&&j?'#CC310E':fg}>{i&&j?fmt(+val):val}</T>
    </In>)}
    {point&&<Pen d={line([[-426,0],[427,0],[427,60],[-426,60],[-426,0]])} p={q} w={3} c={v[1]}/>}
   </g>
 })}
 <g transform={at(-439,312)}>{p.tables.map(({name},j)=><g key={j} transform={at(j*299)}><R w={286} h={64} r={13} c={j?v[2]:fg}/><Center x={143} y={43} s={29} max={265} c="#FFFDEE">{name}</Center></g>)}</g>
 </g>
}
function Choose({p,v,t,fg,bg}){
 const ans=[['每周借阅','按周对比',p.shots[3].chart+'、柱形'],['第8周书类','合计 100%',p.shots[6].chart],['第8周借阅流向','有交叉明细',p.shots[7].chart]]
 return <g>{ans.map(([a,b,c],i)=>{
   const q=go(t,.48+.76*i,1.36,out),color=v[i]
   return <g key={i} transform={at(-433,-300+i*252)}>
    <L x={0} X={866} y={-51} Y={-51} opacity={.29}/>
    <T x={2} y={21} max={318} s={41} w={530}>{a}</T>
    <T x={2} y={93} max={314} s={36} w={380}>{b}</T>
    <Pen d={'M340 43H458l-20 -19M458 43l-20 19'} p={q} w={5} c={color}/>
    <g transform={at(562,42,q)}>
     {i===0?<>{[62,89,54,121].map((h,j)=><R x={-65+j*35} y={60-h} w={24} h={h} key={j} r={4} c={color}/>)}<Pen d="M-63 8L-24 -27L12 9L59 -65" w={7} c={v[1]}/></>:i===1?<>{A(4,j=><path key={j} d={sector(0,0,37,68,prefix(p.shots[6].v,j)*tau/100,prefix(p.shots[6].v,j+1)*tau/100)} fill={v[j]}/>)}</>:
     <>{A(3,j=><Pen key={j} d={'M-67 '+(-51+j*47)+'C0 '+(-51+j*47)+' 0 '+(61-j*51)+' 66 '+(61-j*51)} c={v[j]} w={17+8*j}/>)}</>}
    </g>
    <T x={671} y={60} s={43} max={213} w={580} opacity={q}>{c}</T>
   </g>
  })}</g>
}
function Division({p,t,v,fg,bg}){
 const a=p.shots[3],b=p.shots[4],s=p.shots[5]
 return <g>{[0,7].map((j,i)=>{
  const q=go(t,.55+i*1.5,.87),x=i?232:-232
  return <g key={j} transform={at(x,0)}>
  <Center y={-346} s={43} w={530}>{a.l[j]}</Center>
  <Center y={-192} s={111} w={320} max={393}>{fmt(a.v[j])}</Center>
  <R x={-179} y={-144} w={358*q} h={8} c={v[i]}/>
  <Center y={-39} s={96} w={330}>{fmt(b.v[j])}</Center>
  <g transform={at(0,206,q)}>
  <Dot r={196} x={0} y={0} c={i?v[2]:v[0]}/>
  <Center y={48} s={190} w={275} c="#FFFAE6">{s.per[i]}</Center>
  <Center y={135} s={34} c="#FFFAE6">册 / 人</Center>
  </g></g>
 })}<Pen d="M-49 204H47l-25 -25M47 204l-25 25" p={go(t,1.2,.76)} w={9} c={fg}/></g>
}
function Catalog({p,t,v}){
 return <g>{A(36,j=>{
  const col=j%6,row=Math.floor(j/6),angle=j*tau/36+t*.69
  const z=go(t,.24+.024*j,1.45),[x,y]=polar(0,0,271+82*sin(angle*3+2*t),angle)
  const rx=lerp(x,(col-2.5)*148,z),ry=lerp(y,(row-2.5)*126,z)
  const m=1+.084*cos(t*3-row*.7-col*.73),q=go(t,1.25+j*.027,.6),c=v[(col+row)%5]
  return <g key={j} transform={at(rx,ry,m)}>
   <Dot x={0} y={0} r={13*(1-z)} c={c}/>
   <g opacity={z}>
    {j%3===0?<>{A(4,i=><R key={i} x={-43+i*23} w={15} y={-32-24*sin(i+t+j)} h={40+24*sin(i+t+j)} r={5} c={v[(i+row)%4]}/>)}</>:j%3===1?<path d={sector(0,-17,16,32,t+j,t+j+5)} fill={c}/>:<Pen d={line(A(5,i=>[-43+i*21,-17+21*cos(i*1.3+t+j)]))} w={10} p={z} c={c}/>}
    <Center y={48} s={26} max={138} w={580} opacity={q}>{p.names[j]}</Center>
   </g>
  </g>
 })}</g>
}
export function Editorial({p,i,s,t,theme,V,W,H}){
 const {v,fg,bg}=theme,hub={p,t,v,fg,bg},card=s.card
 const x=V?540:1302,y=V?916:534,z=V?.985:card==='library'?.89:.93
 const X=V?78:103,sz=V?889:660
 const side=(a,b,c)=><>
  <In t={t} s={.15}><T x={X} y={V?272:362} s={V?76:74} max={sz} w={530}>{a}</T></In>
  <In t={t} s={.36}><T x={X} y={V?380:484} s={V?57:56} max={sz} w={405}>{b}</T></In>
  <In t={t} s={1}><L x={X} X={X+sz} y={V?1466:659} Y={V?1466:659} opacity={.38}/><T x={X} y={V?1572:753} s={V?52:42} max={sz} w={510}>{c}</T></In>
 </>
 if(card==='hook'){
   return <>
    <g transform={at(x,y)}><Halo t={t+1} v={v} size={V?417:407}/>
     <Center y={58} s={194} w={240} max={633} c={v[0]} k={-7} stroke={bg} strokeWidth={12} paintOrder="stroke">{s.claim}</Center>
    </g>
    <In t={t} s={-.74}><T x={X} y={V?334:378} s={V?129:116} w={520} max={sz}>借阅量涨了</T></In>
    <In t={t} s={.65} y={70}><T x={X} y={V?1496:566} s={V?115:99} w={570} max={sz}>借书人数呢？</T></In>
    <In t={t} s={1.23}><T x={X} y={V?1610:701} s={V?43:35} w={400} max={sz}>用一份 Excel，做一条数据短片</T></In>
   </>
 }
 if(card==='end')return <>
   <g transform={at(x,V?805:533)}><Halo t={t+1} v={v} size={V?416:407}/>
    <Center y={-22} s={168} w={510} f={song}>秀数</Center>
    <Center y={119} s={74} w={300} k={-2}>Data Show</Center>
   </g>
   <In t={t} s={.16}><T x={X} y={V?295:343} max={sz} s={78} w={540}>换你的表，试一次。</T></In>
   <In t={t} s={.45}><T x={X} y={V?1418:541} max={sz} s={52} c={v[0]}>“用秀数，把这份 Excel</T>
     <T x={X} y={V?1510:632} max={sz} s={52} c={v[0]}> 做成一条动态数据视频。”</T></In>
   <In t={t} s={1}><T x={X} y={V?1624:807} max={sz} s={39}>先看预览，确认后导出 MP4</T></In>
 </>
 const str={
  file:['把 Excel 交给秀数','“帮我比较借阅量和借书人数。”','这份表有 8 周记录、3 张工作表'],
  choose:['三张表，怎么选图？','先看数字之间的关系','自动搭配颜色，再按图形安排转场'],
  divide:['平均每人借几册？','周借阅量 ÷ 当周借书人数','人数和人均册数都增加了'],
  library:['36 种动效','这份表自动选出 4 种','想看哪一种，打开图谱就能试']
 }[card]
 return <>{side(...str)}
 <g transform={at(x,y,z)}><In t={t} s={.09} d={.61} x={64} y={0}>
  {card==='file'?<Sheet {...hub}/>:card==='choose'?<Choose {...hub}/>:card==='divide'?<Division {...hub}/>:<Catalog {...hub}/>}
 </In></g></>
}

import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {Film} from './Film'
import {pad} from './kit'
const p=JSON.parse(document.getElementById('source').textContent)
const props={plan:p}
function List({codes,play}){
 const [copied,set]=useState('')
 return <div className="guide"><h2>用秀数，选一个编号</h2><p>点图名看动态样例。点指令复制，连同你的表格一起交给智能体。</p><div className="columns">
 {[0,18].map(k=><table key={k}><caption>{k?'19 — 36':'01 — 18'}</caption>
 <tbody><tr><td>预览</td><td>指令</td></tr>{codes.slice(k,k+18).map((e,i)=>
 <tr key={e.id}><td><button type="button" onClick={()=>{play(k+i);window.scrollTo(0,0)}}>{e.id+' '+e.name}</button></td>
 <td><button title={e.cmd} onClick={async ev=>{try{await navigator.clipboard.writeText(e.cmd);set(e.id)}
 catch{set(e.id+'x')}}}>{copied===e.id?'已复制完整指令':copied===e.id+'x'?e.cmd:e.verb}</button></td></tr>)}</tbody></table>)}</div>
 </div>
}
function Review(){
 const ref=useRef(null),[active,set]=useState(0),[speed,rate]=useState(1)
 const s=p.shots[active],V=p.height>p.width,gal=p.mode==='gallery'
 useEffect(()=>{
   const el=ref.current
   const tick=({detail:{frame}})=>set(Math.max(0,p.shots.filter(s=>s.start<=frame).length-1))
   el.addEventListener('frameupdate',tick)
   window.seekFrame=frame=>{el.pause();el.seekTo(frame)}
   window.player=el;window.chapter=p
   return ()=>el.removeEventListener('frameupdate',tick)
 },[])
 return <main className={V?'vertical':'wide'}>
  <header><strong>秀数 <em>Data Show</em></strong><span>{gal?'36 种动效':p.mode==='intro'?'一份 Excel 如何变成短片':p.source}</span>
    <button onClick={()=>{ref.current.play();ref.current.seekTo(0)}}>重播</button>
    <button className="rate" onClick={()=>rate(speed===1?.5:1)}>{speed===1?"半速":"原速"}</button>
  </header>
  <article><div className="screen"><Player component={Film} ref={ref} controls numberOfSharedAudioTags={0} initiallyMuted loop initialFrame={p.mode==='intro'?110:Math.floor(p.shots[0].frames*.81)} playbackRate={speed} compositionWidth={p.width} compositionHeight={p.height} durationInFrames={p.frames} inputProps={props} fps={p.fps} style={{width:"100%",overflow:"hidden"}}/></div>
  <aside><h1><b>{pad(active+1)}</b>{gal?s.chart:s.title}</h1>
   <p>{s.reason}　{s.palette} / {s.transition}</p>
   <section>{p.shots.map((sh,i)=><button key={i} title={sh.reason} aria-pressed={active===i} onClick={()=>{const a=ref.current;a.play();a.seekTo(sh.start)}}><b>{pad(i+1)}</b>{gal?sh.chart:sh.card?sh.chart:sh.title}</button>)}</section>
   {s.example&&<details><summary>查看当前图的 Excel 表头和示例</summary><p>工作表名　{s.example[0]}</p><div className="table"><table><tbody>{s.example[1].map((r,i)=><tr key={i}>{r.map((z,j)=><td key={j}>{z}</td>)}</tr>)}</tbody></table></div></details>}
   <footer>{p.demo?'模拟数据。':''}选择任一章节可回放。{gal?'展开示例即可查看当前图需要的表格。':'选片依据和来源可在选片单中复核。'}</footer></aside></article>{gal&&<List codes={p.codes} play={i=>{ref.current.play();ref.current.seekTo(p.shots[i].start)}}/>}</main>
}
createRoot(document.getElementById('root')).render(<Review/>)

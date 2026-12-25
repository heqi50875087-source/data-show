import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Chart} from './Charts'
import {colors,go,pad} from './kit'
const plan=JSON.parse(document.getElementById('source').textContent)
function Unit({s,i}){
 const box=useRef(null),[progress,update]=useState(1),[n,replay]=useState(0)
 const theme=colors[s.tone]
 useEffect(()=>{
  const el=box.current;let id=0
  const play=()=>{cancelAnimationFrame(id);const start=performance.now();const tick=now=>{const q=Math.min(1,(now-start)/3300);update(Math.max(0,q));if(q<1)id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick)}
  if(n){play();return ()=>cancelAnimationFrame(id)}
  if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches){return ()=>cancelAnimationFrame(id)}
  const ob=new IntersectionObserver(rows=>{if(rows.some(r=>r.isIntersecting)){play();ob.disconnect()}},{threshold:.45})
  ob.observe(el);return ()=>{ob.disconnect();cancelAnimationFrame(id)}
 },[n])
 return <section><small>{pad(i+1)}　{plan.demo?'模拟数据　':''}{s.title}</small>
 <h2>{s.claim}</h2><p>{s.note}</p>
 <button type="button" aria-label={'重播'+s.chart} ref={box} onClick={()=>replay(x=>x+1)} style={{background:theme.bg,color:theme.fg}}>
 <svg viewBox="-25 -25 1050 880" width="100%"><Chart s={s} p={[4,5,13].includes(s.k)?progress:go(progress)} t={progress*3.3} theme={theme}/></svg>
 <span>↻　重播 · {s.chart}</span></button><small>{s.ref}</small></section>
}
createRoot(document.getElementById('root')).render(<main><b>秀数　Data Show</b><h1>{plan.source.split('_')[0].replace(/\.(xlsx|xlsm|csv)$/i,'')}</h1>
 <p className="info">公众号排版预演　·　{plan.demo?'模拟数据　·　':''}下滑看图，点击重播</p>
 {plan.shots.map((s,i)=><Unit s={s} i={i} key={i}/>)}<footer>来源　{plan.source}。本地动态预览，发布前另插可用素材并在微信内检查。</footer></main>)

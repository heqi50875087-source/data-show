#!/usr/bin/env python3
"""Excel 进，分析单、可拖动的离线样片和可选的本地 MP4 出。"""
from pathlib import Path
import json,os,sys,argparse,subprocess,shutil,math
from analyze import book_plan,NAMES,require,display
from catalog import gallery
from direct import enrich,direct,copy_checks
from guide import cues
from channels import export
BASE=Path(__file__).resolve().parent.parent
# 调色按结构选择。背景和前景由同一主题成对出现。
themes=['电光蓝','柚子黄','薄荷','山茶红','兰紫','瓷白']
motions=['弧形展开','分栏交织','水波上推','旋转扇面','斜切跟随','时间折页']
def style(k,i,prev,look):
    circle=k in [4,5,27,28,29,30,32];flow=k in [31,36,22];line=k in [11,12,23,34]
    shape=2 if flow else 3 if circle else 5 if line else 0 if k in (1,7,20) else 4 if k in (10,16,24) else 1
    tone={'sage':2,'paper':5,'electric':0}.get(look,0 if line else 1 if circle else 4 if flow else 2 if k in [15,16,17,26,35] else 5 if k in (14,19,20,21,24) else 3)
    if look=='auto' and tone==prev:tone=[2,4,0,1,5,3][tone]
    return dict(tone=tone,palette=themes[tone],cut=shape,transition=motions[shape])
def build(file=None,mode='story',fmt='wide',force=0,sheet=None,look='auto',limit=9,duration=None,demo=False,focus=None,director=None):
    if mode=='gallery':shots,msg,raw=gallery(),[],[];demo=True
    else:
        require(file,'请给一份 .xlsx、.xlsm 或 .csv 文件')
        shots,msg,raw=book_plan(file,sheet,force)
        if focus:
            keys=[x.strip() for x in focus.split(',') if x.strip()]
            chosen=[]
            for key in keys:
                hit=[s for s in shots if key in (s['title'],s.get('field'),s['ref'].split('!')[0])]
                require(hit,'找不到指定的工作表或指标 '+key)
                chosen.extend([q for q in hit if q not in chosen])
            require(chosen,'没有指定有效指标')
            shots=chosen
        if len(shots)>limit:
            msg.append('本片选前 '+str(limit)+' 项，未展示 '+'、'.join(s['title'] for s in shots[limit:]))
            shots=shots[:limit]
        for i,s in enumerate(shots):
            if not force and i and shots[i-1]['k']==s['k']==11 and 2 in s['options']:
                s.update(k=2,chart=NAMES[2],reason='切换指标，用零基线柱形逐期比较')
            if '占比' in s['reason']:msg.append('请核实 '+s['ref']+' 的各类互斥、分母相同')
    if mode in ('story','industries'):
        for scene in shots:enrich(scene)
    if director:
        require(mode=='story' and not force and look=='auto','编排文件仅配合 story 和默认自动风格')
        shots=direct(shots,director,themes,motions)
        msg.extend(copy_checks(shots,fmt))
        msg.append('编排中的标题、结论和旁白由作者撰写，须复算。图形绑定原表。')
    if file and '模拟' in Path(file).stem:demo=True
    if mode=='intro':
        require(file and Path(file).read_bytes()==(BASE/'examples/暑期阅读节_模拟数据.xlsx').read_bytes() and [s['k'] for s in shots]==[11,2,4,31],'讲解版专用于原始演示表。自己的表请用 story 自动模式')
        a,b,c,d=shots
        require(all(i>0 for i in b['v']),'分母必须为正')
        require(math.isclose(sum(d['v']),a['v'][-1]) and c['l']==d['h'] and all(math.isclose(x/100*a['v'][-1],sum(y)) for x,y in zip(c['v'],zip(*d['m']))),'书类与流向核对失败')
        first,last=[a['v'][i]/b['v'][i] for i in (0,-1)]
        def card(id,title,claim,code,tone,cut,**kwargs):
            return dict(card=id,title=title,claim=claim,note='',k=0,chart=code,reason='使用演示表的已核验字段',ref='讲解',tone=tone,cut=cut,**kwargs)
        shots=[card('hook','借阅量',a['claim'],'开场',0,0),
               card('file','把这份 Excel 交给秀数','按周读出两列数字','输入',2,5),
               card('choose','三张表，怎么选图？','先看字段的关系','选图',5,1),
               a,b,card('divide','平均每人借几册？',display(first)+' → '+display(last)+' 册','复算',2,0,per=[first,last]),
               c,d,card('library','36 种动效','按数据挑选','图谱',1,2),
               card('end','秀数','试试你的 Excel','结尾',0,3)]
        lengths=[4,6,6,5,5,6,5,5,5,5]
        demo=True
    elif mode=='gallery':lengths=[4]*len(shots)
    else:lengths=[6.5 if len(shots)==1 else (5.8 if s['k'] in [9,10,13,22,31,32,36] or len(s['l'])>8 else 4.8) for s in shots]
    if mode=='industries':
        require(Path(file).read_bytes()==(BASE/'examples/六行业年终盘点_模拟数据.xlsx').read_bytes() and [s['k'] for s in shots]==[16,4,11,14,13,31],'行业导览使用随附六行业原始样表，其他请用 story')
        for start in (0,18):
            shots.append(dict(card='index',k=0,tone=0 if not start else 2,cut=5 if not start else 2,
                              title=f'指令 {start+1:02}–{start+18:02}',chart='动效表 '+str(1+start//18),claim='用秀数加编号',note='按暂停选图',
                              reason='每页十八种用法，可暂停查看',ref='动效速查',codes=cues()[start:start+18]))
        lengths=[5.5,5.5,6,6,7,7,10,10];demo=True
    if duration:
        require(mode=='story' and 3<=duration/len(shots)<=12,'请按每镜 3 至 12 秒选时长。仅 story 可改时长')
        lengths=[duration/len(shots)]*len(shots)
    fps=60;tick=0;prev=-1
    for i,(s,seconds) in enumerate(zip(shots,lengths)):
        if s['k'] and not director:s.update(style(s['k'],i,prev,look))
        else:s.update(palette=themes[s['tone']],transition=motions[s['cut']])
        if i>0 and s['k']==31 and shots[i-1]['k']==4:
            old=shots[i-1]
            parts=[sum(col)*100/sum(s['v']) for col in zip(*s['m'])]
            if old['l']==s['h'] and all(math.isclose(x,y,abs_tol=.000001) for x,y in zip(parts,old['v'])):
                color=['#FA4B31','#00BB9B','#7EA0FE','#FF87CF','#B750F0','#0A8BEA']
                s['seriesColors']=old['seriesColors']=color
                s['bridge']=True
                s['transition']='保持分类颜色，圆环展开成右侧节点'
        prev=s['tone']
        s.update(start=tick,frames=round(seconds*fps));tick+=s['frames']
    meta=dict(version='0.4.1',mode=mode,demo=demo,format=fmt,width=1080 if fmt=='vertical' else 1920,height=1920 if fmt=='vertical' else 1080,
              fps=fps,frames=tick,shots=shots,warnings=msg,source='内置模拟表' if mode=='gallery' else Path(file).name)
    if mode=='intro':meta.update(tables=raw,names=NAMES[1:])
    if mode=='gallery':meta['codes']=cues()
    return meta
def report(p):
    lines=['# 秀数 Data Show 选片单','',p['source']+'　'+str(p['width'])+' × '+str(p['height'])+'　'+display(p['frames']/p['fps'])+' 秒' +('　模拟数据' if p['demo'] else ''),'']
    if p['warnings']:lines+=['## 需复核','']+['- '+x for x in p['warnings']]+['']
    for i,s in enumerate(p['shots']):
        lines += [f"## {i+1:02}　{display(s['start']/p['fps'])} 秒　{s['title']}（{s['chart']}）",'',s['claim']+'　'+s['note'],'',s['reason']+'。'+s['palette']+'，'+(s['transition'] if i else '开场')+'。','',s['ref']+'　'+s.get('field','')+'　'+' / '.join(NAMES[j] for j in s.get('options',[])),'']
    return '\n'.join(lines)
def main():
    a=argparse.ArgumentParser(description='秀数 Data Show · 读表、选图与本地 Remotion 输出')
    a.add_argument('--version', action='version', version='Data Show 0.4.1')
    a.add_argument('file',nargs='?');a.add_argument('--out',required=True,type=Path);a.add_argument('--sheet');a.add_argument('--focus',help='按逗号指定指标或工作表顺序')
    a.add_argument('--mode',choices=['gallery','story','intro','industries'],default='story');a.add_argument('--format',choices=['wide','vertical'],default='wide')
    a.add_argument('--chart',type=int,choices=range(1,37),default=0);a.add_argument('--max-scenes',type=int,default=9,choices=range(1,37))
    a.add_argument('--look',choices=['auto','sage','paper','electric'],default='auto');a.add_argument('--seconds',type=float)
    a.add_argument('--demo',action='store_true');a.add_argument('--plan-only',action='store_true')
    a.add_argument('--render',action='store_true',help='在已确认本批视频数量与费用后导出 1 条 MP4')
    a.add_argument('--check',action='store_true',help='仅检查 Remotion 合成，无 MP4')
    a.add_argument('--channel',choices=['video','wechat','ppt','all'],default='video')
    a.add_argument('--direct',metavar='STORY.JSON',help='可加的实际与目标表，按编排文件选择镜头')
    args=a.parse_args()
    require(args.channel=='video' or args.mode=='story','多渠道输出请用 story')
    require(sum([args.render,args.check,args.plan_only])<=1,'输出模式只能选一项')
    require(not(args.mode=='gallery' and args.file),'图谱不使用外部表格')
    p=build(args.file,args.mode,args.format,args.chart,args.sheet,args.look,args.max_scenes,args.seconds,args.demo,args.focus,args.direct)
    out=args.out.resolve()
    out.mkdir(exist_ok=True,parents=True)
    dest=out/'plan.json';j=json.dumps(p,ensure_ascii=False,indent=1,allow_nan=False)
    require(not dest.exists() or dest.read_text()==j,'已有不同的选片单，请使用新目录')
    require(not (out/'秀数.mp4').exists(),'已有成片，请使用新目录')
    if not dest.exists():
        require(not any(out.iterdir()),"请选择空目录，保护其他文件")
        with dest.open('x',encoding='utf8') as f:f.write(j)
        with (out/'选片单.md').open('x',encoding='utf8') as f:f.write(report(p))
    if not args.plan_only and args.channel!='video':
        print('渠道底稿',args.channel,'，另附静音预览。')
    print(out,len(p['shots']),'镜头',p['frames']/p['fps'],'秒',flush=True)
    for m in p['warnings']:print('复核',m)
    if not args.plan_only:
        export(p,out,args.channel)
        node=shutil.which('node');require(node,'需 Node.js。分析文件已生成')
        subprocess.run([node,str(BASE/'build.cjs'),str(dest),'render' if args.render else 'check' if args.check else 'preview',args.channel],check=True)
if __name__=='__main__':
    try:main()
    except (ValueError,FileNotFoundError,PermissionError,ImportError,subprocess.CalledProcessError) as err:
        sys.exit('秀数未完成。'+str(err))

from pathlib import Path
import json
def put(p,s):
    if p.exists():
        if p.read_text(encoding='utf-8')!=s:raise ValueError('已有其他内容，请更换输出文件夹')
    else:
        with p.open('x',encoding='utf-8') as f:f.write(s)
def export(p,out,channel):
    if channel=='video':return
    tag='（模拟数据）' if p['demo'] else ''
    title=Path(p['source']).stem.split('_')[0]
    items=[s for s in p['shots'] if s['k']]
    if channel in ('wechat','all'):
        article=['# '+title+tag,'','这份表里，先看'+items[0]['title']+'。','']
        for i,s in enumerate(items,1):
            article+=['## '+s['title'],'',s['claim']+'。'+s['note']+'。','',f'> 动效位置 {i:02}　'+s['chart']+'　'+s['ref'],'']
        article+=['数据来自 '+p['source']+tag,'','编辑时删除动效位置提示，保留来源。预览不代表微信可直接播放，动图或视频须在后台另行插入并做手机预览。']
        put(out/'公众号分段稿.md','\n'.join(article))
    if channel in ('ppt','all'):
        notes=['# '+title+'　放映与演讲备注'+tag,''];outline=[];data=[]
        for i,s in enumerate(items,1):
            h=s['title']+'　'+s['claim']
            steps=['先看 '+s['title']+'。',s['note']+'。','数据来自 '+s['ref']+tag]
            notes+=[f'## {i:02}　'+h,'',steps[1],'','用'+s['chart']+'展示。'+s['reason']+'。'+s['palette']+'，'+('首屏直接入场' if i==1 else s['transition'])+'。','',steps[-1],'']
            outline.append([h,*steps[1:]])
            data.append({k:s[k] for k in ['title','chart','l','h','v','m','u','ref']})
        def rtf(t):
            raw=t.encode('utf-16le')
            return ''.join('\\u'+str(int.from_bytes(raw[i:i+2],'little',signed=True))+'?' for i in range(0,len(raw),2))
        r='{\\rtf1\\ansi\\uc1{\\fonttbl{\\f0 Arial;}}\n'
        for fields in outline:
            for j,line in enumerate(fields):
                r+='\\pard\\outlinelevel'+str(int(j>0))+('\\fs36 ' if j==0 else '\\li720\\fs28 ')+rtf(line)+'\\par\n'
        put(out/'PPT可编辑大纲.rtf',r+'}')
        put(out/'PPT逐页备注.md','\n'.join(notes))
        put(out/'PPT绘图数据.json',json.dumps(data,ensure_ascii=False,indent=1))

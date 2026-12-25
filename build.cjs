const fs=require('node:fs'),path=require("node:path"),os=require('node:os');
const {createRequire}=require("node:module");
const deps=path.resolve(process.env.DATA_SHOW_MODULES||path.join(__dirname,"node_modules"));
const local=createRequire(path.join(deps,'resolve.cjs'));
const here=f=>path.join(__dirname,f),root=path.dirname(path.resolve(process.argv[2])),mode=process.argv[3];
const data=fs.readFileSync(process.argv[2],'utf8'),plan=JSON.parse(data);
if(plan.version!=='0.4.1')throw Error("选片单版本不符");
const file=path.join(root,'秀数.mp4'),browserExecutable=process.env.DATA_SHOW_CHROMIUM;
const inputProps={plan};
async function preview(name='preview'){ 
 const es=local('esbuild');
 const result=await es.build({entryPoints:[here('src/'+name+'.jsx')],bundle:true,minify:true,platform:'browser',write:false,nodePaths:[deps],legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}});
 const html=fs.readFileSync(here('src/'+name+'.html'),'utf8')
 .replace('/*BUNDLE*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 .replace('/*PLAN*/',()=>JSON.stringify(plan).replace(/</g,'\\u003c'));
 const dest=path.join(root,name==='read'?'公众号滑读.html':'秀数预览.html');if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')!==html)throw Error('预览已被修改，使用新的空目录');if(!fs.existsSync(dest))fs.writeFileSync(dest,html,{flag:'wx'});console.log('可离线播放',dest);
}
async function run(){
 if(!browserExecutable||!fs.existsSync(browserExecutable))throw Error('通过 DATA_SHOW_CHROMIUM 指定已有 chrome-headless-shell 可执行文件');
 if(mode==='render'&&fs.existsSync(file))throw Error('已有同名视频，停止覆盖');
 const {bundle}=local("@remotion/bundler"),{selectComposition,renderMedia}=local('@remotion/renderer');
 const out=fs.mkdtempSync(path.join(os.tmpdir(),"data-show-"));
 const serveUrl=await bundle({entryPoint:here('src/index.jsx'),enableCaching:false,publicDir:null,
  gitSource:null,outDir:out,webpackOverride:config=>({...config,cache:false,resolve:{...config.resolve,modules:[deps,...(config.resolve?.modules||["node_modules"])]}})});
 const options={serveUrl,browserExecutable,inputProps,onBrowserDownload:()=>{throw Error("需要本地浏览器")}};
 const composition=await selectComposition({...options,id:'DataShow'});
 const {width,height,fps,durationInFrames}=composition;
 console.log(JSON.stringify({width,height,fps,durationInFrames,mode}));
 if(width!==plan.width||height!==plan.height||durationInFrames!==plan.frames||fps!==plan.fps)throw Error("合成参数与选片单不符");
 if(mode==='check')return;
 let last=-1;
 await renderMedia({...options,composition,codec:'h264',crf:16,x264Preset:'fast',pixelFormat:'yuv420p',
   colorSpace:'bt709',muted:true,outputLocation:file,overwrite:false,
   concurrency:4,disallowParallelEncoding:false,imageFormat:'jpeg',jpegQuality:97,
   onProgress:({progress,renderedFrames,encodedFrames})=>{
    const n=Math.floor(progress*20);
    if(n>last){console.log(new Date().toISOString().slice(11,19),n*5+"%",renderedFrames,encodedFrames); last=n;}
   }});
 console.log('完成',path.basename(file));
}
if(!['preview','check','render'].includes(mode))throw Error("选择 preview、check 或 render");
preview().then(()=>['wechat','all'].includes(process.argv[4])?preview('read'):undefined).then(()=>mode==='preview'?undefined:run()).catch(e=>{console.error(e.message.slice(0,1400));process.exitCode=1});

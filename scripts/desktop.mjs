import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const read=f=>readFileSync(f,'utf8')
const logo=readFileSync('worker/pipo.webp').toString('base64')
const js=read('worker/editor.js').split('let client,session')[0].replace("location.origin+'/#jugar='","'https://tiza-atdev.atdev-dev-9086.chatgpt.site/#jugar='")
const html=read('worker/editor.html').replace(/<button hidden id=mine>.*?<select id=theme/,'<select id=theme').replace(/<button id=install>.*?<\/button>/,'').replace('<meta charset=utf-8>',`<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`)
function offline(native){
 const page=native?html.replace('<button id=save>Guardar .tiza</button>','<button id=save>Guardar</button><button id=copy>Guardar como…</button>'):html
 return (page+'<script>'+js+(native?read('desktop/native.js'):'')+'</script></html>').replaceAll('/pipo.webp','data:image/webp;base64,'+logo)
}
const dir=mkdtempSync(join(tmpdir(),'tiza-'))
const root=join(dir,'pkg')
function put(file,content,mode=0o644){let path=join(root,file);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,content,{mode})}
try{
 put('DEBIAN/control',read('desktop/control'))
 put('usr/bin/tiza',read('desktop/tiza'),0o755)
 put('usr/share/tiza/editor.html',offline(true))
 put('usr/share/applications/tiza.desktop',read('desktop/tiza.desktop'))
 put('usr/share/mime/packages/tiza.xml',read('desktop/mime.xml'))
 put('usr/share/icons/hicolor/256x256/apps/tiza.png',execFileSync('convert',['worker/pipo.webp','-resize','256x256','-strip','png:-']))
 put('usr/share/doc/tiza/examples/Pipo.tiza',read('desktop/example.tiza'))
 const deb=join(dir,'tiza.deb')
 execFileSync('dpkg-deb',['-Zxz','--root-owner-group','--build',root,deb],{env:{...process.env,SOURCE_DATE_EPOCH:'1704067200'}})
 const assets={}
 for(const [file,type,data] of [['tiza.deb','application/vnd.debian.binary-package',readFileSync(deb)],['Tiza.html','text/html; charset=utf-8',Buffer.from(offline(false))],['Pipo.tiza','text/plain; charset=utf-8',readFileSync('desktop/example.tiza')]]){
  assets[file]={type,body:data.toString('base64'),sha256:createHash('sha256').update(data).digest('hex'),bytes:data.length}
 }
 writeFileSync('worker/downloads.json',JSON.stringify(assets))
}finally{rmSync(dir,{recursive:true,force:true})}
mkdirSync('dist',{recursive:true})
const files=JSON.parse(read('worker/downloads.json'))
for(const [name,item] of Object.entries(files))writeFileSync('dist/'+name,Buffer.from(item.body,'base64'))
writeFileSync('dist/SHA256SUMS',Object.entries(files).map(([name,item])=>item.sha256+'  '+name+'\n').join(''))

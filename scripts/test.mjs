import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let ctx=new Proxy({},{get:()=>()=>{}})
let els={}
function el(){return {style:{setProperty(){}},classList:{toggle(){},add(){}},value:'',add(){},append(){},replaceChildren(){},close(){},getContext:()=>ctx}}
let env={CSS:{supports:()=>true},Image:class{},Option:class{},document:{getElementById:id=>els[id]??=el(),body:{dataset:{}},createElement:el},location:{hash:''},performance,addEventListener(){},clearTimeout,console,assert}
vm.runInNewContext(fs.readFileSync('worker/editor.js','utf8').split('let client,session')[0]+`
console.log(Object.keys(colors).length,groups.reduce((a,b)=>a+b.length-1,0))
for(let i=0;i<games.length;i++){
 loadGame(i)
 const it=run(parse())
 for(let j=0;j<2000;j++){let v=it.next();if(v.done||v.value===-1)break;if(v.value)draw()}
 console.log(i,state.x,state.y,state.say)
 if(i===0){
 assert(state.ground)
 keys.add('espacio');keys.add('derecha')
 for(let frame=0;frame<36;frame++){
 while(it.next().value!==16){}
 if(frame===1)keys.delete('espacio')
 }
 assert(state.ground&&state.y<250)
 }
}
reset()
for(const group of groups)for(const item of group.slice(1)){
 const op=item.split(' ')[0]
 if(op==='fin')continue
 src.value=item+(['si','repetir','siempre'].includes(op)?'\\nfin':'')
 parse()
}
`,env,{timeout:3000})

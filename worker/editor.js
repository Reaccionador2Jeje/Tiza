
const $=id=>document.getElementById(id),src=$('src'),c=$('stage'),g=c.getContext('2d'),statusText=$('msg')
const demos=[`poner puntos 0
estrella
siempre
  controles 5
  si toca estrella
    sumar puntos 1
    estrella
  fin
  si puntos >= 5
    decir ¡Ganaste!
    terminar
  fin
fin`,`lápiz
repetir 24
  color azar
  repetir 4
    avanzar 94
    girar 90
  fin
  girar 15
  esperar 0.06
fin`,`decir ¡Hola, soy Tiza!
repetir 4
  avanzar 60
  esperar 0.3
  girar 90
fin`,'']
const groups=[['#23639b','avanzar 30','girar 90','ir 240 180','controles 5'],['#834790','decir ¡Hola!','estrella','lápiz','levantar','color azul','borrar'],['#ad501b','repetir 4','siempre','si tecla arriba','esperar 1','fin','terminar'],['#157462','poner puntos 0','sumar puntos 1']]
const mascot=new Image()
mascot.onload=()=>{if(state)draw()}
mascot.src='/pipo.webp'
const extra=[
['#176b97','mover 5 0','apuntar 90','impulso 4 -6','gravedad 0.5','física','rebotar','saltar 11','caminar 4','seguir 4','perseguir meta 2','frenar 0.9'],
['#8a4382','fondo bosque','disfraz pipo','tamaño 44','ocultar','mostrar','voltear','limpiar','mensaje Hola'],
['#a74918','pausa','si toca meta','si suelo','si clic','si tiempo > 10','si fuera','si azar 10'],
['#157462','azar dado 1 6','multiplicar puntos 2','dividir puntos 2','restar vidas 1','leer altura y','redondear altura','reloj','marcador puntos'],
['#6341a3','crear meta 🍎 380 100','velocidad meta -2 0','colocar meta 200 50','escala meta 36','desplazar meta 5 0','quitar meta','avanzarObjetos','rebote meta','sortear meta','caer meta 3','plataforma 50 260 150 18','vaciar'],
['#a23754','grosor 4','círculo 24','cuadro 35 20','línea 150 120','texto Hola','punto','sellar']]
groups.push(...extra)
const labels=['Movimiento','Aspecto','Control','Datos','Movimientos 2D','Escenario','Condiciones','Operaciones','Objetos','Dibujo']
const arity={}
for(const [, ...items] of extra)for(const item of items)arity[item.split(' ')[0]]=item.split(' ').length-1
const pointer={x:240,y:180,down:false}
function point(e){
 const r=c.getBoundingClientRect();pointer.x=(e.clientX-r.left)*480/r.width;pointer.y=(e.clientY-r.top)*360/r.height
}
c.onpointermove=point;c.onpointerdown=e=>{point(e);pointer.down=true;c.setPointerCapture(e.pointerId)}
c.onlostpointercapture=()=>pointer.down=false
function scene(s){
 const night=s.bg==='noche',sea=s.bg==='mar'
 g.fillStyle=night?'#192049':sea?'#a1e2f9':s.bg==='bosque'?'#b4e9fa':s.bg||'#fffcf0';g.fillRect(0,0,480,360)
 if(night){
 for(let i=0;i<80;i++){g.fillStyle=i%3?'#7788b9':'#fff9bf';g.fillRect(i*127%480,i*i*43%359,i%3+1,2)}
 g.fillStyle='#ffdf87';g.beginPath();g.arc(404,72,31,0,7);g.fill()
 }else if(sea||s.bg==='bosque'){
 g.fillStyle='#fff3bc';g.beginPath();g.arc(382,70,38,0,7);g.fill()
 for(let i=0;i<4;i++){g.fillStyle='#fffef0';g.beginPath();g.roundRect(i*134-30,53+i%2*42,90,18,10);g.fill();g.beginPath();g.arc(i*134+17,54+i%2*42,19,0,7);g.fill()}
 for(let j=0;j<3;j++){
 g.fillStyle=(sea?['#53bed5','#2687ba','#185a94']:['#96cb9d','#57a489','#317364'])[j]
 g.beginPath();g.moveTo(0,360);for(let i=0;i<=480;i++)g.lineTo(i,216+j*52+Math.sin(i/(sea?19:65)+j*4)*(sea?5:36));g.lineTo(480,360);g.fill()
 }
 }else if(!s.bg){g.fillStyle='#e0e5d8';for(let i=0;i<480;i+=20)for(let j=0;j<360;j+=20)g.fillRect(i,j,2,2)}
 for(let p of s.platforms){g.fillStyle='#774b38';g.fillRect(p.x,p.y,p.w,p.h);g.fillStyle='#a1d945';g.fillRect(p.x,p.y,p.w,5)}
 g.drawImage(paper,0,0)
 for(let o of s.objects.values())sprite(g,o)
 g.lineWidth=2;g.strokeStyle='#193831'
}
function sprite(ctx,o){
 if(o.hidden)return
 const d=o.size
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.r||0);ctx.scale(o.flip?-1:1,1)
 if(o.skin==='pipo'&&mascot.naturalWidth)ctx.drawImage(mascot,-d/2,-d/2,d,d)
 else {ctx.font=d*.8+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#172947';ctx.fillText(o.skin==='pipo'?'🦌':o.skin,0,0,d)}
 ctx.restore()
}
const elapsed=s=>(performance.now()-s.start)/1000
function physics(s){
 const r=s.size*.34,old=s.y+r
 s.vy+=s.gravity;s.x+=s.vx;s.y+=s.vy;s.ground=false
 for(let p of s.platforms)if(s.vy>=0&&old<=p.y+.01&&s.y+r>=p.y&&s.x+r>p.x&&s.x-r<p.x+p.w){s.y=p.y-r;s.vy=0;s.ground=true}
}
function bounce(o){
 let r=o.size*.34
 for(let [k,v,max] of [['x','vx',480],['y','vy',360]]){
 if(o[k]<r||o[k]>max-r){o[v]=(o[k]<r?1:-1)*Math.abs(o[v]);o[k]=Math.max(r,Math.min(max-r,o[k]))}
 }
}
function action(s,op,a,num,fail,move){
 let [x,y,z,t]=a,v=s.vars
 const obj=()=>s.objects.get(x)||fail('Primero usa crear '+x+' 🍎 200 50.')
 const target=(o,d)=>{let dx=o.x-s.x,dy=o.y-s.y,L=Math.max(1,Math.hypot(dx,dy));move(s.x+dx/L*d,s.y+dy/L*d)}
 const size=n=>Math.max(2,Math.min(240,num(n)))
 ink.fillStyle=ink.strokeStyle=s.color;ink.lineWidth=s.width
 switch(op){
 case 'mover':move(s.x+num(x),s.y+num(y));break
 case 'apuntar':s.r=num(x)*Math.PI/180;break
 case 'impulso':s.vx=num(x);s.vy=num(y);break
 case 'gravedad':s.gravity=num(x);break
 case 'física':physics(s);break
 case 'rebotar':bounce(s);break
 case 'saltar':if(s.ground){s.vy=-num(x);s.ground=false}break
 case 'caminar':{let d=keys.has('derecha')-keys.has('izquierda');if(d)s.flip=d<0;s.x=Math.min(465,Math.max(15,s.x+d*num(x)));break}
 case 'seguir':target(pointer,num(x));break
 case 'perseguir':target(obj(),num(y));break
 case 'frenar':s.vx*=num(x);s.vy*=num(x);break
 case 'fondo':s.bg=x;break
 case 'disfraz':s.skin=x;break
 case 'tamaño':s.size=size(x);break
 case 'mostrar':case 'ocultar':s.hidden=op==='ocultar';break
 case 'voltear':s.flip=!s.flip;break
 case 'limpiar':s.say='';break
 case 'mensaje':s.say=a.join(' ');break
 case 'azar':v[x]=Math.floor(num(y)+Math.random()*(num(z)-num(y)+1));break
 case 'multiplicar':v[x]=num(x)*num(y);break
 case 'dividir':if(!num(y))fail('No puedes dividir por cero.');v[x]=num(x)/num(y);break
 case 'restar':v[x]=num(x)-num(y);break
 case 'redondear':v[x]=Math.round(num(x));break
 case 'leer':{let val={x:s.x,y:s.y,vx:s.vx,vy:s.vy,tiempo:elapsed(s),ratónX:pointer.x,ratónY:pointer.y}[y];if(typeof val!=='number')fail('Prueba leer altura y.');v[x]=val;break}
 case 'reloj':s.start=performance.now();break
 case 'marcador':s.score=x;break
 case 'crear':if(s.objects.size>=120&&!s.objects.has(x))fail('Máximo 120 objetos.');s.objects.set(x,{skin:y,x:num(z),y:num(t),vx:0,vy:0,size:36});break
 case 'velocidad':obj().vx=num(y);obj().vy=num(z);break
 case 'colocar':obj().x=num(y);obj().y=num(z);break
 case 'escala':obj().size=size(y);break
 case 'desplazar':obj().x+=num(y);obj().y+=num(z);break
 case 'quitar':s.objects.delete(x);break
 case 'avanzarObjetos':for(const o of s.objects.values()){o.x+=o.vx;o.y+=o.vy}break
 case 'rebote':bounce(obj());break
 case 'sortear':obj().x=30+Math.random()*420;obj().y=40+Math.random()*260;break
 case 'caer':{let o=obj();o.y+=num(y);if(o.y>380){o.y=-20;o.x=25+Math.random()*430}break}
 case 'plataforma':if(s.platforms.length>=160)fail('Máximo 160 plataformas.');s.platforms.push({x:num(x),y:num(y),w:num(z),h:num(t)});break
 case 'vaciar':s.objects.clear();s.platforms=[];break
 case 'grosor':s.width=size(x);break
 case 'punto':case 'círculo':ink.beginPath();ink.arc(s.x,s.y,op==='punto'?s.width/2:size(x),0,7);ink.fill();break
 case 'cuadro':ink.fillRect(s.x,s.y,num(x),num(y));break
 case 'línea':ink.beginPath();ink.moveTo(s.x,s.y);ink.lineTo(num(x),num(y));ink.stroke();break
 case 'texto':ink.font='bold 18px system-ui';ink.fillText(a.join(' '),s.x,s.y);break
 case 'sellar':sprite(ink,s);break
 }
}

const colors={},historyStack=[],keys=new Set()
let insert=null,visual=true,previous='',timer,state,iterator
const lines=()=>src.value?src.value.split('\n'):[]
function record(){if(previous!==src.value){historyStack.push(previous);if(historyStack.length>150)historyStack.shift();previous=src.value}}
function change(s){src.value=s;record();render()}
function btn(parent,label,action){let b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b}
for(let [i,[color,...items]] of groups.entries()){
 let group=document.createElement('details'),head=document.createElement('summary')
 head.textContent=labels[i];head.style.borderLeft='5px solid '+color;group.open=i===0;group.append(head);$('tools').append(group)
 for(let item of items){
 let op=item.split(' ')[0];colors[op]=color
 let b=btn(group,item,()=>{let a=lines();let at=Math.min(insert??a.length,a.length);let added=[item];if(['si','repetir','siempre'].includes(op))added.push('fin');a.splice(at,0,...added);insert=at+1;change(a.join('\n'));$('list').children[at]?.scrollIntoView({block:'nearest'});src.scrollTop=1e6})
 b.className='chip';b.style.setProperty('--c',color)
}
}
function render(){
 $('list').hidden=!visual;src.hidden=visual;$('blocks').classList.toggle('on',visual);$('code').classList.toggle('on',!visual)
 if(!visual)return
 let a=lines(),depth=0,L=$('list');L.replaceChildren()
 if(insert!==null&&insert>a.length)insert=null; if(!a.length)L.textContent='Elige una instrucción para empezar.'
 a.forEach((s,i)=>{
 let [op,...args]=s.trim().split(/\s+/),row=document.createElement('div');L.append(row)
 if(op==='fin')depth=Math.max(0,depth-1)
 row.className='row';row.style.marginLeft=Math.min(depth,5)*13+'px';row.style.setProperty('--c',colors[op]||'#536661')
 if(['repetir','siempre','si'].includes(op))depth++
 let label=document.createElement('b');label.textContent=op;row.append(label)
 if(insert===i+1)row.style.borderBottom='4px solid #ffbc24'
 label.title='Añadir después de este bloque';label.style.cursor='pointer'
 label.onclick=()=>{insert=insert===i+1?null:i+1;render()}
 if(args.length||(arity[op]!==0&&!['siempre','estrella','lápiz','levantar','borrar','fin','terminar'].includes(op))){
 let input=document.createElement('input');input.value=args.join(' ');input.ariaLabel=op+' '+(i+1);row.append(input)
 input.oninput=()=>{a[i]=op+' '+input.value;src.value=a.join('\n');record()}
 }
 for(let d of [-1,1])btn(row,d<0?'↑':'↓',()=>{[a[i],a[i+d]]=[a[i+d],a[i]];change(a.join('\n'))}).disabled=i+d<0||i+d>=a.length
 btn(row,'×',()=>{a.splice(i,1);change(a.join('\n'))}).title='Quitar línea'
 })
}
src.oninput=()=>{insert=null;record()}
$('undo').onclick=()=>{if(historyStack.length){src.value=previous=historyStack.pop();render()}}
$('blocks').onclick=()=>{visual=true;render()};$('code').onclick=()=>{visual=false;render()}
const paper=document.createElement('canvas');paper.width=480;paper.height=360;const ink=paper.getContext('2d')
function halt(){$('pause').textContent='Ⅱ Pausa';clearTimeout(timer);keys.clear();iterator=null}
function reset(){insert=null;halt();ink.clearRect(0,0,480,360);$('pause').textContent='Ⅱ Pausa';state={objects:new Map(),platforms:[],size:48,skin:'pipo',vx:0,vy:0,gravity:0,start:performance.now(),width:3,x:240,y:180,r:0,pen:false,color:'#185797',say:'',vars:Object.create(null)};draw();statusText.textContent='Pulsa Ejecutar para empezar.'}
function draw(){
 let {x,y,star,say,vars,r}=state
 scene(state)
 if(star){g.beginPath();for(let i=0;i<10;i++){let t=i*Math.PI/5,a=i%2?9:19;g.lineTo(star.x+a*Math.sin(t),star.y-a*Math.cos(t))}g.closePath();g.fillStyle='#ffcb32';g.fill();g.stroke()}
 sprite(g,state)
 if(state.bg==='noche')g.fillStyle='#fff'
 g.font='bold 17px system-ui';g.fillStyle=state.bg==='noche'?'white':'#193831';g.fillText(Object.entries(vars).filter(([k])=>!state.score||state.score===k).map(([k,v])=>k+' '+v).join('   '),12,24,455)
 if(say){g.fillStyle='#193831';g.fillRect(10,312,460,38);g.fillStyle='white';g.fillText(say,21,337,437)}
}
function parse(){
 let root=[],stack=[{body:root}]
 lines().forEach((s,i)=>{
 s=s.trim();if(!s||s.startsWith('#'))return
 let [op,...args]=s.split(/\s+/),n=i+1
 if(!Object.hasOwn(colors,op))throw Error('Línea '+n+' · No conozco «'+op+'». Elige una instrucción de la lista.')
 if(op==='fin'){if(stack.length===1||args.length)throw Error('Revisa el fin de la línea '+n);stack.pop();return}
 let node={op,args,n,body:[]};stack.at(-1).body.push(node)
 if(['repetir','siempre','si'].includes(op))stack.push(node)
 if(stack.length>65)throw Error('Demasiados bloques anidados.')
 });if(stack.length>1)throw Error('Falta fin para la línea '+stack.at(-1).n);return root
}
function* run(nodes){
 let s=state,v=s.vars
 for(let {op,args:a,n,body} of nodes){
 let [x,y,z]=a,fail=m=>{throw Error('Línea '+n+' · '+m)},num=k=>{let t=v[k]??(k==='tiempo'?elapsed(s):Number(k));if(!Number.isFinite(t))fail('Necesito un número o una variable definida.');return t}
 let count=({avanzar:1,girar:1,ir:2,controles:1,color:1,repetir:1,esperar:1,poner:2,sumar:2})[op]??arity[op]??0
 if(!['decir','si','texto','mensaje'].includes(op)&&a.length!==count)fail('«'+op+'» necesita '+count+' valores.')
 function move(X,Y){
 X=Math.max(0,Math.min(480,X));Y=Math.max(0,Math.min(360,Y))
 if(s.pen){ink.strokeStyle=s.color;ink.lineWidth=s.width;ink.beginPath();ink.moveTo(s.x,s.y);ink.lineTo(X,Y);ink.stroke()}
 s.x=X;s.y=Y
 }
 yield 0
 switch(op){
 case 'ir':move(num(x),num(y));break
 case 'avanzar':move(s.x+num(x)*Math.cos(s.r),s.y+num(x)*Math.sin(s.r));break
 case 'girar':s.r+=num(x)%360*Math.PI/180;break
 case 'controles':{let d=num(x);move(s.x+d*(keys.has('derecha')-keys.has('izquierda')),s.y+d*(keys.has('abajo')-keys.has('arriba')));break}
 case 'lápiz':s.pen=true;break
 case 'levantar':s.pen=false;break
 case 'borrar':ink.clearRect(0,0,480,360);break
 case 'color':{let p={rojo:'red',azul:'blue',verde:'green',naranja:'orange',rosa:'hotpink',morado:'purple',negro:'black',azar:'hsl('+Math.random()*360+' 75% 42%)'};s.color=Object.hasOwn(p,x)?p[x]:x;if(!CSS.supports('color',s.color))fail('Prueba color azul.');break}
 case 'estrella':s.star={x:30+Math.random()*420,y:48+Math.random()*232};break
 case 'decir':s.say=a.join(' ').replace(/\$([\p{L}\d_]+)/gu,(_,k)=>String(num(k)));break
 case 'poner':case 'sumar':if(!/^\p{L}[\p{L}\d_]*$/u.test(x))fail('Usa un nombre como puntos.');v[x]=(op==='sumar'?v[x]??0:0)+num(y);break
 case 'si':{
 let ok
 if(x==='tecla'&&a.length===2)ok=keys.has(y)
 else if(a.join(' ')==='toca estrella')ok=s.star&&Math.hypot(s.x-s.star.x,s.y-s.star.y)<30
 else if(x==='toca'){let o=s.objects.get(y);ok=o&&Math.hypot(s.x-o.x,s.y-o.y)<(s.size+o.size)*.38}
 else if(x==='suelo')ok=s.ground
 else if(x==='clic')ok=pointer.down
 else if(x==='fuera')ok=s.x<0||s.x>480||s.y<0||s.y>360
 else if(x==='azar')ok=Math.random()*100<num(y)
 else if(x==='borde'&&a.length===1)ok=s.x<=15||s.x>=465||s.y<=15||s.y>=345
 else if(a.length===3&&['=','<','>','<=','>=','!='].includes(y)){let A=num(x),B=num(z);ok={'=':A===B,'<':A<B,'>':A>B,'<=':A<=B,'>=':A>=B,'!=':A!==B}[y]}
 else fail('Prueba si puntos >= 5')
 if(ok)yield* run(body);break}
 case 'repetir':{let times=num(x);if(!Number.isSafeInteger(times)||times<0)fail('Usa un entero positivo o cero.');for(let i=0;i<times;i++){yield 0;yield* run(body)}break}
 case 'siempre':while(true){yield* run(body);yield 16}
 case 'esperar':yield Math.max(1,Math.min(2147483647,num(x)*1000));break
 case 'pausa':yield 16;break
 default:action(s,op,a,num,fail,move);break
 case 'terminar':yield -1;return
 }
 }
}
function tick(){
 try{let delay=1;for(let i=0;i<500;i++){let step=iterator.next();if(step.done||step.value===-1){halt();draw();statusText.textContent='Programa terminado.';return}if(step.value){delay=step.value;break}}
 draw();timer=setTimeout(tick,delay)
 }catch(e){halt();statusText.textContent=e.message}
}
$('go').onclick=()=>{reset();statusText.textContent='En marcha';try{iterator=run(parse());tick()}catch(e){statusText.textContent=e.message}}
$('stop').onclick=()=>{halt();statusText.textContent='Detenido.'};$('reset').onclick=reset
const mapping={ArrowLeft:'izquierda',ArrowUp:'arriba',ArrowDown:'abajo',ArrowRight:'derecha',' ':'espacio'}
Object.values(mapping).forEach((k,i)=>{let b=btn($('pad'),['←','↑','↓','→','Espacio'][i],()=>{});if(i===4)b.style.width='auto';b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k)};b.onlostpointercapture=()=>keys.delete(k)})
onkeydown=e=>{if(iterator&&!state.paused&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(mapping[e.key])e.preventDefault();keys.add(mapping[e.key]||e.key.toLowerCase())}}
onkeyup=e=>keys.delete(mapping[e.key]||e.key.toLowerCase());onblur=()=>keys.clear()
$('examples').onchange=()=>{reset();change(demos[$('examples').selectedIndex])}
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([src.value],{type:'text/plain'}));a.download='Proyecto.tiza';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('openfile').onclick=()=>$('file').click()
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>100000)return alert('Máximo 100 KB');reset();visual=false;change(await f.text());e.target.value=''}
const games=[
['El salto de Pipo','Llega a la manzana. Muévete con ← → y salta con Espacio.','bosque',`fondo bosque
ir 48 290
gravedad 0.55
plataforma 0 330 480 30
plataforma 120 255 130 18
plataforma 268 180 125 18
plataforma 100 105 135 18
crear meta 🍎 145 78
siempre
  caminar 4
  si tecla espacio
    saltar 11
  fin
  física
  si toca meta
    quitar meta
    decir ¡Llegaste a la cima!
    terminar
  fin
fin`],
['Lluvia de frutas','Atrapa 8 manzanas con ← →. Evita la roca.','bosque',`fondo bosque
ir 240 302
poner frutas 0
crear fruta 🍎 220 20
crear roca 🪨 110 130
siempre
  caminar 6
  caer fruta 3
  caer roca 4
  si toca fruta
    sumar frutas 1
    sortear fruta
    desplazar fruta 0 -310
  fin
  si toca roca
    decir ¡Cuidado con la roca!
    terminar
  fin
  si frutas >= 8
    decir ¡Canasta llena!
    terminar
  fin
fin`],
['Órbita perdida','Pilota con las flechas. Recoge 5 estrellas sin chocar.','noche',`fondo noche
disfraz 🚀
poner puntos 0
estrella
crear luna 🌑 35 45
escala luna 56
velocidad luna 3 2
crear sol ☀️ 445 290
velocidad sol -2 -3
siempre
  controles 4
  avanzarObjetos
  rebote luna
  rebote sol
  si toca luna
    decir ¡Choque lunar!
    terminar
  fin
  si toca sol
    decir ¡Demasiado calor!
    terminar
  fin
  si toca estrella
    sumar puntos 1
    estrella
  fin
  si puntos >= 5
    decir ¡Misión cumplida!
    terminar
  fin
fin`],
['Isla del tesoro','Toca el mar o mueve el puntero para guiar el barco hasta 6 cofres.','mar',`fondo mar
disfraz ⛵
poner oro 0
crear cofre 💰 130 280
siempre
  seguir 4
  si toca cofre
    sumar oro 1
    sortear cofre
  fin
  si oro >= 6
    decir ¡Tesoro recuperado!
    terminar
  fin
fin`],
['Junta las estrellas','Usa las flechas para recoger 5 estrellas.','noche','fondo noche\n'+demos[0]],
['Flor de colores','Prueba cambiando el número de pétalos.','',demos[1]],
['Mi primer saludo','Cambia el mensaje y ejecuta el programa.','',demos[2]],
['En blanco','Elige un bloque o escribe tu propio programa.','','']]
function loadGame(i,play=false){
 const [name,hint,bg,source]=games[i]
 reset();change(source);$('examples').selectedIndex=i;$('titleBox').value=name;$('hint').textContent=hint
 state.bg=bg;state.size=88;draw()
 $('gallery').close()
 if(play){document.body.classList.add('playing');$('go').click()}
}
$('examples').replaceChildren()
games.forEach(([name,hint,bg,source],i)=>{
 $('examples').add(new Option(name,i))
 const card=document.createElement('div');card.className='card '+bg
 const title=document.createElement('h3');title.textContent=name
 const p=document.createElement('p');p.textContent=hint
 card.append(title,p);$('catalog').append(card)
 if(source)btn(card,'▶ Jugar',()=>loadGame(i,true))
 btn(card,'Editar',()=>loadGame(i))
})
$('examples').onchange=e=>loadGame(e.target.selectedIndex)
$('arcade').onclick=()=>$('gallery').showModal()
$('expand').onclick=()=>document.body.classList.toggle('playing')
$('back').onclick=()=>document.body.classList.remove('playing')
$('again').onclick=()=>$('go').click()
$('pause').onclick=()=>{
 if(!iterator)return
 if(state.paused){state.start+=performance.now()-state.paused;state.paused=0;$('pause').textContent='Ⅱ Pausa';tick()}
 else{clearTimeout(timer);state.paused=performance.now();$('pause').textContent='▶ Seguir'}
}
$('theme').onchange=()=>{document.body.dataset.theme=$('theme').value;try{localStorage.tizaTheme=$('theme').value}catch{}}
try{$('theme').value=localStorage.tizaTheme||'Cuaderno'}catch{}
$('theme').onchange()
$('find').oninput=e=>{
 let q=e.target.value.trim().toLowerCase()
 for(let d of document.querySelectorAll('aside details')){
 let any=false
 for(let b of d.querySelectorAll('button')){let ok=b.textContent.toLowerCase().includes(q);b.style.display=ok?'':'none';any||=ok}
 d.hidden=!any;d.open=q?any:d===document.querySelector('aside details')
 }
}
$('share').onclick=async()=>{
 let url=location.origin+'/#jugar='+encodeURIComponent(src.value)
 if(url.length>12000)return alert('Usa Guardar .tiza para compartir programas grandes.')
 try{await navigator.clipboard.writeText(url);statusText.textContent='Enlace copiado. Quien lo reciba podrá ver el código.'}catch{prompt('Copia el enlace de tu programa',url)}
}
function shared(){
 if(!location.hash.startsWith('#jugar=')||location.hash.length>12000)return
 try{
 const code=decodeURIComponent(location.hash.slice(7))
 if(code.split('\n').length>500)throw Error()
 reset();visual=false;change(code);$('hint').textContent='Programa compartido · Revisa el código antes de ejecutar.';$('titleBox').value=''
 }catch{statusText.textContent='Enlace incompleto o demasiado largo.'}
}
addEventListener('hashchange',shared)
loadGame(0);shared()


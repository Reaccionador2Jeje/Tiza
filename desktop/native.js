let savedText=src.value
function desktopSend(op){
 window.webkit.messageHandlers.tiza.postMessage(JSON.stringify([op,src.value,src.value!==savedText]))
}
function desktopOpen(text){
 reset();visual=false;change(text);savedText=src.value;historyStack.length=0
 $('examples').selectedIndex=-1
 $('hint').textContent='Proyecto local · Revisa el código antes de ejecutarlo.'
 statusText.textContent='Abierto en Tiza'
}
function desktopSaved(code){savedText=code;statusText.textContent='Proyecto guardado.'}
$('openfile').onclick=()=>desktopSend('open')
$('save').onclick=()=>desktopSend('save')
$('copy').onclick=()=>desktopSend('copy')
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey)return
 const key=e.key.toLowerCase()
 if(key==='s'||key==='o'){
  e.preventDefault();e.stopImmediatePropagation()
  desktopSend(key==='o'?'open':e.shiftKey?'copy':'save')
 }
},true)
const originalLoad=loadGame
loadGame=function(i,play){
 if(src.value!==savedText&&!confirm('¿Descartar los cambios sin guardar?'))return
 originalLoad(i,play)
 savedText=src.value
 desktopSend('new')
}

'use strict'
const $=s=>document.querySelector(s), dialog=$('dialog'), main=$('main')
const key='calendario-marvel-v1'
const icons={
 settings:'M10 2h4l.6 2.5 2.2 1.3 2.4-.7 2 3.6-1.8 1.9v2.8l1.8 1.9-2 3.6-2.4-.7-2.2 1.3L14 22h-4l-.6-2.5-2.2-1.3-2.4.7-2-3.6 1.8-1.9v-2.8L2.8 8.7l2-3.6 2.4.7 2.2-1.3z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',
 cal:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M8 15h3',
 film:'M3 4h18v16H3z M7 4v16 M17 4v16 M3 9h4 M3 15h4 M17 9h4 M17 15h4 M7 12h10',
 star:'M12 2l3 6.4 7 1-5 5 1.1 7L12 18l-6.1 3.4 1.1-7-5-5 7-1z',
 note:'M4 3h16v13l-5 5H4z M8 8h8 M8 12h6 M15 21v-5h5',
 left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6',down:'M5 9l7 7 7-7',
 more:'M5 12h.5 M12 12h.5 M19 12h.5',check:'M5 12l5 5L19 7',x:'M6 6l12 12M6 18L18 6',
 clock:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0 M12 7v5l3 2'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names='Dezembro Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ')
const month=i=>names[i]+' de '+(i?2027:2026)
const now=()=>{let d=new Date();return Math.max(0,Math.min(12,(d.getFullYear()-2026)*12+d.getMonth()-11))}
const done=t=>t.vistos.length===(t.ep||1),count=a=>a.filter(done).length
let state={lista:agenda,mes:null,notas:'',estreia:'2027-12-16'},tab=0,timer,blocked=false
function valid(d){
 if(!d||d.lista?.length!==14||!Array.isArray(d.lista)||typeof d.notas!=='string'||!(d.mes===null||Number.isInteger(d.mes)&&d.mes>=0&&d.mes<=12))throw Error()
 if(/^\d\d\/\d\d\/\d{4}$/.test(d.estreia))d.estreia=d.estreia.split('/').reverse().join('-')
 if(!/^\d{4}-\d\d-\d\d$/.test(d.estreia)||new Date(d.estreia).toISOString().slice(0,10)!==d.estreia)throw Error()
 for(let m of d.lista){
  if(typeof m.nota!=='string'||!Array.isArray(m.itens)||typeof m.tema!=='string')throw Error()
  for(let t of m.itens)if(typeof t.nome!=='string'||!t.nome.trim()||!Number.isInteger(t.ep)||t.ep<0||t.ep>999||!Array.isArray(t.vistos)||new Set(t.vistos).size!==t.vistos.length||!t.vistos.every(n=>Number.isInteger(n)&&n>0&&n<=(t.ep||1)))throw Error()
 }
 return d
}
try{let raw=localStorage.getItem(key);if(raw)state=valid(JSON.parse(raw))}catch{blocked=true;alert('Não foi possível ler os dados. Importe uma cópia nos ajustes para voltar a salvar.')}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(state))}
 catch{notify('Não foi possível salvar. Exporte uma cópia nos ajustes.')}
}
function notify(msg){clearTimeout(timer);$('output').textContent=msg;$('output').hidden=false;timer=setTimeout(()=>$('output').hidden=true,3300)}
const idx=()=>state.mes??now(), group=()=>state.lista[tab===2?13:idx()]
function meter(title,a){
 const n=count(a),p=a.length?n/a.length*100:0
 return '<div class="meter">'+title+'<span>'+n+' de '+a.length+' &nbsp;·&nbsp; '+Math.round(p)+'%</span></div><div class="track"><div style="width:'+p+'%;'+(p===100?'background:var(--green)':'')+'"></div></div>'
}
function clock(){
 let d=new Date(),days=(Date.parse(state.estreia)-Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/86400000
 $('#time').innerHTML=icon('clock')+(days<0?'Estreia em '+state.estreia.split('-').reverse().join('/'):days===0?'Estreia hoje!':days===1?'Falta 1 dia':'Faltam '+days+' dias')
}
const btn=(cmd,txt,cls='',label='',off=false)=>'<button type="button" data-c="'+cmd+'" class="'+cls+'" '+(label?'aria-label="'+esc(label)+'"':'')+(off?' disabled':'')+'>'+txt+'</button>'
const navMonth=()=>'<div class="row">'+btn('prev',icon('left'),'','Mês anterior',idx()===0)+btn('months',month(idx())+icon('down'),'center')+btn('next',icon('right'),'','Próximo mês',idx()===12)+'</div>'
function render(){
 clock()
 let m=group(),a=m.itens,all=state.lista.slice(0,13).flatMap(m=>m.itens)
 $('#hero').hidden=tab!==0
 $('#total').innerHTML=meter('Progresso da maratona',all)
 $('nav').innerHTML=['Maratona','Meses','Extras','Notas'].map((x,i)=>btn('tab:'+i,icon(['film','cal','star','note'][i])+x,i===tab?'active':'')).join('')
 if(tab===1){
  main.innerHTML='<h2>Cronograma</h2>'+btn('auto','Voltar ao mês atual','link')+state.lista.slice(0,13).map((v,k)=>btn('go:'+k,'<span>'+month(k)+'</span><span class="muted">'+count(v.itens)+' / '+v.itens.length+'</span>','action row')).join('')
  return
 }
 if(tab===3){
  main.innerHTML=navMonth()+'<h2>Notas do mês</h2><textarea id="local" placeholder="O que vocês acharam?"></textarea><h2>Notas da maratona</h2><textarea id="global" placeholder="Ideias para a próxima sessão…"></textarea><p>Salvas neste aparelho enquanto você escreve.</p>'
  $('#local').value=m.nota;$('#global').value=state.notas
  $('#local').oninput=e=>{m.nota=e.target.value;save()}
  $('#global').oninput=e=>{state.notas=e.target.value;save()}
  return
 }
 main.innerHTML=(tab===2?'<h2>Extras</h2><p>Os extras não entram na meta da maratona.</p>':navMonth())+
 '<div style="margin-top:12px">'+meter(esc(m.tema),a)+'</div>'+
 (a.length&&a.every(done)?'<div class="win">✓ Vocês conseguiram!</div>':'')+
 '<div class="group">'+a.map((t,i)=>'<article>'+btn('toggle:'+i,'<span class="circle">'+(done(t)?icon('check'):'')+'</span><span class="name">'+esc(t.nome)+'</span>','check '+(done(t)?'done':''),(done(t)?'Desmarcar ':'Concluir ')+t.nome)+(t.ep?btn('eps:'+i,t.vistos.length+'/'+t.ep+' ep.','ep','Episódios de '+t.nome):'')+btn('edit:'+i,icon('more'),'muted','Editar '+t.nome)+'</article>').join('')+'</div>'+
 '<div class="flex">'+btn('add','＋ Adicionar','link')+(tab===0&&idx()<12&&a.some(t=>!done(t))?btn('move','Transferir pendentes','muted'):'')+'</div>'
}
function modal(title,body){
 dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close',icon('x'),'','Fechar')+'</div>'+body
 if(!dialog.open)dialog.showModal()
}
function episodes(i){
 let t=group().itens[i]
 modal(t.nome,'<p>'+t.vistos.length+' de '+t.ep+' episódios</p>'+Array.from({length:t.ep},(_,n)=>btn('episode:'+i+':'+(n+1),(t.vistos.includes(n+1)?'✓ ':'')+'Episódio '+(n+1),t.vistos.includes(n+1)?'win':'')).join(''))
}
function editor(i){
 const a=group().itens,t=a[i]
 modal(t?'Editar título':'Adicionar título','<form><label>Título<input name="title" required value="'+esc(t?.nome||'')+'"></label><label>Episódios (0 para filme ou tarefa)<input name="ep" type="number" required min="0" max="999" value="'+(t?.ep||0)+'"></label>'+(t?'<label>Posição<select name="pos">'+a.map((_,k)=>'<option '+(k===i?'selected':'')+'>'+(k+1)+'</option>').join('')+'</select></label>':'')+'<button class="primary">Salvar</button></form>'+(t?btn('delete:'+i,'Remover título','danger'):''))
 $('form').onsubmit=e=>{
  e.preventDefault()
  const f=new FormData(e.target),nome=f.get('title').trim(),ep=Number(f.get('ep'))
  if(!nome)return alert('Digite o título.')
  if(t&&t.vistos.some(n=>n>(ep||1))&&!confirm('Descartar as marcações acima do novo limite?'))return
  if(t)a.splice(i,1)
  a.splice(t?Number(f.get('pos'))-1:a.length,0,{nome,ep,vistos:(t?.vistos||[]).filter(n=>n<=(ep||1))})
  dialog.close();save();render()
 }
}
$('#settings').innerHTML=icon('settings')
$('#settings').onclick=()=>{
 modal('Ajustes','<label>Cabeçalho só neste aparelho<input id="personal" maxlength="34" placeholder="Calendário Marvel"></label><label>Estreia de Guerras Secretas<input id="date" type="date" max="9999-12-31" value="'+state.estreia+'"></label><p>As notas e o progresso ficam neste aparelho. Exporte uma cópia antes de apagar dados ou mudar de aparelho. A cópia inclui suas notas.</p>'+btn('export','Compartilhar cópia','primary')+btn('import','Importar cópia ou Scriptable')+'<p>Para instalar no iPhone, abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início. Faça a primeira abertura com internet.</p>')
 $('#personal').value=localStorage.getItem(key+'-header')||''
 $('#personal').oninput=e=>{
  localStorage.setItem(key+'-header',e.target.value)
  $('header span').textContent=e.target.value.trim()||'Calendário Marvel'
 }
 $('#date').onchange=e=>{if(e.target.value&&e.target.validity.valid){state.estreia=e.target.value;save();clock()}}
}
function restore(raw){
 let incoming
 try{incoming=valid(JSON.parse(raw))}catch{return alert('Cópia inválida. Confira se o texto está completo.')}
 if(!confirm('Substituir os títulos, as marcações, as notas e os ajustes deste aparelho?'))return
 state=incoming;blocked=false;tab=0;dialog.close();save();render()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-c]');if(!b)return
 const [cmd,v,u]=b.dataset.c.split(':'),i=Number(v),n=Number(u),m=group(),a=m.itens,t=a[i],was=a.every(done)
 switch(cmd){
 case 'tab':tab=i;window.scrollTo(0,0);break
 case 'months':return modal('Escolher mês',btn('auto','Mês automático','link')+names.map((_,k)=>btn('pick:'+k,month(k))).join(''))
 case 'go':tab=0;window.scrollTo(0,0)
 case 'pick':state.mes=i;dialog.close();break
 case 'auto':state.mes=null;if(tab===1)tab=0;dialog.close();break
 case 'prev':state.mes=idx()-1;break
 case 'next':state.mes=idx()+1;break
 case 'toggle':t.vistos=done(t)?[]:Array.from({length:t.ep||1},(_,j)=>j+1);break
 case 'eps':return episodes(i)
 case 'episode':t.vistos=t.vistos.includes(n)?t.vistos.filter(k=>k!==n):[...t.vistos,n];episodes(i);break
 case 'close':return dialog.close()
 case 'add':return editor(-1)
 case 'edit':return editor(i)
 case 'delete':if(!confirm('Remover '+t.nome+' e seu progresso?'))return;a.splice(i,1);dialog.close();break
 case 'move':if(!confirm('Mover pendentes para '+month(idx()+1)+' com os episódios já vistos?'))return
 state.lista[idx()+1].itens.push(...a.filter(x=>!done(x)));m.itens=a.filter(done);notify('Pendentes transferidos para '+month(idx()+1));break
 case 'export':{
 const raw=JSON.stringify(state),file=new File([raw],'maratona.json',{type:'application/json'})
 if(navigator.canShare?.({files:[file]})){
 try{await navigator.share({files:[file]});return}catch(err){if(err.name==='AbortError')return}
 }
 const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
 }
 case 'import':
 modal('Importar progresso','<label>Escolha uma cópia JSON<input id="file" type="file" accept=".json,application/json"></label><p>Ou use Configurações → Copiar progresso no script Marvel e cole abaixo.</p><textarea id="paste" placeholder="Cole a cópia aqui"></textarea>'+btn('paste','Importar texto','primary'))
 $('#file').onchange=async e=>{const f=e.target.files[0];if(f)restore(await f.text())};return
 case 'paste':return restore($('#paste').value)
 }
 if(!was&&a.every(done)&&a.length&&['episode','toggle'].includes(cmd))notify('🎉 Vocês concluíram '+m.tema+'!')
 save();render()
})
function sky(){
 const c=$('canvas'),ctx=c.getContext('2d')
 c.width=960;c.height=460
 const g=ctx.createRadialGradient(730,235,162,730,235,670)
 ;['#ffdbc4','#ff4932','#ab101d','#4c0716','#1a0c14','#120d14'].forEach((col,i)=>g.addColorStop([0,.04,.16,.38,.76,1][i],col))
 ctx.fillStyle=g;ctx.fillRect(0,0,960,460)
 let seed=57
 const rnd=()=> (seed=(seed*16807)%2147483647)/2147483647
 for(let n=0;n<1250;n++){
 ctx.fillStyle='rgba(255,222,190,'+rnd()*.85+')';let r=rnd()**5*3+.6
 ctx.fillRect(rnd()*960,rnd()*460,r,r)
 }
 ctx.translate(730,235);ctx.rotate(-.39)
 function ring(start,end){
 for(let n=0;n<130;n++){
 ctx.beginPath();let r=226+rnd()**2*210
 ctx.ellipse(0,0,r,r*.177,0,start,end);ctx.strokeStyle='rgba(255,182,141,'+rnd()*.46+')';ctx.lineWidth=rnd()*2;ctx.stroke()
 }}
 ring(Math.PI,2*Math.PI)
 const planet=ctx.createRadialGradient(30,40,20,0,0,171)
 planet.addColorStop(0,'#080810');planet.addColorStop(.75,'#160b15');planet.addColorStop(.95,'#571023');planet.addColorStop(1,'#ff7551')
 ctx.fillStyle=planet;ctx.beginPath();ctx.arc(0,0,170,0,Math.PI*2);ctx.fill()
 ring(0,Math.PI)
 ctx.fillStyle='#fff3db';ctx.shadowColor='#ffbc73';ctx.shadowBlur=15
 ctx.fillRect(-278,40,160,3);ctx.fillRect(-173,16,3,51)
}
try{$('header span').textContent=localStorage.getItem(key+'-header')?.trim()||'Calendário Marvel'}catch{}
render();sky()
let last=now()
setInterval(()=>{clock();if(last!==now()&&!dialog.open&&!document.activeElement.matches('textarea,input')){last=now();render()}},30000)
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notify('Conecte-se para ativar o modo offline.'))

const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
document.addEventListener('error',e=>{
 const img=e.target
 if(!img||img.tagName!=='IMG'||!img.src)return
 const step=Number(img.dataset.fb||0)
 const file=img.src.split('/').pop().split('?')[0]
 const fallbacks=['https://gcore.jsdelivr.net/gh/myrlgross76-lgtm/florence-portfolio@main/assets/'+file,'./assets/'+file]
 if(step<fallbacks.length){img.dataset.fb=String(step+1);img.src=fallbacks[step]}
},true)
function escapeText(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function poster(id,featured=false){
 const [title,time,kind]=films[id].map(escapeText)
 return '<button class="poster '+id+'" data-clip="'+id+'" aria-label="播放《'+title+'》 '+time+'"><img '+(featured?'':'loading="lazy"')+' src="'+asset(id+'.webp')+'" alt=""><span class="playtag"><i aria-hidden="true"></i>'+time+'</span><span class="caption">'+(featured?'<strong>'+title+'</strong>':'')+'</span></button>'
}
function story(id){let [title,time,kind,body]=films[id].map(escapeText);return poster(id)+'<div class="copy"><small>'+kind+'</small><h3>'+title+'</h3><p>'+body+'</p></div>'}
function drawFilms(){
 $('#picks').innerHTML=showcase.map(id=>poster(id,true)).join('')
 $('#rides').innerHTML=commercial.map(id=>'<article>'+story(id)+'</article>').join('')
 $('#cook').innerHTML=story(social[0])
 const selected=$('#ear button[aria-pressed=true]')?.dataset.work
 $('#compare').innerHTML=story(social.includes(selected)&&selected!==social[0]?selected:social[1])
 $('#gameclip').innerHTML=poster('game',true)
 $('#stats').innerHTML=stats.map(m=>'<span>'+escapeText(m)+'</span>').join('')
}
drawFilms()
function choose(selector,cb){
 let buttons=all(selector+' button')
 buttons.forEach((btn,i)=>btn.onclick=()=>{buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));cb(btn,i)})
}
choose('#ear',btn=>$('#compare').innerHTML=story(btn.dataset.work))
function art(path,label){label=escapeText(label);return '<button class="image" data-art="'+path+'" aria-label="放大查看'+label+'"><img loading="lazy" src="'+asset(path)+'" alt="'+label+'"></button>'}
$('#scenes').innerHTML=Object.entries(stages).map(([id,label])=>'<button data-shot="'+id+'" aria-pressed="'+(id==='render')+'">'+escapeText(label)+'</button>').join('')
function displayShot(id){$('#scene').innerHTML=art(id+'.webp','遗失的游乐场 · '+stages[id])}
displayShot('render')
choose('#scenes',btn=>displayShot(btn.dataset.shot))
function plate(key,label){
 return '<figure>'+art(key+'.webp',label)+'<figcaption>'+escapeText(label)+'</figcaption></figure>'
}
for(const [area,list] of Object.entries(galleries)){
 $('#'+area).innerHTML=list.map(key=>area==='frames'?art(key+'.webp',captions[key]):plate(key,captions[key])).join('')
}
const dlg=$('#viewer'), stage=$('#media')
let opener
let loadTimer, stallTimer
function clearMediaTimers(){clearTimeout(loadTimer);clearTimeout(stallTimer)}
function closePlayer(){
 clearMediaTimers()
 const v=stage.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load()}
 stage.replaceChildren()
 document.body.classList.remove('locked')

}
function dismiss(){
  if(!dlg.open)return
  closePlayer()
  dlg.close()
  opener?.focus({preventScroll:true})
}
dlg.oncancel=e=>{e.preventDefault();dismiss()}
$('#close').onclick=dismiss
dlg.onclick=e=>{if(e.target===dlg)dismiss()}
let playlist=[],position=0
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-clip],[data-art]')
 if(!btn)return
 opener=btn
 if(btn.dataset.clip){
   playlist=[...showcase,...social,...commercial,'game','outsider'].map(clip=>({clip,title:films[clip][0]}))
   position=playlist.findIndex(x=>x.clip===btn.dataset.clip)
 }else if(btn.closest('#scene')){
   playlist=Object.keys(stages).map(k=>({art:k+'.webp',title:'遗失的游乐场 · '+stages[k]}))
   position=playlist.findIndex(x=>x.art===btn.dataset.art)
 }else{
   const group=[...btn.closest('#sheep,#board,#closeups,#print,#frames').querySelectorAll('[data-art]')]
   playlist=group.map(b=>({art:b.dataset.art,title:b.querySelector('img').alt}))
   position=group.indexOf(btn)
 }
 showItem(0)
})
$('#prev').onclick=()=>showItem(-1)
$('#next').onclick=()=>showItem(1)
dlg.addEventListener('keydown',e=>{
 if(e.target.tagName==='VIDEO'||stage.classList.contains('zoom'))return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showItem(e.key==='ArrowLeft'?-1:1)}
})
function videoSources(clip){
 const local='./assets/'+clip+'.mp4'
 if(!location.hostname.endsWith('github.io'))return [local]
 const ghPath='gh/myrlgross76-lgtm/florence-portfolio@main/assets/'+clip+'.mp4'
 return [
   'https://cdn.jsdmirror.com/'+ghPath,
   'https://gcore.jsdelivr.net/'+ghPath,
   'https://fastly.jsdelivr.net/'+ghPath,
   local
 ]
}
function showItem(delta){
 position=(position+delta+playlist.length)%playlist.length
 const {clip,art,title}=playlist[position]
 $('#count').textContent=(position+1)+' / '+playlist.length
 if(dlg.open)closePlayer()
 $('#viewerTitle').textContent=title
 $('#note').textContent=clip?films[clip][3]:''
 let node=document.createElement(clip?'video':'img')
 let statusEl=null
 if(clip){
   const isLand=clip==='sport'||clip==='coast'||clip==='game'
   const sources=videoSources(clip)
   let srcIdx=0
   node.controls=true;node.playsInline=true;node.muted=false
   node.width=isLand?1280:720;node.height=clip==='game'?726:(isLand?720:1280)
   node.setAttribute('playsinline','');node.setAttribute('webkit-playsinline','');node.setAttribute('x5-playsinline','');node.setAttribute('x5-video-player-type','h5');node.setAttribute('x-webkit-airplay','allow')
   node.setAttribute('preload','auto');node.poster=asset(clip+'-first.jpg')
   node.setAttribute('aria-label',title)
   statusEl=document.createElement('div');statusEl.className='vstatus';statusEl.setAttribute('aria-live','polite')
   const showRetry=(msg)=>{
     if(!stage.contains(node))return
     const curUrl=sources[Math.min(srcIdx,sources.length-1)]
     statusEl.innerHTML=escapeText(msg)+' <button type="button" class="vretry">切换线路重试</button> <a href="'+curUrl+'" target="_blank" rel="noopener">直接打开视频</a>'
     statusEl.querySelector('.vretry').onclick=()=>{srcIdx=(srcIdx+1)%sources.length;trySource(srcIdx,true)}
   }
   const clearStatus=()=>{clearMediaTimers();if(statusEl)statusEl.textContent=''}
   const trySource=(idx,manual=false)=>{
     clearMediaTimers()
     if(!stage.contains(node)&&idx>0)return
     srcIdx=idx
     const url=sources[idx]
     node.src=manual?(url+(url.includes('?')?'&':'?')+'t='+Date.now()):url
     if(idx>0||manual){node.load();node.play().catch(()=>{})}
     if(idx>0&&statusEl)statusEl.textContent='正在切换视频加速线路（'+(idx+1)+'/'+sources.length+'）…'
     loadTimer=setTimeout(()=>{if(node.readyState<2&&stage.contains(node)&&idx===0)statusEl.textContent='视频正在加载中…'},2000)
     stallTimer=setTimeout(()=>{
       if(node.readyState<2&&stage.contains(node)){
         if(srcIdx+1<sources.length)trySource(srcIdx+1)
         else showRetry('视频加载较慢，请稍后重试。')
       }
     },4500)
   }
   node.addEventListener('canplay',clearStatus)
   node.addEventListener('playing',clearStatus)
   node.addEventListener('loadeddata',clearStatus)
   node.onerror=()=>{
     if(!node.hasAttribute('src')||!stage.contains(node))return
     clearMediaTimers()
     if(srcIdx+1<sources.length)trySource(srcIdx+1)
     else showRetry('视频加载失败，请切换网络或重试。')
   }
   trySource(0)
 }else{node.src=asset(art);node.alt=title;node.onclick=()=>stage.classList.toggle('zoom')}
 stage.className=clip?('is-video '+clip):''
 stage.replaceChildren(...(statusEl?[node,statusEl]:[node]))
 document.body.classList.add('locked');if(!dlg.open){dlg.showModal();$("#close").focus()}
 stage.scrollTop=stage.scrollLeft=0;$("#note").scrollTop=0
 if(clip)node.play().catch(()=>{})
}
const menu=$('#menu'), nav=$('#nav')
function toggle(v){menu.setAttribute('aria-expanded',v);nav.classList.toggle('opened',v)}
menu.onclick=()=>toggle(!nav.classList.contains('opened'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const anchors=all('header nav a,header .contact')
function mark(){
 let hash=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.28).pop()||anchors[0]
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)hash=anchors.at(-1)
 for(let a of anchors){if(hash===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
window.addEventListener('scroll',mark,{passive:true});window.addEventListener('resize',mark);mark()
$('#mail').href='mailto:'+mail;$('#mail').textContent=mail
let copyTimer
$('#copy').onclick=async()=>{
 clearTimeout(copyTimer)
 try{await Promise.race([navigator.clipboard.writeText(mail),new Promise((_,reject)=>setTimeout(reject,800))]);$('#copy').textContent='已复制 ✓'}
 catch{const r=document.createRange();r.selectNodeContents($('#mail'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('#copy').textContent=document.execCommand('copy')?'已复制 ✓':'已选中邮箱'}
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('#copy').textContent='复制邮箱',1500)
}

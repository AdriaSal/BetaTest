const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const desktop=matchMedia('(min-width:761px)')
const ease='cubic-bezier(.22,.75,.19,1)'
function play(el,frames,duration=650){
 if(!motion.matches)el.animate(frames,{duration,easing:ease})
}
function fit(){
 all('h1 svg').forEach(title=>{
 const box=title.firstElementChild.getBBox()
 title.setAttribute('viewBox',[box.x,8,box.width,88].join(' '))
 })
}
fit()
document.fonts.ready.then(fit)
const points=Array.from({length:60},(_,i)=>{
 const a=i*Math.PI/30,r=i%2?74:80
 return [80+Math.cos(a)*r,80+Math.sin(a)*r].join(',')
})
$('.scallop').setAttribute('d','M'+points.join('L')+'Z')
const pepper=[[2,33,2,.4],[-5,42,1,1],[8,40,.8,0],[79,88,2.4,1],[84,84,.95,0],[64,91,1.3,0],[102,32,1.4,.4],[18,28,1.1,.4],[33,99,1.8,1]]
pepper.forEach(([x,y,d,blur])=>{
 const grain=document.createElement('i')
 grain.style.cssText='left:'+x+'%;top:'+y+'%;--w:'+d+'%;--blur:'+blur+'px'
 $('.seasoning').append(grain)
})
const slides=all('.piece')
const stage=$('.stage'),food=$('.food'),home=$('#home')
const names=['Il Rollè','La Salsiccia','Gli Spiedoni']
const selection=[5,0,4]
let current=0
function change(dir){
 const prev=slides[current]
 prev.classList.remove('showing')
 prev.inert=true
 current=(current+dir+slides.length)%slides.length
 const next=slides[current]
 next.inert=false
 next.classList.add('showing')
 for(const item of slides)item.getAnimations().forEach(a=>a.cancel())
 play(prev,[{opacity:1,transform:getComputedStyle(food).transform},{opacity:0,transform:'translateX('+dir*-55+'%) rotate('+dir*-26+'deg) scale(.5)'}],430)
 play(next,[{opacity:0,transform:'translateX('+dir*55+'%) rotate('+dir*28+'deg) scale(.6)'},{opacity:1,transform:'none'}])
 $('.note span').textContent=names[current]
 $('.note').setAttribute('aria-label','Scopri '+names[current])
 $('.counter b').textContent='0'+(current+1)
 $('.counter span').style.setProperty('--pos',current*100+'%')
 play($('.note'),[{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}])
 play($('.seal'),[{transform:'rotate(-65deg) scale(.3)'},{transform:'rotate(5deg) scale(1.05)',offset:.7},{transform:'none'}])
 all('.seasoning i').forEach((el,i)=>play(el,[{translate:(i%2?60:-60)+'px '+(i%3?80:-80)+'px',opacity:0},{translate:'0 0',opacity:1}],550+i*50))
}
all('.controls button').forEach((b,i)=>b.onclick=()=>change(i?1:-1))
$('.note').onclick=()=>openProduct(selection[current])
let start=null,dx=0
function position(x,y,r){
 if(motion.matches)return
 stage.style.setProperty('--x',x+'px')
 stage.style.setProperty('--y',y+'px')
 stage.style.setProperty('--r',r+'deg')
}
home.onpointermove=e=>{
 if(start!==null){
 dx=e.clientX-start
 position(dx*.7,0,dx*.055)
 }else if(e.pointerType==='mouse'){
 const x=e.clientX/innerWidth-.5
 position(x*27,(e.clientY/innerHeight-.5)*24,x*5)
 }
}
home.onpointerleave=()=>{if(start===null)position(0,0,0)}
food.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 start=e.clientX
 dx=0
 e.target.setPointerCapture(e.pointerId)
 food.classList.add('held')
}
food.onpointerup=food.onpointercancel=e=>{
 if(start===null)return
 if(e.type==='pointerup'&&Math.abs(dx)>40)change(dx<0?1:-1)
 start=null
 food.classList.remove('held')
 position(0,0,0)
}
food.onclick=e=>{if(!e.detail||Math.abs(dx)<9)openProduct(selection[current])}
function menu(open){
 $('#menu').setAttribute('aria-expanded',open)
 $('#links').classList.toggle('open',open)
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if($('dialog').open||scrollY>home.offsetHeight/2)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 const focused=food.contains(document.activeElement)
 change(e.key==='ArrowRight'?1:-1)
 if(focused)slides[current].focus({preventScroll:true})
 }
})



const products=[
 ['salsicce','Salsiccia classica','Una speziatura delicata accompagna il gusto pieno della carne fresca. Curiamo l’impasto e controlliamo il formato di ogni salsiccia.'],
 ['salsiccesalepepe','Salsiccia sale e pepe','Sale e pepe lasciano in primo piano la carne di suino, con una nota aromatica decisa.'],
 ['luganega','Luganega','Una salsiccia lunga e sottile, da porzionare a piacere o arrotolare per la griglia.'],
 ['hamburger','Hamburger di suino','Carne fresca macinata e formata in porzioni regolari, per una cottura uniforme sulla piastra.'],
 ['spiedoni','Spiedoni','Bocconi di suino tagliati a mano e alternati a verdure, pronti per la griglia.'],
 ['rolle','Rollè','Un arrosto di suino avvolto e legato a mano, profumato al rosmarino e pronto per il forno.']
]
const modal=$('dialog')
function openProduct(i){
 const [file,name,description]=products[i]
 $('dialog img').src='assets/'+file+'.webp'
 $('dialog img').alt=name
 $('dialog h2').textContent=name
 $('dialog p').textContent=description
 $('dialog span').textContent='N° 0'+(i+1)
 $('dialog a').href='mailto:info@adriasal.it?subject='+encodeURIComponent('Informazioni su '+name)
 modal.showModal()
 modal.scrollTop=0
 play(modal,[{opacity:0,transform:'translateY(50px) rotate(4deg)'},{opacity:1,transform:'none'}],400)
}
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{
 const b=modal.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
}
let shown=0
products.forEach(([file,name],i)=>{
 const btn=document.createElement('button')
 const src='assets/'+file+'.webp'
 btn.innerHTML='<small>0'+(i+1)+'</small><img loading="lazy" src="'+src+'" alt="">'+name
 btn.onmouseenter=btn.onfocus=()=>{
 if(!desktop.matches||shown===i)return
 shown=i
 $('#preview').src=src
 $('.print span').textContent=name
 $('.print small').textContent='N° 0'+(i+1)
 play($('.print'),[{transform:'rotate(6deg) translateY(-18px)'},{transform:'none'}],480)
 }
 btn.onclick=()=>openProduct(i)
 $('.choices').append(btn)
})
all('details').forEach((detail,i)=>{
 detail.ontoggle=()=>{
 if(!detail.open)return
 all('.photo img').forEach((img,j)=>img.hidden=j!==i)
 play(all('.photo img')[i],[{transform:'scale(1.09)'},{transform:'none'}],950)
 }
})
if(!motion.matches){
 const reveal=new IntersectionObserver(entries=>{
 entries.forEach(entry=>{
 if(!entry.isIntersecting)return
 play(entry.target,[{translate:'0 40px',opacity:.1},{translate:'0 0',opacity:1}],760)
 reveal.unobserve(entry.target)
 })
 },{threshold:.12})
 all('section h2,.stack,.choices button,#azienda p,.work,footer h2').forEach(el=>reveal.observe(el))
 function scrollFrame(){
 const pos=$('.land').getBoundingClientRect().top/innerHeight
 if(pos>-1&&pos<1.5){
 const x=Math.sign(pos-.5)*Math.max(0,Math.abs(pos-.5)-.12)
 $('.panorama').style.transform='translateX('+x*7+'vw)'
 }
 if(scrollY<=home.offsetHeight){
 $('h1').style.transform='translateY('+scrollY*.23+'px)'
 food.style.rotate=scrollY*-.022+'deg'
 }
 }
 window.addEventListener('scroll',scrollFrame,{passive:true})
 scrollFrame()
 play($('.stage'),[{scale:'.72',rotate:'17deg',opacity:0},{scale:'1',rotate:'0deg',opacity:1}],950)
}




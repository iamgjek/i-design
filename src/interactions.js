import {poses as beanStates} from './features/lazy-bean/poses'
export function initInteractions(){
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function swipe(el,fn){
 let x,y
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 el.ontouchend=e=>{let t=e.changedTouches[0],d=t.clientX-x;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(t.clientY-y)*1.5){if(e.cancelable)e.preventDefault();fn(d>0?-1:1)}}
}
// Inline pictograms share the café palette. The button text is the accessible name.
function pictogram(scene,key){
 const ice='<g fill="#c6e8fa" stroke-width="1.6"><rect x="33" y="23" width="12" height="11" rx="2" transform="rotate(-16 39 28)"/><rect x="49" y="25" width="11" height="11" rx="2" transform="rotate(18 54 30)"/><rect x="42" y="34" width="11" height="10" rx="2" transform="rotate(24 47 39)"/></g>'
 const glass='<path fill="#fff" d="M26 16h44l-5 44H31Z"/><path fill="'+(key===2?'#eeb977':'#74412d')+'" d="M28 26q9-4 20 0t20 0l-4 31H32Z"/>'+(key===2?'<path fill="#fff3cf" stroke="none" d="M32 41q8 6 15 2t17 0l-1 13H33Z"/>':'')+ice+'<path d="M54 15l5-11h13M24 16h48" />'
 const sign='<path fill="#f8bd60" d="M36 12h28l10 46H47Z"/><path fill="#203454" d="M33 12h30L52 58H22Z"/><path stroke="#fff6e3" d="M38 24h16M35 32h15M33 40h11"/>'
 const symbols=[
 ['<path d="M64 29h7c20 0 9 21-5 19" fill="#fff"/><path fill="#fb672e" d="M21 26h48q0 30-18 30H39Q21 56 21 26Z"/><ellipse cx="45" cy="26" rx="24" ry="5" fill="#653b27"/><path d="M34 15q-5-3 0-10m11 10q-5-3 0-11m11 11q-5-3 0-10M16 57h58"/>',glass,glass,'<g transform="translate(-14 10) scale(.79)">'+glass+'</g><g transform="translate(23 10) scale(.79)">'+glass+'</g>'],
 [sign,'<rect x="34" y="4" width="28" height="20" rx="3" fill="#ffb655"/><path d="M40 11h16m-16 6h10M48 24v7H23v7m25-7h25v7"/><g transform="translate(-1 31) scale(.5)">'+sign+'</g><rect x="59" y="38" width="29" height="20" rx="3" fill="#a5c6e1"/><path d="M58 44h31M54 59h38"/>'],
 ['<g transform="rotate(-10 45 33)"><rect x="14" y="12" width="61" height="40" rx="6" fill="#a5c6e1"/><path d="M15 24h59" stroke-width="7"/><path d="M23 42h12"/></g><circle cx="69" cy="44" r="17" fill="#ffcd62"/><path d="M75 37q-14-4-12 4 1 3 8 3 10 6-7 8m5-19v22"/>','<circle cx="47" cy="33" r="27" fill="#ffbd56"/><circle cx="47" cy="33" r="21" fill="#fff6e3"/><path d="M47 17v16l12 7" stroke-width="4"/><circle cx="47" cy="33" r="2"/>']
 ]
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 96 68" stroke="#291d16" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="48" cy="60" rx="35" ry="4" fill="#291d16" opacity=".12" stroke="none"/>'+symbols[scene][key]+'</svg>'
}

const scenes=[
 ['08:30','第一口還沒喝，訂單來了','阿晴要一杯冰美式。選對訂單，讓吧台和收銀台一起收到。','我數到三，就能喝第一口了。',['熱美式 × 1','冰美式 × 1','冰拿鐵 × 1','冰美式 × 2'],1,'填一次，製作單和收據就都好了。','三！咦，誰把我的杯子拿走了？'],
 ['14:00','三個價錢，一杯拿鐵','阿晴傳來菜單截圖。「不是特價 135 元嗎？」店裡已經改了，另外兩處還是 150 元。','找到了。咖啡在菜單底下。',['只改外帶看板','同步三處價格'],1,'從同一份價目表更新，三處價格就一致了。','價錢對了。我的熱咖啡變冰的了。'],
 ['17:30','打烊前，阿晴又來電了','「今天幾點打烊？還有，我好像被扣了兩次款。」哪一件可以讓 AI 依店規先回答？','先別掛！這題我得查一下。',['查帳並退款','回覆打烊時間'],1,'AI 回覆營業時間，帳款問題交給店員核對。','我來查帳。你幫我看著咖啡。'],
 ['18:00','偷懶，也是一種專業。','帳核對完了，早上那杯也涼了。懶豆關了店，給自己煮了一杯新的。','這回，趁熱。']
]
const board=q('.board'),play=q('#play'),reply=q('#reply'),tabs=all('.chapters button'),seals=all('.stamps span'),auto=q('#auto')
let i=0,watch=!reduce.matches,visible=false,step=0,timer,earned=new Set()
function cast(n,line){
 const actor=q('#starBean')
 actor.src=beanStates[n].image;actor.alt='懶豆・'+beanStates[n].pose
 q('#quote').textContent=line
 if(!reduce.matches)actor.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],350)
}
function schedule(){
 clearTimeout(timer)
 if(!visible||!watch||document.hidden)return
 timer=setTimeout(()=>{
 if(i===3){go(0,true);return}
 if(step===0){step=1;play.children[scenes[i][5]].classList.add('picked');schedule()}
 else if(step===1){step=2;result(false);schedule()}
 else go(i+1,true)
 },i===3?8500:[5200,1400,3900][step])
}
function mode(){
 auto.textContent=watch?'暫停演出':'自動播放'
 q('#take').textContent=i===3?'再玩一次':'換我玩'
 q('#take').hidden=i!==3&&(!watch||step===2)
 q('#clock').textContent=scenes[i][0]+'　/　'+(watch?'示範中':i===3?'終幕':'親手集章')
}
function result(manual){
 const s=scenes[i]
 step=2
 if(manual){earned.add(i);seals[i].classList.add('inked');seals[i].textContent='✳';seals[i].ariaLabel='第'+(i+1)+'枚已取得'}
 cast(5,s[7])
 play.innerHTML=[['吧台製作單','客人收據'],['店內菜單','外帶看板','網路商店'],['AI 已回覆','店員待核對']][i].map((v,k)=>'<div class="ticket">'+v+'<b>'+['冰美式 × 1','$135',['18:00 打烊','扣款紀錄'][k]][i]+'</b></div>').join('')
 reply.className='good';reply.textContent=(manual?'集章 '+earned.size+' / 3 · ':'')+s[6];mode()
}
function go(n,demo=false){
 clearTimeout(timer);i=(n+4)%4;watch=demo;step=0
 const s=scenes[i];mode()
 tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 q('.set').dataset.scene=i
 cast([0,6,4,1][i],s[3])
 q('#task').textContent=s[1];q('#hint').textContent=s[2]
 q('#next').textContent=i===3?'回到早晨':'下一幕'
 play.replaceChildren();reply.textContent='';reply.className=''
 if(i===3){
 play.innerHTML='<a class="cta" href="#contact">聊聊你想省下的工作</a>'
 reply.textContent=earned.size===3?'三枚章集滿！今天換你準時下班。':'親手集章 '+earned.size+' / 3　·　點選任一幕就能補章。'
 }else s[4].forEach((label,k)=>{
 const b=document.createElement('button');b.className="option";b.innerHTML=pictogram(i,k)+"<span>"+label+"</span>"
 b.onclick=()=>{
 clearTimeout(timer);watch=false;step=0;mode();all('#play .picked').forEach(x=>x.classList.remove('picked'))
 if(k===s[5])result(true)
 else {all('#play .miss').forEach(x=>x.classList.remove('miss'));b.classList.add('miss');cast(6,['阿晴說，冰的，黑的，一杯！','網路商店還沒改耶。','錢的事，先讓人查清楚。'][i]);reply.textContent='再試一次，這次我幫你看。'}
 };play.append(b)
 })
 schedule()
}
tabs.forEach((b,k)=>b.onclick=()=>go(k))
q('#prev').onclick=()=>go(i-1);q('#next').onclick=()=>go(i+1)
q('#take').onclick=()=>go(i===3?0:i)
auto.onclick=()=>{watch=!watch;mode();schedule()}
q('#resetGame').onclick=()=>{earned.clear();seals.forEach((b,k)=>{b.className='';b.textContent='0'+(k+1);b.removeAttribute('aria-label')});go(0)}
swipe(board,d=>go(i+d))
go(0,watch)
const observer=new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.45;schedule()},{threshold:[0,.45]});observer.observe(board)
document.addEventListener('visibilitychange',schedule)

return ()=>{clearTimeout(timer);observer.disconnect();document.removeEventListener('visibilitychange',schedule)}
}

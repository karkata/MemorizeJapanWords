const main=document.querySelector('main')
document.querySelector('#gate').remove()
document.querySelector('small').outerHTML='<button id="lock">잠그기</button>'
main.insertAdjacentHTML('beforeend',`
<nav><button>히라가나</button><button>가타카나</button><button>단어</button></nav>
<div class="row"><div id="modes"><button>읽기</button><button>쓰기</button></div><button id="shuffle">↝ 섞기</button></div>
<section id="study">
<div class="row"><strong></strong><button id="play">▶ 발음 듣기</button></div>
<div id="question" lang="ja"></div>
<canvas width="600" height="600" aria-label="손글씨 연습장"></canvas>
<button id="clear">지우기</button>
<div id="answer"></div>
<div role="status"></div>
<button id="show" class="primary">정답 보기</button>
<div id="grade"><button>다시 연습</button><button class="primary">외웠어요</button></div>
</section>`)
const $=s=>document.querySelector(s)
const canvas=$('canvas'), pen=canvas.getContext('2d')
pen.lineWidth=16
pen.lineCap='round'
pen.strokeStyle='#163f40'
function point(e){
 const rect=canvas.getBoundingClientRect()
 return [(e.clientX-rect.left)*600/rect.width,(e.clientY-rect.top)*600/rect.height]
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pen.beginPath()
 const [x,y]=point(e)
 pen.moveTo(x+0.1,y)
 pen.lineTo(...point(e))
 pen.stroke()
}
canvas.onpointermove=e=>{
 if(canvas.hasPointerCapture(e.pointerId)&&e.buttons){
  pen.lineTo(...point(e))
  pen.stroke()
 }
}
$('#clear').onclick=()=>pen.clearRect(0,0,600,600)
$('#lock').onclick=()=>location.reload()
let tab=0, writing=false, deck, total, solution, sound
function start(){
 deck=tab===2?words.slice():kana.map((k,i)=>[tab?String.fromCharCode(k.charCodeAt(0)+96):k,k,roman[i]])
 total=deck.length
 render()
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{
 tab=i
 writing=false
 start()
})
document.querySelectorAll('#modes button').forEach((b,i)=>b.onclick=()=>{
 writing=!!i
 start()
})
$('#shuffle').onclick=()=>{
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 render()
}
function render(){
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',tab===i))
 document.querySelectorAll('#modes button').forEach((b,i)=>b.setAttribute('aria-pressed',writing===!!i))
 $('#modes').hidden=tab===2
 $('#grade').hidden=true
 $('#show').hidden=false
 $('#show').textContent=deck.length?'정답 보기':'처음부터 연습'
 $('strong').textContent=(total-deck.length)+' / '+total+' 완료'
 $('#answer').textContent=''
 $('[role=status]').textContent=''
 $('#clear').click()
 canvas.hidden=$('#clear').hidden=!writing||!deck.length
 $('#play').hidden=$('#shuffle').hidden=!deck.length
 const q=$('#question')
 q.className=writing||!deck.length?'small':tab===2?'word':''
 if(!deck.length){q.textContent='모두 외웠어요!';return}
 const [text,reading,meaning]=deck[0]
 sound=reading
 q.textContent=writing?meaning:text
 solution=writing?text:tab===2?reading+' · '+meaning:meaning
}
$('#show').onclick=()=>{
 if(!deck.length)return start()
 $('#answer').textContent=solution
 $('#answer').className=writing?'sample':''
 $('#grade').hidden=false
 $('#show').hidden=true
}
document.querySelectorAll('#grade button').forEach((b,i)=>b.onclick=()=>{
 const card=deck.shift()
 if(!i)deck.push(card)
 render()
})
$('#play').onclick=()=>{
 const status=$('[role=status]')
 const fail=()=>status.textContent='기기의 음성 합성 설정에서 일본어 음성을 설치해 주세요.'
 if(!window.speechSynthesis)return fail()
 speechSynthesis.cancel()
 const utterance=new SpeechSynthesisUtterance(sound)
 utterance.lang='ja-JP'
 utterance.rate=0.8
 const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ja'))
 if(voice)utterance.voice=voice
 utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()}
 speechSynthesis.speak(utterance)
}
start()


const main=document.querySelector('main')
document.querySelector('#gate').remove()
document.querySelector('small').outerHTML='<button id="lock">잠그기</button>'
main.insertAdjacentHTML('beforeend',`
<nav><button>히라가나</button><button>가타카나</button><button>단어</button></nav>
<div id="saveError" role="alert"></div>
<div class="row"><select id="range" aria-label="학습 범위"></select><button id="records"></button></div>
<dialog><button id="close">닫기</button><h2>학습 기록</h2><p>학습 완료 · 테스트와 복습 정답률</p><div id="stats"></div></dialog>
<div id="steps"><button>학습</button><button>연습</button><button>테스트</button><button>복습</button></div>
<section id="study">
<div class="row"><strong></strong><button id="play">▶ 발음 듣기</button></div>
<div id="modes"><button>읽기</button><button>쓰기</button><button>듣기</button></div>
<div id="question" lang="ja"></div>
<div id="hint"></div>
<div id="choices"></div>
<canvas width="600" height="600" aria-label="손글씨 연습장"></canvas>
<div id="tools"><button id="undo">한 획 취소</button><button id="clear">지우기</button></div>
<button id="check" class="primary">채점하기</button><div id="answer" aria-live="polite"></div>
<div role="status"></div>
<button id="show" class="primary">정답 보기</button>
<button id="skip">나중에 복습</button><button id="repeat">획순 다시 보기</button><div id="actions"><button id="back">이전</button><button class="primary" id="next">다음</button></div>
</section>
<small id="credit" hidden>획순 자료 · <a href="https://github.com/funclosure/kanakana-strokes">KanjiVG / Ulrich Apel · Kanakana</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></small>`)
const $=s=>document.querySelector(s)
const canvas=$('canvas'), pen=canvas.getContext('2d')
pen.lineWidth=16
pen.lineCap='round'
function point(e){
 const rect=canvas.getBoundingClientRect()
 return [(e.clientX-rect.left)*600/rect.width,(e.clientY-rect.top)*600/rect.height]
}
const lines=[]
let active=null,model
const shapes=await (await fetch('./kana-strokes.json')).json()
function redraw(highlight=-1){
 pen.clearRect(0,0,600,600)
 guide()
 for(const [index,line] of lines.entries()){
  pen.strokeStyle=index===highlight?'#cf4527':'#163f40'
  pen.beginPath()
  pen.moveTo(line[0][0]+.1,line[0][1])
  for(const p of line)pen.lineTo(...p)
  pen.stroke()
 }
}
function resetResult(){
 $('#answer').replaceChildren()
 $('#answer').className=''
 $('#show').hidden=false
 $('#check').hidden=false
}
canvas.onpointerdown=e=>{
 if(active!==null||e.button!==0)return
 resetResult()
 active=e.pointerId
 canvas.setPointerCapture(active)
 lines.push([point(e)])
 redraw()
}
canvas.onpointermove=e=>{
 if(e.pointerId!==active)return
 lines.at(-1).push(point(e))
 redraw()
}
canvas.onpointerup=e=>{
 if(e.pointerId!==active)return
 lines.at(-1).push(point(e))
 active=null
 redraw()
 if(practice&&s.level<2){
  const ref=shapes.kana[solution].strokes[lines.length-1]
  if(!ref){$('#answer').textContent='획이 많아요. 한 획 취소를 눌러 주세요.';return}
  const input=sample(lines.at(-1)).map(p=>p.map(x=>x/600))
  const target=sample(ref.path).map(p=>p.map(x=>x/109))
  const match=compare([input],[target])
  if(match.score>.13||match.reversed>=0){
   redraw(lines.length-1)
   $('#answer').textContent=match.score>.13?'표시된 획의 위치와 순서를 확인하세요.':'표시된 획의 방향을 확인하세요.'
  }
 }
}
canvas.onlostpointercapture=e=>{
 if(e.pointerId===active){active=null;lines.pop();redraw()}
}
$('#undo').onclick=()=>{
 active=null
 lines.pop()
 redraw()
 resetResult()
}
$('#clear').onclick=()=>{
 lines.length=0
 $('#undo').click()
}
function example(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 109 109')
 svg.setAttribute('aria-label',solution+' 획순')
 shapes.kana[solution].strokes.forEach(({path,start},i)=>{
  const stroke=document.createElementNS(svg.namespaceURI,'path')
  stroke.setAttribute('d',path)
  stroke.setAttribute('pathLength','1')
  stroke.style.animationDelay=i*.75+'s'
  svg.append(stroke)
  const label=document.createElementNS(svg.namespaceURI,'text')
  label.setAttribute('x',start[0])
  label.setAttribute('y',start[1])
  label.textContent=i+1
  svg.append(label)
 })
 return svg
}
$('#lock').onclick=()=>location.reload()
const korean=[...'아이우에오카키쿠케코사시스세소타치츠테토나니누네노하히후헤호마미무메모야유요라리루레로와오응']
const key='mjw-progress-v1'
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
state??={tab:0,topics:[]}
let tab,s,items,groups,card,solution,sound,writing,practice,lesson,mode
const steps=['학습','연습','테스트','복습']
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{$('#saveError').textContent='저장 공간을 사용할 수 없어 이번 학습은 저장되지 않습니다.'}
}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function selectTopic(i){
 tab=state.tab=i
 items=i===2?words:kana.map((k,n)=>[i?String.fromCharCode(k.charCodeAt(0)+96):k,k,roman[n]+' · '+korean[n]])
 const starts=i===2?Array.from({length:Math.ceil(items.length/5)},(_,n)=>n*5):[0,5,10,15,20,25,30,35,38,43]
 groups=starts.map((start,n)=>items.slice(start,starts[n+1]).map((_,j)=>start+j))
 groups.push(items.map((_,j)=>j))
 s=state.topics[i]??={group:0,mode:0,stats:{},miss:{}}
 const range=$('#range')
 range.replaceChildren(...groups.map((g,n)=>new Option(n===starts.length?'전체 범위':i===2?'단어 '+(g[0]+1)+'–'+(g.at(-1)+1):g.map(j=>items[j][0]).join(' '),n)))
 range.selectedIndex=s.group
 if(!s.queue)begin(0)
 else render()
}
function begin(step){
 if(step<2)s.score=null
 if(step===2)s.score=0
 s.step=step
 s.level=0
 s.pos=0
 s.result=null
 s.queue=groups[s.group].slice()
 if(step===2)shuffle(s.queue)
 if(step===3)s.queue=s.queue.filter(j=>s.miss[j]?.length)
 render()
}
function current(){
 return s.stats[card]??={seen:false,right:0,total:0}
}
function pending(){
 return groups[s.group].filter(j=>s.miss[j]?.length).length
}
function summary(){
 $('#records').textContent='학습 '+Object.values(s.stats).filter(x=>x.seen).length+' / '+items.length+' ›'
 $('#steps').lastElementChild.textContent='복습 '+pending()
 save()
}
function bind(selector,fn){
 document.querySelectorAll(selector+' button').forEach((b,i)=>b.onclick=()=>fn(i))
}
bind('nav',selectTopic)
bind('#steps',i=>{if(i!==s.step)begin(i)})
bind('#modes',i=>{if(i!==s.mode){s.mode=i;begin(2)}})
$('#range').onchange=e=>{s.group=e.target.selectedIndex;begin(0)}
$('#records').onclick=()=>{
 $('#stats').replaceChildren(...items.map(([text],i)=>{
  const r=s.stats[i]
  const b=document.createElement('button')
  b.textContent=text+' '+(r?.seen?'✓ ':'')+(r?.total?Math.round(100*r.right/r.total)+'%':'–')+(s.miss[i]?.length?' ↻':'')
  b.onclick=()=>{
   $('dialog').close()
   s.group=groups.findIndex(g=>g.includes(i))
   $('#range').selectedIndex=s.group
   begin(0)
   s.pos=s.queue.indexOf(i)
   render()
  }
  return b
 }))
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
function next(){
 if(lesson)current().seen=true
 if(practice&&writing&&s.level<2)s.level++
 else{s.pos++;s.level=0}
 s.result=null
 if(s.pos===s.queue.length&&s.step<3)begin(s.step+1)
 else render()
}
function grade(ok,message){
 if(s.result)return
 if(!practice){
  const r=current()
  r.total++
  if(ok)r.right++
  if(ok&&s.step===2)s.score++
  const misses=s.miss[card]??=[]
  if(ok)s.miss[card]=misses.filter(m=>m!==mode)
  else if(!misses.includes(mode))misses.push(mode)
 }
 s.result={ok,message,mode}
 render()
}
function choiceText(i){
 return mode===2?items[i][0]:items[i][2]
}
function choices(){
 const pool=shuffle(items.map((_,i)=>i).filter(i=>i!==card))
 const options=[card]
 for(const i of pool){
  if(!options.some(j=>choiceText(j)===choiceText(i)))options.push(i)
  if(options.length===4)break
 }
 for(const i of shuffle(options)){
  const b=document.createElement('button')
  b.textContent=choiceText(i)
  b.onclick=()=>grade(i===card,i===card?'정답입니다!':'오답 · 선택한 답 '+choiceText(i))
  $('#choices').append(b)
 }
}
function guide(){
 if(!practice||!writing||s.level===2)return
 pen.save()
 pen.scale(600/109,600/109)
 pen.lineWidth=5
 shapes.kana[solution].strokes.forEach(({path,start},i)=>{
  pen.strokeStyle=s.level?'#e2e7e3':'#a4bdb5'
  pen.stroke(new Path2D(path))
  if(i===lines.length){
   pen.fillStyle='#e85237'
   pen.beginPath()
   pen.arc(...start,2.4,0,Math.PI*2)
   pen.fill()
  }
 })
 pen.restore()
}
function pressed(selector,index){
 document.querySelectorAll(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
function render(){
 pressed('nav',tab)
 pressed('#steps',s.step)
 pressed('#modes',s.mode)
 $('#modes').hidden=s.step!==2
 $('#modes button:nth-child(2)').hidden=tab===2
 lesson=s.step===0
 practice=s.step===1
 card=s.queue[s.pos]
 const done=card===undefined
 mode=s.result?.mode??(s.step===3?s.miss[card]?.[0]:s.mode)
 writing=!done&&tab!==2&&(practice||(!lesson&&mode===1))
 const result=s.result
 const drawing=writing&&!result
 active=null
 lines.length=0
 canvas.hidden=$('#tools').hidden=$('#check').hidden=!drawing
 $('#credit').hidden=tab===2||done
 $('#play').hidden=done
 $('#show').hidden=!drawing
 $('#choices').replaceChildren()
 const q=$('#question'),answer=$('#answer'),hint=$('#hint'),advance=$('#next')
 answer.replaceChildren()
 answer.className=result?.ok?'correct':''
 hint.textContent=''
 $('[role=status]').textContent=''
 $('#back').hidden=!lesson||!s.pos
 advance.hidden=!done&&!lesson&&!result
 $('#skip').hidden=!practice||done||!!result?.ok
 $('#repeat').hidden=true
 $('strong').textContent=done?'복습 완료':steps[s.step]+' · '+(s.pos+1)+' / '+s.queue.length
 summary()
 q.className='small'
 if(done){
  if(s.score!=null)hint.textContent='최근 테스트 · '+s.score+' / '+groups[s.group].length+' 정답'
  q.textContent=pending()?'한 번 더 연습해요':'복습할 항목이 없어요'
  advance.textContent=pending()?'남은 오답 복습':s.group<groups.length-2?'다음 범위 학습':'다시 학습'
  advance.onclick=()=>{
   if(pending())return begin(3)
   if(s.group<groups.length-2)s.group++
   $('#range').selectedIndex=s.group
   begin(0)
  }
  return
 }
 const [text,reading,meaning]=items[card]
 solution=text
 sound=reading
 const info=tab===2?reading+' · '+meaning:meaning
 advance.onclick=next
 advance.textContent=practice&&writing&&s.level<2?'다음 단계':s.pos+1<s.queue.length?'다음':s.step===3?'복습 마치기':steps[s.step+1]+' 시작'
 if(lesson||result){
  q.textContent=text
  q.className=tab===2?'word':'learn'
  hint.textContent=info
  if(result)answer.textContent=result.message
  if(tab!==2){
   answer.append(example())
   $('#repeat').hidden=false
  }
  if(result&&!result.ok&&practice){
   advance.textContent='다시 연습'
   advance.onclick=()=>{s.result=null;render()}
  }
 }else if(drawing){
  q.textContent=meaning
  hint.textContent=practice?['① 빨간 점부터 따라 쓰세요','② 흐린 선을 따라 쓰세요','③ 기억해서 써 보세요'][s.level]:'기억해서 써 보세요'
  redraw()
 }else{
  q.textContent=!practice&&mode===2?'발음을 듣고 고르세요':text
  if(practice||mode!==2)q.className=tab===2?'word':'learn'
  if(practice)hint.textContent=reading+' · 뜻을 골라 보세요'
  if(practice)mode=0
  choices()
 }
}
$('#skip').onclick=()=>{
 const misses=s.miss[card]??=[]
 const type=writing?1:0
 if(!misses.includes(type))misses.push(type)
 s.level=2
 next()
}
$('#repeat').onclick=()=>$('#answer svg').replaceWith(example())
$('#back').onclick=()=>{s.pos--;render()}
$('#show').onclick=()=>grade(false,practice?'획순을 보고 다시 써 보세요.':'정답 확인 · 복습에 추가했어요.')
$('#check').onclick=()=>{
 if(!lines.length){$('#answer').textContent='한 획씩 선을 그어 주세요.';return}
 model??=train(shapes.kana)
 const message=recognize(lines,solution,model,index=>redraw(index))
 if(message.startsWith('정답'))grade(true,message)
 else if(practice||message.startsWith('인식')||message.startsWith('한 획'))$('#answer').textContent=message
 else grade(false,message)
}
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
selectTopic(state.tab)

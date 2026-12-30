process.chdir(__dirname)
const {chromium}=require('playwright')
const fs=require('fs'),assert=require('assert')
const server=require('http').createServer((req,res)=>{
 const f=req.url.split('/').pop()||'index.html'
 if(!fs.readdirSync('docs').includes(f))return res.writeHead(404).end()
 res.setHeader('Content-Type',({js:'text/javascript',html:'text/html;charset=utf-8',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'})[f.split('.').pop()]||'application/octet-stream')
 res.end(fs.readFileSync('docs/'+f))
})
;(async()=>{
 server.listen(0,'127.0.0.1')
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 for(const size of [192,512]){
 const png=await p.evaluate(s=>{
 const c=document.createElement('canvas');c.width=c.height=s
 const g=c.getContext('2d');g.fillStyle='#ed6044';g.fillRect(0,0,s,s);g.fillStyle='white';g.font='bold '+s*.68+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('あ',s*.5,s*.51)
 return c.toDataURL().split(',')[1]
 },size)
 fs.writeFileSync('docs/'+size+'.png',Buffer.from(png,'base64'))
 }
 await p.goto('http://127.0.0.1:'+server.address().port+'/MemorizeJapanWords/')
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 const login=async pw=>{await p.fill('#pw',pw);await p.click('form button')}
 await login('wrong')
 await p.getByText('비밀번호를 확인해 주세요.').waitFor()
 const key=fs.readFileSync('password.txt','utf8').trim()
 await login(key)
 await p.waitForSelector('#study')
 const tap=t=>p.getByText(t,{exact:true}).tap()
 const forward=()=>p.tap('#next')
 assert.equal(await p.innerText('#question'),'あ')
 await forward()
 assert.equal(await p.innerText('#question'),'い')
 await tap('가타카나');await tap('연습')
 await p.tap('canvas')
 await tap('한 획 취소')
 await tap('정답 보기');assert.equal(await p.locator('#answer path').count(),2)
 await tap('단어')
 assert.equal(await p.innerText('#hint'),'みず · 물')
 const meanings=['물','산','꽃','하늘','비']
 for(let i=0;i<5;i++)await forward()
 for(const meaning of meanings){await tap(meaning);await forward()}
 const answers={'水':'물','山':'산','花':'꽃','空':'하늘','雨':'비'}
 const first=await p.innerText('#question')
 for(let i=0;i<5;i++){
  const right=answers[await p.innerText('#question')]
  const options=await p.locator('#choices button').allTextContents()
  await tap(i?right:options.find(x=>x!==right))
  await forward()
 }
 assert.equal(await p.innerText('#question'),first)
 await p.context().setOffline(true)
 await p.reload()
 await login(key);await p.waitForSelector('#study')
 assert.equal(await p.innerText('#question'),first)
 await tap(answers[first]);await forward()
 assert.equal(await p.innerText('#question'),'복습할 항목이 없어요')
 await tap('히라가나')
 assert.equal(await p.innerText('#question'),'い')
 await tap('테스트');await tap('듣기')
 assert.equal(await p.locator('#choices button').count(),4)
 await tap('쓰기')
 await tap('연습')
 await tap('채점하기')
 await p.getByText('한 획씩 선을 그어 주세요.').waitFor()
 await p.addScriptTag({content:fs.readFileSync('src/recognize.js','utf8')})
 const results=await p.evaluate(async()=>{
  const data=(await (await fetch('./kana-strokes.json')).json()).kana
  const examples=train(data), failures=[]
  for(const [letter,{strokes}] of Object.entries(data)){
   const lines=strokes.map(s=>sample(s.path).map(([x,y])=>[4*x+.2*y+20,4.3*y+40]))
   const check=(input,expected)=>{
    const message=recognize(input,letter,examples)
    if(!message.startsWith(expected))failures.push([letter,expected,message])
   }
   check(lines,'정답')
   check([lines[0].slice().reverse(),...lines.slice(1)],'방향')
   if(lines.length>1)check([lines[1],lines[0],...lines.slice(2)],'획순')
   const other=letter==='あ'?'い':'あ'
   if(recognize(lines,other,examples).startsWith('정답'))failures.push([letter,'오답'])
  }
  const canvas=document.querySelector('canvas'),r=canvas.getBoundingClientRect()
  for(const s of data['あ'].strokes){
   sample(s.path).forEach(([x,y],i)=>canvas.dispatchEvent(new PointerEvent(i===0?'pointerdown':i===23?'pointerup':'pointermove',{pointerId:1,clientX:r.left+x*r.width/109,clientY:r.top+y*r.height/109})))
  }
  return [Object.keys(data).length,failures]
 })
 assert.deepEqual(results,[92,[]])
 await tap('채점하기')
 await p.getByText('정답입니다! 모양과 획순이 맞아요.').waitFor()
 await forward()
 assert.match(await p.innerText('#hint'),/흐린/)
 await p.reload();await login(key)
 await p.waitForSelector('canvas')
 assert.match(await p.innerText('#hint'),/흐린/)
 await tap('테스트')
 assert(await p.isVisible('canvas'))
 await tap('정답 보기')
 assert.equal(await p.innerText('#steps button:last-child'),'복습 1')
 console.log('passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())

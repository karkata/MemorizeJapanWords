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
 await tap('정답 보기');assert.equal(await p.innerText('#answer'),'a')
 await tap('다시 연습');assert.equal(await p.innerText('#question'),'い')
 await tap('가타카나');await tap('쓰기')
 await p.tap('canvas')
 await p.waitForFunction(()=>document.querySelector('canvas').getContext('2d').getImageData(290,290,20,20).data.some(x=>x))
 await tap('정답 보기');assert.equal(await p.innerText('#answer'),'ア')
 console.log('height',await p.evaluate(()=>document.body.scrollHeight))
 await tap('단어');await tap('정답 보기');assert.equal(await p.innerText('#answer'),'みず · 물')
 await tap('외웠어요');assert.equal(await p.innerText('#question'),'山')
 await p.context().setOffline(true)
 await p.reload()
 await login(key);await p.waitForSelector('#study')
 console.log('passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())




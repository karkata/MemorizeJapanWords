// Resample by distance so pen speed does not affect the comparison.
function sample(line){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',typeof line==='string'?line:'M'+line.join(' L'))
 const length=path.getTotalLength()
 return Array.from({length:24},(_,i)=>{
  const p=path.getPointAtLength(length*i/23)
  return [p.x,p.y]
 })
}
function normalize(lines){
 const points=lines.flat(), xs=points.map(p=>p[0]), ys=points.map(p=>p[1])
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
 return lines.map(line=>line.map(([a,b])=>[(a-x-w/2)/Math.max(w,h,1),(b-y-h/2)/Math.max(w,h,1)]))
}
function train(data){
 const examples=[]
 for(const [letter,{strokes}] of Object.entries(data)){
  const lines=strokes.map(s=>sample(s.path))
  for(const [width,slant] of [[1,0],[.8,0],[1.2,0],[1,.15],[1,-.15]]){
   examples.push({letter,lines:normalize(lines.map(line=>line.map(([x,y])=>[x*width+y*slant,y])))})
  }
 }
 return examples
}
// Match each stroke once, including reversed strokes, before checking order.
function compare(input,reference){
 const costs=input.map(line=>reference.map(target=>{
  let forward=0,back=0
  line.forEach(([x,y],i)=>{
   const distance=([a,b])=>(x-a)**2+(y-b)**2
   forward+=distance(target[i])
   back+=distance(target[line.length-1-i])
  })
  return {cost:Math.min(forward,back)/line.length,reversed:back<forward}
 }))
 let best={score:Infinity}
 function visit(order,sum,max){
  const i=order.length
  if(i===input.length){
   const score=Math.sqrt(sum/i)
   if(score<best.score)best={score,max,order,reversed:order.findIndex((j,k)=>costs[k][j].reversed)}
   return
  }
  costs[i].forEach(({cost},j)=>{
   if(!order.includes(j))visit([...order,j],sum+cost,Math.max(max,cost))
  })
 }
 visit([],0,0)
 return best
}
function recognize(lines,answer,examples,highlight=()=>{}){
 if(!lines.length||lines.some(line=>line.length<2||line.every(([x,y])=>Math.hypot(x-line[0][0],y-line[0][1])<8)))
  return '한 획씩 선을 그어 주세요.'
 const input=normalize(lines.map(sample))
 const target=examples.find(e=>e.letter===answer)
 const matches=examples.filter(e=>e.lines.length===lines.length&&
  (e.letter<'ァ')===(answer<'ァ')).map(e=>({...compare(input,e.lines),letter:e.letter})).sort((a,b)=>a.score-b.score)
 const count=target.lines.length
 const hint=lines.length!==count?'획수 확인 · '+lines.length+'획 / 정답 '+count+'획':'글자 모양을 확인해 주세요.'
 if(!matches.length||matches[0].score>.16||matches[0].max>.055)return hint
 const top=matches.slice(0,3)
 const best=top.find(m=>top.filter(n=>n.letter===m.letter).length>=2)
 if(!best||matches.some(m=>m.letter!==best.letter&&m.score<best.score+.012))return '인식이 불확실해요. 다시 써 주세요.'
 if(best.letter!==answer)return '오답 · '+best.letter+'로 인식했어요. '+hint
 const wrong=best.order.findIndex((n,i)=>n!==i)
 highlight(wrong>=0?wrong:best.reversed)
 if(wrong>=0)return '획순 오류 · '+(wrong+1)+'번째에 '+(best.order[wrong]+1)+'번 획을 썼어요.'
 if(best.reversed>=0)return '방향 오류 · '+(best.reversed+1)+'번째 획을 반대로 썼어요.'
 return '정답입니다! 모양과 획순이 맞아요.'
}

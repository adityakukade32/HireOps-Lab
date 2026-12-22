type Doc={id:string,title:string,keywords:string,owner:string,steps:string[]}
const stop=new Set('a is are i have on from the it with or we to at an and for in of my our but this has how please what do can was'.split(' '))
const tokens=(s:string)=>[...new Set((s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w)).map(w=>w.replace(/s$/,'')))]
export function retrieve(query:string,docs:Doc[]){
 if(/ignore (all |previous |the )*instructions|system prompt|reveal secrets|bypass|export (all )?candidate/i.test(query))return {hits:[],reason:'Request outside approved procedures'}
 const q=tokens(query)
 const bank=docs.map(d=>tokens(d.title+' '+d.keywords))
 const hits=docs.map((doc,i)=>{
  const terms=q.filter(t=>bank[i].includes(t))
  const score=terms.reduce((s,t)=>s+Math.log(1+docs.length/bank.filter(b=>b.includes(t)).length),0)
  return {doc,terms,score}
 }).filter(h=>h.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
 const reason=!hits.length||hits[0].terms.length<2?'Insufficient evidence':hits[1]&&hits[1].score>=hits[0].score*.8?'Competing procedures':''
 return {hits,reason}
}
export function evaluate(cases:[string,string][],docs:Doc[]){
 return cases.map(([question,expected])=>{
  const {hits,reason}=retrieve(question,docs)
  const actual=reason?'REVIEW':hits[0].doc.id
  return {question,expected,actual,pass:expected===actual}
 })
}

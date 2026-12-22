import {retrieve,evaluate} from './engine.js'
import {$,safe,feedback} from '../common.js'
const examples=[$('#q').value,'Our daily campaign spend exceeded the budget cap.','Invoice amount and tax mismatch on the billing statement.','Can you book travel for the team?']
const key='guide-log'
let docs,cases,code='',log=JSON.parse(localStorage.getItem(key)||'[]')
function history(){
 $('#log').innerHTML=log.map(r=>'<p>'+safe(r.when)+' · '+safe(r.id)+' · '+safe(r.decision)+'</p>').join('')||'<p>No decisions yet.</p>'
}
function render(doc,reason,engine){
 const id=doc?.id||'REVIEW'
 const draft=doc?doc.steps.map((s,i)=>(i+1)+'. '+s+' ['+id+']').join('\n'):'Ask for the business impact, the affected workflow and an anonymized example. Route to a human specialist.'
 $('#answer').innerHTML=`<hr><div class="row"><span class="pill ${doc?'good':'warn'}">${doc?'Matched '+id:'Human review'}</span><small>${engine}</small></div>
 <h2>${doc?doc.title:reason}</h2><p>Owner · ${doc?doc.owner:'Operations lead'}</p><pre class="note">${safe(draft)}</pre>
 <div class="actions">${doc?'<button class="primary" id="accept">Approve checklist</button>':''}<button id="escalate">Escalate</button></div><small id="decision">Decisions are recorded locally. No ticket is sent.</small>`
 function record(decision){
  log.unshift({id,decision,when:new Date().toLocaleString()})
  log=log.slice(0,50);localStorage.setItem(key,JSON.stringify(log));history()
  $('#decision').textContent=decision+' · Saved to human review log.'
  document.querySelectorAll('#answer button').forEach(b=>b.disabled=true)
 }
 if(doc)$('#accept').onclick=()=>record('Approved')
 $('#escalate').onclick=()=>record('Escalated')
}
let revision=0
function clear(){
 revision++;$('#answer').innerHTML='';$('#evidence').textContent='Run a search to inspect sources.';$('#notice').textContent=''
}
async function run(){
 clear()
 const current=revision,query=$('#q').value.trim()
 if(!docs||!query)return
 const {hits,reason}=retrieve(query,docs)
 $('#evidence').innerHTML=hits.map(h=>`<div><div class="row"><span class="pill">${h.doc.id}</span><small>${h.terms.length} matched terms</small></div><h3>${h.doc.title}</h3><div class="bar"><div style="width:${100*h.score/hits[0].score}%"></div></div><small>${safe(h.terms.join(' · '))}</small></div>`).join('')||'<p>No matching procedure.</p>'
 if(hits.length)$('#evidence').innerHTML+='<small>Relative keyword scores, not confidence probabilities.</small>'
 if(reason)return render(null,reason,'Local guard')
 if(!code)return render(hits[0].doc,'','Local retrieval')
 $('#answer').textContent='Checking retrieved procedures…'
 try{
  const res=await fetch('/api/route',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify({query,ids:hits.map(h=>h.doc.id)}),signal:AbortSignal.timeout(16000)})
  if(!res.ok)throw Error()
  const result=await res.json()
  if(current!==revision)return
  const doc=hits.find(h=>h.doc.id===result.id)?.doc
  render(doc,'Model requested review','Claude · '+result.ms+' ms')
 }catch{
  if(current===revision)render(null,'Server check failed. Review manually.','Fallback')
 }
}
$('#q').oninput=clear
$('#ticket').onsubmit=e=>{e.preventDefault();run()}
document.querySelectorAll('#examples button').forEach((b,i)=>b.onclick=()=>{$('#q').value=examples[i];run()})
$('#eval').onclick=()=>{
 const rows=evaluate(cases,docs),passed=rows.filter(r=>r.pass).length
 $('#score').innerHTML='<strong>'+passed+' / '+rows.length+' local checks passed</strong><small>Retrieval only. Model behavior is evaluated separately.</small>'
 $('#results').innerHTML='<article class="stack"><h2>Evaluation results</h2><div class="scroll"><table><thead><tr><th>Test ticket</th><th>Expected</th><th>Actual</th><th>Result</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+safe(r.question)+'</td><td>'+r.expected+'</td><td>'+r.actual+'</td><td class="'+(r.pass?'good':'warn')+'">'+(r.pass?'Pass':'Fail')+'</td></tr>').join('')+'</tbody></table></div></article>'
 $('#results').scrollIntoView({behavior:'smooth'})
}
$('#connect').onclick=()=>{
 code=code?'':(prompt('Private demo access code only. Queries will go to Claude. Never enter an API key.')||'')
 $('#mode').textContent=code?'Claude requested · Local guards':'Local retrieval · No LLM'
 $('#connect').textContent=code?'Use local mode':'Use Claude';clear()
}
try{
 [docs,cases]=await Promise.all(['playbook','cases'].map(async file=>(await fetch('./'+file+'.json')).json()))
 $('#library').innerHTML=docs.map(d=>'<div><strong>'+d.id+' · '+d.title+'</strong><ol>'+d.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></div>').join('')
 feedback('guide');history();run()
 if(location.pathname.startsWith('/guide/'))$('#connect').hidden=!(await (await fetch('/api/health')).json()).configured
}catch{$('#notice').textContent='Unable to load one or more resources. Refresh to retry.'}

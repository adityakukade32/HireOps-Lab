import {$,safe,feedback} from '../common.js'
import {parseCSV,simulate,totals} from './engine.js'
const fmt=n=>n.toLocaleString('en-IN',{maximumFractionDigits:1})
const rs=n=>'₹'+fmt(Math.round(n))
let data=[],plan='',summary=''
const measure=(r,k)=>({cpq:r.spend/r.qualified,cph:r.spend/r.hires,rate:r.applications*100/r.clicks,hires:r.hires})[k]
function chart(){
 const k=$('#metric').value,cost=k.startsWith('c')
 const valid=data.map(r=>({name:r.channel,n:measure(r,k)})).filter(r=>Number.isFinite(r.n)).sort((a,b)=>cost?a.n-b.n:b.n-a.n)
 const max=Math.max(...valid.map(r=>r.n),1)
 $('#bars').innerHTML=valid.map(r=>`<div><div class="row"><strong>${safe(r.name)}</strong><span>${cost?rs(r.n):fmt(r.n)+(k==='rate'?'%':'')}</span></div><div class="bar"><div style="width:${100*r.n/max}%"></div></div></div>`).join('')||'<p>No measurable channels.</p>'
 $('#legend').textContent=(cost?'Lower is better. ':'Higher is better. ')+(data.length-valid.length)+' channels excluded for a zero denominator.'
}
function forecast(){
 const a=data[$('#from').value],b=data[$('#to').value],p=Number($('#amount').value)
 $('#share').textContent=p+'%'
 try{
  const {shift,delta}=simulate(a,b,p)
  plan='Move '+rs(shift)+' from '+a.channel+' to '+b.channel+'. Estimated change: '+(delta>0?'+':'')+fmt(delta)+' qualified applications at constant channel efficiency.'
 }catch(e){plan=e.message}
 $('#projection').textContent=plan
}
function show(rows,source){
 data=rows
 $('#source').textContent=source
 $('#notice').textContent=''
 const t=totals(data)
 const cpq=t.qualified?rs(t.spend/t.qualified):'—'
 const cards=[['Media spend',rs(t.spend),rows.length+' channels'],['Applications',fmt(t.applications),fmt(t.clicks)+' clicks'],['Qualified',fmt(t.qualified),cpq+' per qualified'],['Hires',fmt(t.hires),t.hires?rs(t.spend/t.hires)+' per hire':'No hires yet']]
 $('#metrics').innerHTML=cards.map(([label,n,sub])=>`<div class="card"><small>${label}</small><b>${n}</b><small>${sub}</small></div>`).join('')
 $('#table').innerHTML='<table><thead><tr>'+['Channel','Spend','Clicks','Applications','Qualified','Hires','Cost / qualified'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+[safe(r.channel),rs(r.spend),fmt(r.clicks),fmt(r.applications),fmt(r.qualified),fmt(r.hires),r.qualified?rs(r.spend/r.qualified):'—'].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 const pool=data.map((r,i)=>({...r,i})).filter(r=>r.spend&&r.qualified).sort((a,b)=>measure(b,'cpq')-measure(a,'cpq'))
 const options=pool.map(r=>'<option value="'+r.i+'">'+safe(r.channel)+'</option>').join('')
 $('#from').innerHTML=$('#to').innerHTML=options
 if(pool.length)$('#to').value=pool.at(-1).i
 $('#amount').value=10
 summary=source+'\n\n'+rs(t.spend)+' spent across '+rows.length+' channels generated '+fmt(t.applications)+' applications, '+fmt(t.qualified)+' qualified applications and '+fmt(t.hires)+' hires.'+(pool.length?'\n\nLowest cost among channels with spend and qualified applications: '+pool.at(-1).channel+' at '+rs(measure(pool.at(-1),'cpq'))+'.':'')
 chart();forecast()
}
const historyKey='pulse-briefs'
let versions=JSON.parse(localStorage.getItem(historyKey)||'[]')
function briefs(){
 $('#versions').innerHTML=versions.map((item,i)=>'<div class="note"><div class="row"><strong>'+safe(item.time)+'</strong><button data-n="'+i+'">Download .txt</button></div><pre>'+safe(item.text)+'</pre></div><br>').join('')||'<p>Prepare a client brief to save the first version.</p>'
}
$('#versions').onclick=e=>{
 const n=e.target.dataset.n
 if(n===undefined)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([versions[n].text],{type:'text/plain'}))
 a.download='campaign-brief-'+versions[n].id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('#report').onclick=()=>{
 if(!data.length)return
 versions.unshift({id:Date.now(),time:new Date().toLocaleString(),text:summary+(plan.startsWith('Move ')?'\n\nScenario only. '+plan+' Test capacity and downstream hiring quality before scaling.':'')})
 versions=versions.slice(0,10)
 localStorage.setItem(historyKey,JSON.stringify(versions))
 briefs();$('#history').open=true;$('#history').scrollIntoView({behavior:'smooth'})
}
$('#metric').onchange=chart
for(const id of ['from','to','amount'])$('#'+id).oninput=forecast
$('#upload').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>100000)throw Error('Maximum file size is 100 KB.')
  show(parseCSV(await f.text()),'Imported campaign · '+f.name)
 }catch(err){$('#notice').textContent='Import rejected. '+err.message+' Previous data retained.'}
 e.target.value=''
}
async function sample(){
 try{show(parseCSV(await (await fetch('./sample.csv')).text()),'Northstar Logistics · Pune hiring drive · Sample data')}
 catch{$('#notice').textContent='Sample unavailable. Import a CSV or retry.'}
}
$('#reset').onclick=sample
feedback('pulse');briefs();sample()

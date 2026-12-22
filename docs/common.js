export const $=s=>document.querySelector(s)
export const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function feedback(app){
 const key='votes-'+app
 const votes=JSON.parse(localStorage.getItem(key)||'[]')
 $('footer').innerHTML='<div class="actions">Was this useful? <button>Yes</button><button>Needs work</button><small role="status"></small></div><hr>Independent portfolio demo · Fictional examples · <a href="https://github.com/adityakukade32/HireOps-Lab">Source & setup</a>'
 document.querySelectorAll('footer button').forEach(b=>b.onclick=async()=>{
   const helpful=b.textContent==='Yes'
   votes.push({helpful,date:new Date().toISOString()})
   localStorage.setItem(key,JSON.stringify(votes.slice(-100)))
   $('footer small').textContent='Saved in this browser only.'
   if(location.pathname.startsWith('/'+app+'/')){
    try{
     const res=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({app,helpful})})
     if(res.ok)$('footer small').textContent='Feedback recorded on this server.'
    }catch{}
   }
 })
}

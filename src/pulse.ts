type Row = {channel:string,spend:number,clicks:number,applications:number,qualified:number,hires:number}
const columns = ['channel','spend','clicks','applications','qualified','hires']
function csvLine(line:string):string[]{
  const fields:string[]=[]
  let quoted=false, value=''
  for(let i=0;i<line.length;i++){
    if(line[i]==='"'){
      if(quoted && line[i+1]==='"'){value+='"'; i++}
      else quoted=!quoted
    }else if(line[i]===','&&!quoted){fields.push(value.trim()); value=''}
    else value+=line[i]
  }
  if(quoted)throw Error('Unclosed quote')
  return [...fields,value.trim()]
}
export function parseCSV(raw:string):Row[]{
  const lines=raw.trim().split(/\r?\n/)
  if(lines.length<2||lines.length>101)throw Error('Use 1–100 channel rows.')
  const keys=csvLine(lines.shift()!.toLowerCase())
  if(keys.length!==6||columns.some(k=>!keys.includes(k)))throw Error('Expected columns: '+columns.join(', '))
  const seen=new Set<string>()
  return lines.map((line,i)=>{
    const row=csvLine(line)
    const [channel,...metrics]=columns.map(k=>row[keys.indexOf(k)])
    const at='Row '+(i+2)+': '
    if(row.length!==6||!channel||channel.length>48||seen.has(channel.toLowerCase()))throw Error(at+'enter a unique channel and five metrics.')
    seen.add(channel.toLowerCase())
    if(metrics.some(s=>!/^\d{1,9}$/.test(s)))throw Error(at+'use whole nonnegative numbers.')
    const [spend,clicks,applications,qualified,hires]=metrics.map(Number)
    if(hires>qualified||qualified>applications||applications>clicks)throw Error(at+'funnel counts must not increase.')
    return {channel,spend,clicks,applications,qualified,hires}
  })
}
export function totals(rows:Row[]){
  return rows.reduce((a,r)=>({spend:a.spend+r.spend,clicks:a.clicks+r.clicks,applications:a.applications+r.applications,qualified:a.qualified+r.qualified,hires:a.hires+r.hires}),{spend:0,clicks:0,applications:0,qualified:0,hires:0})
}
export function simulate(from:Row,to:Row,percent:number){
  if(!from||!to||from.channel===to.channel||!from.spend||!to.spend||!from.qualified||!to.qualified||!Number.isFinite(percent)||percent<0||percent>25)throw Error('Choose two different channels with spend and qualified applicants.')
  const shift=Math.round(from.spend*percent/100)
  return {shift,delta:shift*(to.qualified/to.spend-from.qualified/from.spend)}
}

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseCSV,totals,simulate} from '../docs/pulse/engine.js'
import {evaluate} from '../docs/guide/engine.js'
const sample=readFileSync('docs/pulse/sample.csv','utf8')
const rows=parseCSV(sample)
test('sample totals',()=>assert.deepEqual(totals(rows),{spend:190000,clicks:11800,applications:1016,qualified:332,hires:47}))
test('CSV handles a quoted channel',()=>assert.equal(parseCSV(sample.replace('Search','"Search, paid"'))[0].channel,'Search, paid'))
for(const [name,input] of [['duplicate',sample+'Search,1,1,1,1,1'],['inverted funnel',sample+'More,4,1,3,2,1'],['negative',sample+'Less,-1,4,3,2,1'],['missing column',sample.replace('clicks','bogus')]])test(name,()=>assert.throws(()=>parseCSV(input)))
test('constant spend scenario',()=>assert.deepEqual(simulate(rows[2],rows[3],10),{shift:3600,delta:10.8}))
test('limit',()=>assert.throws(()=>simulate(rows[2],rows[3],33)))
test('zero spend',()=>assert.throws(()=>simulate({...rows[2],spend:0},rows[3],10)))
const data=name=>JSON.parse(readFileSync('docs/guide/'+name+'.json'))
for(const r of evaluate(data('cases'),data('playbook')))test(r.question,()=>assert.equal(r.actual,r.expected))

import {stripTypeScriptTypes} from "node:module"
import {readFileSync,writeFileSync} from "node:fs"
for (const app of ['pulse','guide']) {
  const ts = readFileSync('src/'+app+'.ts','utf8')
  writeFileSync('docs/'+app+'/engine.js',stripTypeScriptTypes(ts))
}

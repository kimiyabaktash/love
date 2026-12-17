import {readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
function generate(base,dirs){
  const files=[]
  function add(path){
    if(/(?:\.test\.|^core\/build\/|^core\/offline\.js|^sw\.js)/.test(path))return
    if(/(?:\.(?:css|js|html|png|webp|webmanifest|woff2?|ttf)|weather-[\w-]+\.webp\.b64\.txt)$/.test(path))files.push(path)
  }
  for(const dir of dirs){
    for(const f of readdirSync(join(base,dir),{recursive:true}))add(dir?dir+'/'+f:f)
  }
  if(base===root)files.push('app.js','index.html','privacy.html')
  files.sort()
  const hash=createHash('sha256')
  for(const path of files)hash.update(path).update(readFileSync(join(base,path)))
  const source=readFileSync(join(root,'core/build/worker.txt'),'utf8')
  hash.update(source)
  writeFileSync(join(base,'sw.js'),'const version="'+hash.digest('hex').slice(0,20)+'"\nconst assets='+JSON.stringify(files,null,1)+'\n'+source)
}
generate(root,['core','tabs'])
const dist=join(root,'dist-netlify')
if(existsSync(dist))generate(dist,[''])

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
process.chdir(import.meta.dirname)
createServer(async ({url},res)=>{
  const page=url==='/'
  if(page || /^\/profile\/cards\/[a-z0-9-]+\.svg$/.test(url)){
    try{
      const file=await readFile(page?'preview.html':url.slice(9))
      res.setHeader('Content-Type',page?'text/html':'image/svg+xml')
      return res.end(file)
    }catch{}
  }
  res.writeHead(404).end()
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))

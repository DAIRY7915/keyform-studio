import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('../dist/',import.meta.url)));
const port=Number(process.env.PORT??4173);
const mime={
  '.html':'text/html; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.json':'application/json; charset=utf-8',
  '.webp':'image/webp',
  '.png':'image/png',
  '.svg':'image/svg+xml'
};
if(!Number.isInteger(port)||port<0||port>65535)throw Error('PORT 必须是 0–65535 之间的整数。');
const server=http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){
      res.writeHead(405,{Allow:'GET, HEAD'}).end();return;
    }
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep)){
      res.writeHead(403).end('Forbidden');return;
    }
    const info=await stat(file);
    if(!info.isFile()){res.writeHead(404).end('Not found');return}
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    if(req.method==='HEAD'){res.end();return}
    const stream=fs.createReadStream(file);
    stream.on('error',()=>res.destroy());
    stream.pipe(res);
  }catch{
    if(!res.headersSent)res.writeHead(404);
    res.end('Not found');
  }
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?'预览端口已被占用，请设置其他 PORT 后再运行。':error.message);
  process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>console.log(`Keyform: http://127.0.0.1:${server.address().port}`));

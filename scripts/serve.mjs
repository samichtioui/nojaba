import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {stat, readFile} from 'node:fs/promises';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const port=Number(process.env.PORT||8787);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
const headers={
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Frame-Options':'DENY',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  'Cache-Control':'no-store'
};
http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD',...headers});res.end();return;}
    const url=new URL(req.url,'http://localhost');let pathname=decodeURIComponent(url.pathname);
    if(pathname==='/'||pathname.endsWith('/'))pathname+='index.html';
    if(pathname.includes('\\')||pathname.includes('\0')||pathname.split('/').some(p=>p.startsWith('.'))||pathname==='/'+'_headers')throw new Error('not found');
    if(!path.extname(pathname))pathname+='.html';
    const target=path.resolve(root,'.'+pathname);
    if(!target.startsWith(path.resolve(root)+path.sep))throw new Error('not found');
    const info=await stat(target);if(!info.isFile())throw new Error('not found');
    res.writeHead(200,{...headers,'Content-Type':types[path.extname(target)]||'application/octet-stream','Content-Length':info.size});
    if(req.method==='HEAD')res.end();else res.end(await readFile(target));
  }catch{res.writeHead(404,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('Page non trouvée.');}
}).listen(port,'127.0.0.1',()=>console.log(`Math Atlas : http://127.0.0.1:${port}`));

const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname;
http.createServer((req,res)=>{
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);return res.end();}
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 fs.readFile(file,(err,body)=>{if(err){res.writeHead(404);return res.end('Not found');}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.vert':'text/plain','.frag':'text/plain','.obj':'text/plain','.wav':'audio/wav','.webm':'video/webm','.jpg':'image/jpeg','.mp4':'video/mp4'})[path.extname(file)]||'application/octet-stream');res.end(body);});
}).listen(8017,'127.0.0.1',()=>console.log('PRISM: http://127.0.0.1:8017'));

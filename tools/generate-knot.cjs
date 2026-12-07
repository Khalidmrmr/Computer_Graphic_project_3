// Original parametric (2,3) knot. Run: node tools/generate-knot.cjs
const fs=require('node:fs'),path=require('node:path');
const V={add:(a,b)=>a.map((x,i)=>x+b[i]),sub:(a,b)=>a.map((x,i)=>x-b[i]),mul:(a,s)=>a.map(x=>x*s),dot:(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);}};
function center(t){return [(1.1+.36*Math.cos(3*t))*Math.cos(2*t),(1.1+.36*Math.cos(3*t))*Math.sin(2*t),.48*Math.sin(3*t)];}
function surface(u,v){const t=u*Math.PI*2,a=v*Math.PI*2,c=center(t),tangent=V.norm(V.sub(center(t+.001),center(t-.001))),n=V.norm(V.cross(tangent,[0,0,1])),b=V.cross(tangent,n);return V.add(c,V.mul(V.add(V.mul(n,Math.cos(a)),V.mul(b,Math.sin(a))),.32));}

const lines=['# PRISM original (2,3) knot; 280 x 40 samples'],nu=280,nv=40;
for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,pos=surface(u,v),du=V.sub(surface(u+.0001,v),surface(u-.0001,v)),dv=V.sub(surface(u,v+.0001),surface(u,v-.0001));let n=V.norm(V.cross(du,dv));if(V.dot(n,V.sub(pos,center(u*Math.PI*2)))<0)n=V.mul(n,-1);lines.push('v '+pos.join(' '),'vt '+u+' '+(1-v),'vn '+n.join(' '));}
const ref=n=>n+'/'+n+'/'+n;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j+1,b=a+nv+1,c=b+1,d=a+1;lines.push('f '+[a,b,c].map(ref).join(' '),'f '+[a,c,d].map(ref).join(' '));}
fs.writeFileSync(path.join(__dirname,'../models/knot.obj'),lines.join('\n'));

// PRISM extends the supplied BLINK starter's loading, buffers, camera, and render structure.
import {parseOBJ} from './obj-loader.js';
import {setupRecorder} from './recorder.js';
import {loadText,showError,getWebGL2Context,resizeCanvasToDisplaySize,createProgram,getUniforms,createAttributeBuffer,createIndexBuffer,createTexture,OrbitCamera} from './helpers.js';
const {mat3,mat4}=glMatrix;
const $=id=>document.getElementById(id),canvas=$('scene');
async function main(){
const gl=getWebGL2Context(canvas);
const sources=await Promise.all(['basic.vert','lit.frag','contour.frag','iridescent.frag','wire.frag'].map(name=>loadText('shaders/'+name)));
const uniformNames=['uModel','uView','uProjection','uNormalMatrix','uEye','uKeyColor','uPointColor','uPointPos','uAccent','uTime','uAmbient','uDirectional','uPoint','uShine','uBlend','uScale','uLevel','uTextureA','uTextureB'];
const programs=sources.slice(1).map(fragment=>{const p=createProgram(gl,sources[0],fragment);return {p,uniforms:getUniforms(gl,p,uniformNames)};});
function uniform(p,name,type,value){const loc=p.uniforms[name];if(type==='m')gl.uniformMatrix4fv(loc,false,value);else if(type==='v')gl.uniform3fv(loc,value);else if(type==='i')gl.uniform1i(loc,value);else gl.uniform1f(loc,value);}
const camera=new OrbitCamera(canvas);
const knotMesh=uploadModel(parseOBJ(await loadText('models/knot.obj')));
function uploadModel(model){
// Triangle corners need independent barycentric values. Expand the OBJ's shared indices.
const vao=gl.createVertexArray();gl.bindVertexArray(vao);
for(const [location,data,size] of [[0,model.positions,3],[1,model.normals,3],[2,model.uvs,2]]){const expanded=new Float32Array(model.indices.length*size);model.indices.forEach((index,corner)=>expanded.set(data.subarray(index*size,index*size+size),corner*size));createAttributeBuffer(gl,location,expanded,size);}
const bary=new Float32Array(model.indices.length*3);for(let i=0;i<model.indices.length;i++)bary[i*3+i%3]=1;createAttributeBuffer(gl,3,bary,3);createIndexBuffer(gl,Uint32Array.from(model.indices,(_,i)=>i));return {vao,count:model.indices.length};
}
// Original repeatable texture maps; uploaded once, mipmapped, and sampled with UVs.
function texture(kind){const size=256,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),img=ctx.createImageData(size,size);
for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size,v=y/size;let rgb;if(kind===0){const t=u*3+v*2;rgb=[0,.33,.67].map(k=>130+115*Math.cos(2*Math.PI*(t+k)));}else if(kind===1){const line=x%32<3||y%32<3;rgb=line?[204,229,232]:((Math.floor(x/32)+Math.floor(y/32))%2?[33,66,87]:[62,103,118]);}else{const a=.5+.5*Math.sin(2*Math.PI*(u*4+v*3)+2*Math.sin(v*2*Math.PI)+Math.sin(u*6*Math.PI));rgb=[45+180*a,30+90*a,80+155*a];}const p=(y*size+x)*4;img.data.set([...rgb,255],p);}ctx.putImageData(img,0,0);return createTexture(gl,c);}
const textures=[0,1,2].map(texture);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let level=0,rotationAngle=.3,auto=!reduced,playing=false,showTime=0,time=0,last=0,visible=true,pointer=[0,0];
const names=['THE OBJECT','LIGHT LAB','BEYOND REAL','THE PERFORMANCE'];
const explanations=['A parametric knot becomes a mesh of triangles. UV coordinates wrap a generated texture around its surface. A perspective camera brings the sculpture into your screen.','Blinn–Phong combines ambient, diffuse, and specular illumination. The directional light stays parallel; the orbiting point light falls off with distance. Shininess controls highlight width.','Four fragment shaders are compiled at startup. Contour bands use world position and time; iridescence responds to viewing angle; barycentric coordinates expose every triangle edge.','A 48-second loop moves through Dawn, Pulse, Spectrum, and Afterglow. Shader programs switch with useProgram, while lighting, textures, and rotation evolve with time.'];
function setLevel(n){level=n;document.querySelectorAll('[data-level]').forEach(b=>{b.classList.toggle('active',+b.dataset.level===n);b.setAttribute('aria-pressed',+b.dataset.level===n);});$('lightControls').hidden=n!==1;$('effectControls').hidden=n!==2;$('showControls').hidden=n!==3;$('levelName').textContent=['FORM & SURFACE','LIGHT & MATERIAL','COLOR & PATTERN','CHOREOGRAPHY'][n];$('modeBadge').textContent=`0${n+1} / ${names[n]}`;$('chapter').textContent=names[n];$('explainTitle').textContent=`0${n+1} / ${['Surface & geometry','Light & material','Shader experiments','Motion & choreography'][n]}`;$('explain').textContent=explanations[n];if(n!==3){playing=false;updatePlay();}else if(!reduced){playing=true;showTime=0;updatePlay();}}
document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>setLevel(+b.dataset.level)));
for(const id of ['blend','ambient','directional','point','angle','shine','scale'])$(id).addEventListener('input',()=>{$(id+'Value').textContent=id==='angle'?$(id).value+'°':id==='shine'?$(id).value:id==='scale'?(+$(id).value).toFixed(1):Math.round(+$(id).value*100)+'%';});
function updateRotation(){$('rotate').textContent=auto?'Pause rotation':'Resume rotation';$('rotate').setAttribute('aria-pressed',auto);}
function updatePlay(){$('play').textContent=playing?'Ⅱ Pause performance':'▶ Start performance';$('play').setAttribute('aria-pressed',playing);}
$('rotate').onclick=()=>{auto=!auto;updateRotation();};$('play').onclick=()=>{playing=!playing;updatePlay();};$('reset').onclick=()=>camera.reset();
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2];});
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();if(level===3){playing=!playing;updatePlay();}else{auto=!auto;updateRotation();}}if(e.key.toLowerCase()==='r')$('reset').click();if(e.target===canvas){if(e.key.startsWith('Arrow'))e.preventDefault();if(e.key==='ArrowLeft')camera.azimuth-=.1;if(e.key==='ArrowRight')camera.azimuth+=.1;if(e.key==='ArrowUp')camera.elevation=Math.max(-1.2,camera.elevation-.1);if(e.key==='ArrowDown')camera.elevation=Math.min(1.2,camera.elevation+.1);if(e.key==='+')camera.distance=Math.max(1.2,camera.distance-.2);if(e.key==='-')camera.distance=Math.min(10,camera.distance+.2);}});
$('capture').onclick=()=>{draw(0);canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='prism-sculpture.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});};
function rgb(id){const h=$(id).value;return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);}
function draw(dt){resizeCanvasToDisplaySize(canvas);const w=canvas.width,h=canvas.height;gl.viewport(0,0,w,h);gl.clearColor(.035,.045,.063,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
if(auto&&!(level===3&&!playing))rotationAngle+=dt*.18;if(level===3&&playing)showTime+=dt;time+=dt;
let effect=level>=2?+$('effect').value:0,blend=+$('blend').value,angle=+$('angle').value*Math.PI/180,point=+$('point').value,keyColor=rgb('keyColor'),pointColor=rgb('pointColor');
if(level===3){const phase=Math.floor(showTime/12)%4,local=(showTime%12)/12;effect=[0,1,2,3][phase];angle=showTime*.3+pointer[0];blend=.5+.5*Math.sin(showTime*.25);point=1.8+.5*Math.sin(showTime);pointColor=[[1,.5,.3],[.35,1,.7],[.7,.4,1],[.35,.7,1]][phase];$('progress').style.width=(showTime%48)/48*100+'%';const text=`${['01 / Dawn','02 / Pulse','03 / Spectrum','04 / Afterglow'][phase]} · ${Math.floor(showTime%48)} / 48 sec`;$('showStatus').textContent=text;$('chapter').textContent=playing?text:'PERFORMANCE PAUSED';}
const p=programs[effect];gl.useProgram(p.p);const eye=camera.getPosition(),model=mat4.fromYRotation(mat4.create(),rotationAngle),projection=mat4.perspective(mat4.create(),Math.PI/4,w/h,.1,50),normal=mat3.normalFromMat4(mat3.create(),model);gl.uniformMatrix3fv(p.uniforms.uNormalMatrix,false,normal);
uniform(p,'uModel','m',model);uniform(p,'uView','m',camera.getViewMatrix());uniform(p,'uProjection','m',projection);uniform(p,'uEye','v',eye);uniform(p,'uKeyColor','v',keyColor);uniform(p,'uPointColor','v',pointColor);uniform(p,'uAccent','v',rgb('accent'));uniform(p,'uPointPos','v',[Math.cos(angle)*3,1.8+(level===3?pointer[1]*2:0),Math.sin(angle)*3]);
for(const [name,val] of Object.entries({uTime:level===3?showTime:time,uAmbient:+$('ambient').value,uDirectional:+$('directional').value,uPoint:point,uShine:+$('shine').value,uBlend:blend,uScale:+$('scale').value,uLevel:level}))uniform(p,name,'f',val);
const tx=+$('texture').value;[tx,(tx+1)%3].forEach((index,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[index]);uniform(p,i?'uTextureB':'uTextureA','i',i);});const m=knotMesh;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
}
// Suspend the render loop while the document or stage is hidden; avoid catch-up jumps.
let raf=0;function frame(now){raf=0;if(document.hidden||!visible)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;draw(dt);raf=requestAnimationFrame(frame);}function resume(){last=0;if(!raf&&!document.hidden&&visible)raf=requestAnimationFrame(frame);}
document.addEventListener('visibilitychange',resume);
const stage=canvas.parentElement;
if('oncontentvisibilityautostatechange' in stage){stage.style.contentVisibility='auto';stage.style.containIntrinsicSize='auto 650px';stage.addEventListener('contentvisibilityautostatechange',e=>{visible=!e.skipped;if(visible)resume();});}
else new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume();},{rootMargin:'200px'}).observe(canvas);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);$('error').hidden=false;$('error').textContent='The graphics context was interrupted. Reload this page to restore the sculpture.';});
document.querySelectorAll('label input,label select').forEach(input=>input.closest('label').htmlFor=input.id);
document.querySelectorAll('button,input,select').forEach(control=>control.disabled=false);$('loading').hidden=true;
setLevel(0);updateRotation();resume();
setupRecorder({canvas,setLevel,camera,draw,setPlaying:value=>{playing=value;updatePlay();},setAuto:value=>{auto=value;updateRotation();}});

}
main().catch(error=>{$('loading').hidden=true;showError(error);});


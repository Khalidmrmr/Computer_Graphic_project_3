#version 300 es
precision highp float;
#define MODE 2
in vec3 vWorld,vNormal,vBary; in vec2 vUV; out vec4 color;
uniform vec3 uEye,uKeyColor,uPointColor,uPointPos,uAccent;
uniform float uTime,uAmbient,uDirectional,uPoint,uShine,uBlend,uScale,uLevel;
uniform sampler2D uTextureA,uTextureB;
vec3 palette(float t){return .5+.5*cos(6.28318*(vec3(.0,.33,.67)+t));}
void main(){
vec3 N=normalize(vNormal),V=normalize(uEye-vWorld);
vec3 base=mix(texture(uTextureA,vUV).rgb,texture(uTextureB,vUV).rgb,uBlend);
#if MODE == 1
float bands=.5+.5*sin(vWorld.y*uScale+sin(vWorld.x*3.+uTime)*2.-uTime*1.3);
base=mix(vec3(.035,.025,.09),uAccent,smoothstep(.35,.6,bands));
#elif MODE == 2
// Periodic offset: UV 0 and UV 1 have identical color and derivative.
float facing=1.-abs(dot(N,V)); base=mix(palette(facing*uScale*.25+uTime*.06+.15*sin(6.28318530718*vUV.x)),uAccent,.15);
#elif MODE == 3
vec3 width=fwidth(vBary)*(.5+uScale*.11); vec3 edge=smoothstep(vec3(0.),width,vBary);
float interior=min(edge.x,min(edge.y,edge.z));base=mix(uAccent,vec3(.025,.04,.07),interior);
#endif
vec3 key=normalize(vec3(-.6,.8,1.)); vec3 delta=uPointPos-vWorld; float distance=length(delta);vec3 point=delta/distance;
float diff1=max(dot(N,key),0.),diff2=max(dot(N,point),0.);
float spec1=diff1>0.?pow(max(dot(N,normalize(key+V)),0.),uShine):0.;
float spec2=diff2>0.?pow(max(dot(N,normalize(point+V)),0.),uShine):0.;
float attenuation=1./(1.+.09*distance*distance);
vec3 lit=base*uAmbient+uDirectional*uKeyColor*(base*diff1+spec1*.8)+uPoint*uPointColor*attenuation*(base*diff2+spec2);
float rim=pow(1.-max(dot(N,V),0.),3.);lit+=rim*vec3(.12,.21,.28);
if(uLevel<.5)lit=base*(.48+.52*max(dot(N,normalize(vec3(-.4,.7,1.))),0.))+rim*.15;
#if MODE == 1 || MODE == 3
lit+=base*.15;
#endif
lit=lit/(lit+vec3(1.));color=vec4(pow(lit,vec3(1./2.2)),1.);
}
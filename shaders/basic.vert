#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition; layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUV; layout(location=3) in vec3 aBary;
uniform mat4 uModel,uView,uProjection; uniform mat3 uNormalMatrix;
out vec3 vWorld,vNormal,vBary; out vec2 vUV;
void main(){vec4 world=uModel*vec4(aPosition,1.);vWorld=world.xyz;vNormal=uNormalMatrix*aNormal;vUV=aUV;vBary=aBary;gl_Position=uProjection*uView*world;}
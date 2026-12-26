'use strict';
// Shared lighting equations for both graphics APIs.
const fields =
  'eye right up forward sun side vertical nearMap farMap light fill haze zenith air water opts'.split(' ');
const wgsl = (s) =>
  s
    .replace(/\b(float|vec[234]) (\w+)\s*=/g, 'var $2: $1 =')
    .replace(/\bvec([234])\b/g, 'vec$1f')
    .replace(/\bfloat\b/g, 'f32')
    .replace(/dFdx/g, 'dpdx')
    .replace(/dFdy/g, 'dpdy');
const vertexBody = `
 vec3 p=I.t.xyz+I.a.xyz*I.pos.x+I.b.xyz*I.pos.y+I.c.xyz*I.pos.z;
 float mat=I.c.w;
 if(mat>=13.0 && mat<=15.0){p.x+=sin(u.air.x*1.8+I.t.w)*u.water.z*I.pos.y*0.018;}
 vec3 d=p-u.eye.xyz;
 vec3 n=normalize(normalize(I.a.xyz)*I.normal.x+normalize(I.b.xyz)*I.normal.y+normalize(I.c.xyz)*I.normal.z);
 float w=dot(u.forward.xyz,d);
 vec4 clip=vec4(dot(u.right.xyz,d)*u.right.w,dot(u.up.xyz,d)*u.up.w,w*1.000025-0.15,w);
 vec2 uv0=I.uv*vec2(I.a.w,I.b.w);
 if(abs(I.normal.x)>0.9 && mat>=28.0){uv0.x*=max(0.25,round(length(I.c.xyz)*I.a.w/length(I.a.xyz)*4.0)*0.25)/max(0.01,I.a.w);}
 if(mat==22.0 || mat==39.0 || mat==43.0){uv0=vec2(I.uv.x,(I.uv.y*0.94+0.03+I.a.w)/I.b.w);}
 vec4 tex=vec4(uv0,mat,I.t.w);
 vec4 tint=I.col;
 if(mat>=28.0 && mat<=37.0){tint.w*=0.76+0.24*smoothstep(-0.53,0.02,I.pos.y);}
 if(mat<0.0){
    clip=vec4(I.pos.xy,0.999999,1.0);
    p=u.eye.xyz+u.forward.xyz+I.pos.x*u.right.xyz/u.right.w+I.pos.y*u.up.xyz/u.up.w;
 }`;
const shadowBody = `
 vec3 p=I.t.xyz+I.a.xyz*I.pos.x+I.b.xyz*I.pos.y+I.c.xyz*I.pos.z;
 vec3 rel=p-cascade.xyz;
 vec4 clip=vec4(dot(rel,u.side.xyz)/cascade.w,dot(rel,u.vertical.xyz)/cascade.w,0.50-dot(rel,u.sun.xyz)*0.000625,1.0);
 vec3 tex=vec3(I.uv,I.c.w);`;
const fragmentBody = `
 vec3 p=V.p;
 vec3 n=normalize(V.n);
 vec3 dir=normalize(p-u.eye.xyz);
 vec4 st=V.tex;
 float k=round(st.z);
 float facing=max(0.0,dot(dir,u.sun.xyz));
 vec3 air=u.haze.rgb+u.light.rgb*(0.06*pow(facing,5.0)+0.19*pow(facing,28.0));
 vec3 rgb=air;
 if(k<0.0){
   float alt=max(0.0,dir.y);
   rgb=mix(air,u.zenith.rgb,1.0-exp(-alt*4.7));
   vec2 sc=dir.xz/(alt+0.036)*0.054+vec2(0.00056,0.0002)*u.air.x*u.water.z;
   float q=clouds(sc);
   float edge=smoothstep(0.42,0.74,q+u.air.y-0.51);
   float shade=clouds(sc+u.sun.xz*0.013);
   float rim=clamp((q-shade)*6.3,-0.36,0.4);
   vec3 vapor=mix(u.haze.rgb*0.83,vec3(1.0,0.98,0.94)*(0.23+u.sun.w*0.85),clamp(0.57+rim+(0.62-q)*1.9+0.13*facing,0.0,1.0));
   rgb=mix(rgb,vapor,edge*smoothstep(0.0,0.10,alt+0.02));
   rgb+=u.light.rgb*(pow(facing,280.0)*0.36+pow(facing,3600.0)*0.9+smoothstep(0.99993,0.99997,facing));
 }else{
   vec4 tile=sampleAt(st.xy,k);
   if(k>=13.0 && k<=18.0 && tile.a<0.46){discard;}
   float dist=length(p-u.eye.xyz);
   float wet=u.water.x;
   float win=0.0;
   float shine=0.0;
   float refl=0.0;
   float ao=V.tint.a;
   vec3 base=tile.rgb*V.tint.rgb;
   float mood=u.sun.w;
   vec3 radiance=vec3(0.0);
   float no=hash21(floor(st.xy*4.0)+vec2(st.w,floor(st.w*5.0)));
   if((k>=28.0 && k<=37.0)||k==42.0){
      win=1.0-tile.a;
      base=mix(base,mix(vec3(0.09,0.145,0.18),vec3(0.32,0.46,0.54),tile.g)*mix(vec3(1.0),V.tint.rgb,0.22),win);
      base*=0.93+0.085*no;
      if(abs(n.y)>0.65){win=0.0;base=vec3(0.52,0.515,0.5);}
   }
   if(k==9.0 || k==10.0){win=1.0;}
   refl=win*0.91; shine=win;
   if(k==7.0 || k==25.0){shine=0.44;refl=0.14;}
   if(k==3.0 || (k>=13.0&&k<=15.0)){base*=u.water.w*vec3(0.15,-0.34,-0.26)+vec3(1.0);}
   if(k>=13.0 && k<=15.0){
      base/=max(0.63,tile.a);
      n=normalize(vec3(st.x*1.4-0.7,1.12-st.y,0.42));
      ao*=0.63+0.46*(1.0-st.y);
   }
   if(k==1.0 || k==2.0 || k==4.0 || k==5.0 || k==6.0 || k==7.0 || k==24.0){
      float h=tile.r;
      vec3 dx=dFdx(p);
      vec3 dy=dFdy(p);
      vec3 t=cross(dy,n);
      vec3 b=cross(n,dx);
      float a=dot(dx,t);
      n=normalize(n-(t*dFdx(h)+b*dFdy(h))*sign(a)*0.026/(0.0005+abs(a)));
   }
   if(k==2.0 || k==4.0 || k==1.0){
      float puddle=smoothstep(0.17,0.57,sampleAt(p.xz*0.03,21.0).r*wet);
      base*=1.0-0.19*wet;refl=0.5*puddle;shine=puddle;
   }
   if(k==12.0){
      vec2 tuv=p.xz*vec2(0.035,0.13);
      vec2 rip=vec2(sampleAt(tuv+u.air.x*0.007,21.0).b,sampleAt(tuv*0.69-u.air.x*0.006,21.0).r);
      n=normalize(vec3((rip.x-0.5)*0.33,1.0,(rip.y-0.5)*0.26));
      refl=0.46;shine=1.0;
   }
   if(u.water.y>0.01 && k!=12.0 && k!=11.0){
      float snow=smoothstep(0.23,0.79,n.y*u.water.y+tile.r*0.27);
      if(k==2.0){snow*=0.64+0.31*sin(st.x*39.0);}
      base=mix(base,vec3(0.94,0.96,0.99),snow);
   }
   float lam=dot(n,u.sun.xyz);
   float sh=1.0;
   if(u.opts.x>0.0 && lam>0.0 && mood>0.025){
     vec3 coord=lightUV(p,n,u.nearMap);
     vec3 farCoord=lightUV(p,n,u.farMap);
     float edge=max(abs(coord.x-0.5),abs(coord.y-0.5));
     float bound=max(abs(farCoord.x-0.5),abs(farCoord.y-0.5));
     if(edge<0.499){sh=shadowA(coord);}else if(bound<0.499 && u.opts.x>=2.0){sh=shadowB(farCoord);}
   }
   float hemi=0.81+n.y*0.19;
   vec3 ambient=u.fill.rgb*hemi+vec3(0.07,0.05,0.035)*(1.0-n.y)*mood;
   vec3 bounce=u.light.rgb*(0.03+0.045*max(0.0,-lam));
   rgb=base*(ambient+bounce+u.light.rgb*(max(0.0,lam)*sh));
   if(refl>0.0 && u.opts.y>0.0){
      vec3 r=reflect(dir,n);
      float fres=pow(max(0.0,1.0-abs(dot(dir,n))),4.0);
      float elevation=r.y+(tile.g-0.5)*0.048;
      vec3 env=mix(u.haze.rgb,u.zenith.rgb,smoothstep(0.0,0.7,elevation));
      float skyline=hash21(floor(r.xz*34.0)+12.0)*0.15-0.078;
      float landscape=smoothstep(skyline-0.02,skyline+0.01,elevation);
      env=mix(vec3(0.18,0.24,0.27)*(0.21+0.67*mood),env,landscape);
      if(u.opts.y>1.0){env=mix(env,u.haze.rgb*1.12,0.39*landscape*smoothstep(0.49,0.73,clouds(r.xz*0.35+st.w*0.001)));}
      float glint=pow(max(0.0,dot(r,u.sun.xyz)),mix(35.0,210.0,shine));
      env+=u.light.rgb*(1.6*glint*sh);
      rgb=mix(rgb,env*(0.71+tile.g*0.28),clamp(refl*(0.5+0.5*fres+0.28*max(0.0,elevation)),0.0,1.0));
   }
   if(k!=9.0 && win>0.01 && no>0.60){radiance=vec3(1.0,0.72+0.19*no,0.42+0.37*no)*win*(1.0-mood)*(0.34+0.61*hash21(st.ww+floor(st.xy*4.0)));}
   if(k==11.0){radiance=V.tint.rgb*(1.3-1.05*mood);}
   if(k==2.0 || k==1.0){radiance+=vec3(0.35,0.18,0.06)*(1.0-mood)*pow(0.5+0.5*cos(p.x*0.19635)*cos(p.z*0.19635),8.0);}
   rgb=rgb*ao+radiance;
   float fog=1.0-exp(-dist*u.air.z*(1.0+0.28*max(0.0,-dir.y)));
   rgb=mix(rgb,air,clamp(fog,0.0,0.997));
 }
 rgb*=u.air.w;
 rgb=rgb*(1.0+rgb*0.23)/(1.0+rgb*0.265);
 rgb=(rgb-0.42)*1.095+0.43;
 return vec4(rgb,1.0);
`;
function shaderSource(gpu, depth = 0) {
  let common = gpu
    ? 'struct Scene{' +
      fields.map((x) => x + ': vec4f,').join('') +
      '};\n@group(0) @binding(0) var<uniform> u:Scene;\n'
    : '#version 300 es\nprecision highp float;\nprecision highp sampler2DArray;\nprecision highp sampler2DShadow;\nlayout(std140) uniform Scene{' +
      fields.map((f) => 'vec4 ' + f + ';').join('\n') +
      '}u;\n';
  let attrs = ['pos', 'normal', 'uv', 'a', 'b', 'c', 't', 'col'],
    counts = [3, 3, 2, 4, 4, 4, 4, 4];
  let vars = depth ? { tex: 3 } : { p: 3, n: 3, tex: 4, tint: 4 };
  let body = depth ? shadowBody.replaceAll('cascade', 'u.' + (depth === 1 ? 'nearMap' : 'farMap')) : vertexBody;
  let vary = Object.keys(vars);
  let vs = common,
    fs = common;
  if (gpu) {
    vs +=
      'struct Input{' +
      attrs.map((x, i) => '@location(' + i + ') ' + x + ':vec' + counts[i] + 'f,').join('') +
      '};\n';
    let v =
      'struct Varyings{ @builtin(position) position:vec4f,' +
      vary.map((x, i) => '@location(' + i + ') ' + x + ':vec' + vars[x] + 'f,').join('') +
      '};\n';
    vs +=
      v + '@vertex fn main(I:Input)->Varyings{' + wgsl(body) + 'return Varyings(clip,' + vary.join(',') + ');}';
    fs =
      'diagnostic(off, derivative_uniformity);\n' +
      fs +
      v +
      `
   @group(0) @binding(1) var img:texture_2d_array<f32>;
   @group(0) @binding(2) var samp:sampler;
   fn sampleAt(uv:vec2f,k:f32)->vec4f{return textureSample(img,samp,uv,i32(k));}
`;
    if (depth)
      fs +=
        '@fragment fn main(V:Varyings){if(V.tex.z>=12.5 && V.tex.z<=18.5 && sampleAt(V.tex.xy,V.tex.z).a<0.5){discard;}}';
    else
      fs +=
        `
   @group(0) @binding(3) var sa:texture_depth_2d;
   @group(0) @binding(4) var sb:texture_depth_2d;
   @group(0) @binding(5) var cmp:sampler_comparison;
   fn shadowA(p:vec3f)->f32{return textureSampleCompareLevel(sa,cmp,p.xy,p.z);}
   fn shadowB(p:vec3f)->f32{return textureSampleCompareLevel(sb,cmp,p.xy,p.z);}
   fn hash21(p:vec2f)->f32 {return fract(52.982*fract(dot(p,vec2f(0.06711,0.005837))));}
   fn lightUV(p:vec3f,n:vec3f,m:vec4f)->vec3f{let q=p-m.xyz+n*m.w*u.opts.z;return vec3f(0.5+dot(q,u.side.xyz)*0.5/m.w,0.5-dot(q,u.vertical.xyz)*0.5/m.w,0.49998-dot(q,u.sun.xyz)*0.000625);}
   fn clouds(q:vec2f)->f32{return sampleAt(q,21.0).r*0.62+sampleAt(q*2.61,21.0).r*0.27+sampleAt(q*6.9,21.0).r*0.11;}
   @fragment fn main(V:Varyings)->@location(0) vec4f{` +
        wgsl(fragmentBody) +
        '}';
  } else {
    vs += attrs.map((x, i) => 'layout(location=' + i + ')in vec' + counts[i] + ' i_' + x + ';').join('\n');
    let varying = vary.map((x) => 'vec' + vars[x] + ' o_' + x + ';');
    vs +=
      varying.map((x) => 'out ' + x).join('\n') +
      '\nvoid main(){' +
      body.replaceAll('I.', 'i_') +
      'gl_Position=vec4(clip.xy,clip.z*2.0-clip.w,clip.w);' +
      vary.map((x) => 'o_' + x + '=' + x + ';').join('') +
      '}';
    fs +=
      varying.map((x) => 'in ' + x).join('\n') +
      '\nuniform sampler2DArray img;\nvec4 sampleAt(vec2 uv,float k){return texture(img,vec3(uv,k));}\n';
    if (depth) fs += 'void main(){if(o_tex.z>=12.5&&o_tex.z<=18.5&&sampleAt(o_tex.xy,o_tex.z).a<0.5)discard;}';
    else
      fs +=
        `
    out vec4 color;
    uniform sampler2DShadow sa,sb;
    float shadowA(vec3 p){return texture(sa,p);}
    float shadowB(vec3 p){return texture(sb,p);}
    float hash21(vec2 p){return fract(52.982*fract(dot(p,vec2(0.06711,0.005837))));}
    vec3 lightUV(vec3 p,vec3 n,vec4 m){vec3 q=p-m.xyz+n*m.w*u.opts.z;return vec3(0.5+dot(q,u.side.xyz)*0.5/m.w,0.5+dot(q,u.vertical.xyz)*0.5/m.w,0.49998-dot(q,u.sun.xyz)*0.000625);}
    float clouds(vec2 q){return sampleAt(q,21.0).r*0.62+sampleAt(q*2.61,21.0).r*0.27+sampleAt(q*6.9,21.0).r*0.11;}
    void main(){` +
        fragmentBody.replaceAll('V.', 'o_').replace('return vec4(rgb', 'color=vec4(rgb') +
        '}';
  }
  return { vs, fs };
}

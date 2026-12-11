'use strict';
/* Small WebGL2 toolkit: maths, programs, textures, framebuffers, mesh builders. */
const M4={
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
 look(e,c){const z=V3.nrm(V3.sub(e,c)),x=V3.nrm(V3.cross([0,1,0],z)),y=V3.cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])},
 trs(x,y,z,ry=0,s=1){const c=Math.cos(ry),n=Math.sin(ry);return new Float32Array([c*s,0,-n*s,0,0,s,0,0,n*s,0,c*s,0,x,y,z,1])},
 pt(m,p){const o=[0,0,0,0];for(let r=0;r<4;r++)o[r]=m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r];return o}};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 nrm(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l)}};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};

function makeGL(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(!gl)return null;
 const G={gl};
 G.program=(vs,fs)=>{
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);
   if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s);return o};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]={l:gl.getUniformLocation(p,a.name),t:a.type,n:a.size}}
  let unit=0;const units={};for(const k in u)if(u[k].t===gl.SAMPLER_2D)units[k]=unit++;
  return{p,set(o){for(const k in o){const a=u[k];if(!a)continue;const v=o[k];
    switch(a.t){case gl.SAMPLER_2D:gl.activeTexture(gl.TEXTURE0+units[k]);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(a.l,units[k]);break;
     case gl.FLOAT:a.n>1?gl.uniform1fv(a.l,v):gl.uniform1f(a.l,v);break;case gl.INT:gl.uniform1i(a.l,v);break;
     case gl.FLOAT_VEC2:gl.uniform2fv(a.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(a.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(a.l,v);break;
     case gl.FLOAT_MAT4:gl.uniformMatrix4fv(a.l,false,v)}}return this},
   use(){gl.useProgram(p);return this}}};
 G.tex=(src,{w,h,rep=false,near=false,pre=false,mip=false}={})=>{
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);
  if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const f=near?gl.NEAREST:gl.LINEAR,wr=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;
  if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t};
 G.retex=(t,src,pre=false)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)};
 G.target=(w,h,depth)=>{
  const t=G.tex(null,{w,h}),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r=null;
  if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,r)}
  return{t,f,w,h,bind(){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h)},free(){gl.deleteTexture(t);gl.deleteFramebuffer(f);if(r)gl.deleteRenderbuffer(r)}}};
 /* attribute slots: 0 pos, 1 normal, 2 uv, 3 mask */
 G.mesh=(verts)=>{ // Float32 interleaved pos3 nrm3 uv2
  const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)});
  gl.vertexAttrib1f(3,0);const n=verts.length/8;return{draw(){gl.bindVertexArray(v);gl.drawArrays(gl.TRIANGLES,0,n)}}};
 G.packed=(buf)=>{ // hero: int16 pos3, int8 nrm3, u8 mask, u16 uv2 (14 bytes)
  const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,14,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);
  gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.UNSIGNED_BYTE,true,14,9);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,14,10);
  const n=buf.byteLength/14;return{vao:v,n,draw(){gl.bindVertexArray(v);gl.drawArrays(gl.TRIANGLES,0,n)}}};
 G.full=gl.createVertexArray();
 G.quad=()=>{gl.bindVertexArray(G.full);gl.drawArrays(gl.TRIANGLES,0,3)};
 const sv=gl.createVertexArray(),sb=gl.createBuffer();gl.bindVertexArray(sv);gl.bindBuffer(gl.ARRAY_BUFFER,sb);
 [[0,3,0],[1,2,12],[2,4,20]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
 G.stream=(arr)=>{gl.bindVertexArray(sv);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,arr.length/9)};
 gl.bindVertexArray(null);
 return G}

/* mesh builders push [x,y,z,nx,ny,nz,u,v] */
const Build={
 quad(o,a,b,c,d,ua=[0,0],ub=[1,0],uc=[1,1],ud=[0,1],n){n=n||V3.nrm(V3.cross(V3.sub(b,a),V3.sub(d,a)));
  for(const [p,u] of [[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]])o.push(...p,...n,...u)},
 /* box with chamfered front face: reads as cast metal under vertex light */
 plaque(o,x,y,z,w,h,d,ch){const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,zf=z+d/2,zb=z-d/2,c=ch;
  const F=[[x0+c,y0+c,zf],[x1-c,y0+c,zf],[x1-c,y1-c,zf],[x0+c,y1-c,zf]],E=[[x0,y0,zf-c],[x1,y0,zf-c],[x1,y1,zf-c],[x0,y1,zf-c]],B=[[x0,y0,zb],[x1,y0,zb],[x1,y1,zb],[x0,y1,zb]];
  const uv=p=>[(p[0]-x0)/w,1-(p[1]-y0)/h],q=(a,b,e,f)=>Build.quad(o,a,b,e,f,uv(a),uv(b),uv(e),uv(f));
  q(...F);for(let i=0;i<4;i++){const j=(i+1)%4;q(E[i],E[j],F[j],F[i]);q(B[i],B[j],E[j],E[i])}q(B[1],B[0],B[3],B[2])},
 tube(o,x,z,y0,y1,r0,r1,n=6){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,y)=>[x+Math.sin(t)*r,y,z+Math.cos(t)*r];
  Build.quad(o,p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),[i/n,1],[(i+1)/n,1],[(i+1)/n,0],[i/n,0])}},
 tubeX(o,y,z,x0,x1,r0,r1,n=6){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,x)=>[x,y+Math.sin(t)*r,z+Math.cos(t)*r];
  Build.quad(o,p(a,r0,x0),p(a,r1,x1),p(b,r1,x1),p(b,r0,x0))}},
 cloth(o,w,h,nx,ny){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const P=(a,b)=>[(a/nx-.5)*w,-b/ny*h,0],U=(a,b)=>[a/nx,b/ny];
  Build.quad(o,P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),U(i,j+1),U(i+1,j+1),U(i+1,j),U(i,j),[0,0,1])}},
 /* extrude a convex 2D outline (counter-clockwise) between two depths */
 prism(o,pts,z0,z1){for(let i=1;i<pts.length-1;i++)for(const[z,nz]of[[z1,1],[z0,-1]])for(const k of[0,i,i+1])o.push(pts[k][0],pts[k][1],z,0,.25,nz,pts[k][0]*1.5,pts[k][1]*1.5);
  pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];Build.quad(o,[a[0],a[1],z1],[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1]],[a[0],a[1]+.1],[b[0],b[1]+.1],[b[0],b[1]])})},
 mirror(pts){return pts.map(p=>[-p[0],p[1]]).reverse()},
 wall(o,r,y0,y1,n=40){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];Build.quad(o,p(a,y0),p(b,y0),p(b,y1),p(a,y1),[0,1],[1,1],[1,0],[0,0])}},
 disc(o,r,y,n=48){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=t=>[Math.sin(t)*r,y,Math.cos(t)*r],u=t=>[.5+Math.sin(t)*.5,.5+Math.cos(t)*.5];
  o.push(0,y,0,0,1,0,.5,.5,...p(a),0,1,0,...u(a),...p(b),0,1,0,...u(b))}},
 ground(o,s,n,rep){for(let j=0;j<n;j++)for(let i=0;i<n;i++){const P=(a,b)=>[(a/n-.5)*s,0,(b/n-.8)*s],U=(a,b)=>[a/n*rep,b/n*rep];
  Build.quad(o,P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),U(i,j+1),U(i+1,j+1),U(i+1,j),U(i,j),[0,1,0])}}};

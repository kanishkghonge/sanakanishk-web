/* The moving backgrounds. Each one is a small WebGL shader driven by the beat and the colours of the cover. */
window.SCENES=(function(){
var H='precision highp float;uniform vec2 R;uniform float t,b,m,h,p,k,bd,dk,wa,ph,sd;uniform vec3 c1,c2,c3;uniform float S[16];'+
'float H1(float n){return fract(sin(n*127.1+sd)*43758.5453);}float H2(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}'+
'float N(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(H2(i),H2(i+vec2(1,0)),f.x),mix(H2(i+vec2(0,1)),H2(i+vec2(1,1)),f.x),f.y);}'+
'float F(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*N(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return s;}'+
'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}'+
'float sp(float x){float v=0.,q=clamp(x,0.,.999)*16.;for(int i=0;i<16;i++)if(float(i)<=q&&q<float(i)+1.)v=S[i];return v;}\n';
var M='\nvoid main(){vec2 q=(gl_FragCoord.xy*2.-R)/R.y;q+=wa*.07*vec2(sin(q.y*5.+t*3.),cos(q.x*4.+t*2.6));q*=1.-.10*p-.22*bd;'+
'vec3 c=scene(q);c=mix(c,vec3(.02,.12,.22)+c*vec3(.2,.55,.85),wa*.75);float v=length((gl_FragCoord.xy/R-.5)*vec2(1.,1.1));c*=1.12-v*v*1.5;'+
'c*=1.-dk*.93;c+=(H2(gl_FragCoord.xy+fract(t)*91.)-.5)*.035;c=c/(1.+max(c.r,max(c.g,c.b))*.22);gl_FragColor=vec4(max(c,0.),1.);}';
var A=[
// tunnel
'vec3 scene(vec2 q){q*=rot(t*.12);float r=length(q)+.001,a=atan(q.y,q.x)/6.28318;float z=.55/r+t*1.3;float s=floor(z*2.);float g=fract(z*2.);float e=fract(a*12.+s*.5+t*.05);'+
'float l=smoothstep(.12,.0,min(g,1.-g))+smoothstep(.07,.0,min(e,1.-e));float on=step(.62,H2(vec2(s,mod(floor(a*12.+s*.5+t*.05),12.)+floor(ph*.5))));'+
'vec3 c=mix(c1,c2,.5+.5*sin(s*1.7));c=c*l*(.55+p)+mix(c2,c3,H1(s))*on*(.25+.9*k);c*=smoothstep(.02,.75,r)*1.25;return c+c1*.10*(1.+3.*p)/(r*2.+.25)*.6;}',
// neon road and sun
'vec3 scene(vec2 q){float hz=-.12;vec3 c;if(q.y<hz){float d=hz-q.y;vec2 g=vec2(q.x/d*.45,.35/d+t*2.2);vec2 f=abs(fract(g)-.5);float w=.02+.035/(1.+d*9.);float l=smoothstep(.5-w*2.,.5,f.x)+smoothstep(.5-w*2.4,.5,f.y);'+
'c=c1*l*(.6+1.3*p)*smoothstep(0.,.25,d)+c1*.09;}else{float y=q.y-hz;c=mix(c1*.55,c2*.12,clamp(y*.95,0.,1.));vec2 s=q-vec2(0,hz+.5);float r=length(s),z=.52+.05*p;float cut=step(.0,sin((s.y+.02)*46.+t*1.5)+1.35*(s.y+.35)*2.);float D=smoothstep(z,z-.012,r)*mix(cut,1.,step(.12,s.y));'+
'c=mix(c,mix(c1,c3,clamp(s.y+.55,0.,1.))*1.35,D);c+=c3*.09/(abs(r-z)*5.+.13)*(.5+p);float x=abs(q.x)*.52;float bx=floor(x*16.)/16.;float ht=(.05+.62*sp(bx+.01))*step(.18,x);float bar=step(y,ht)*step(.12,fract(x*16.));c=mix(c,c2*.10+c2*step(.55,fract(y*24.))*step(.3,fract(x*64.))*(.6+k),bar);'+
'c+=vec3(1)*step(.9965,H2(floor(gl_FragCoord.xy/3.)))*y*.8*(1.-D);}return c;}',
// liquid
'vec3 scene(vec2 q){vec2 a=q*1.15;float T=t*.35;vec2 w=vec2(F(a+T),F(a+vec2(5.2,1.3)-T));vec2 v=vec2(F(a+3.2*w+vec2(1.7,9.2)+T*.6),F(a+3.2*w+vec2(8.3,2.8)-T*.5));float f=F(a+(3.4+1.2*b)*v);'+
'float g=smoothstep(.28,.72,f);vec3 c=mix(c1*.10,c1,g);c=mix(c,c2,smoothstep(.42,.72,v.x));c=mix(c,c3,smoothstep(.55,.78,w.y*g+.16*p));float r=abs(fract(f*7.+t*.2)-.5);c+=smoothstep(.07,.0,r)*(.18+.9*p)*c3;return c*(.55+g*.9);}',
// club lasers
'vec3 scene(vec2 q){float fog=F(q*1.6+vec2(t*.35,-t*.1));vec3 c=mix(c1,c2,.5+.5*q.x)*fog*.42;for(int i=0;i<9;i++){float n=float(i);vec2 o=vec2((n-4.)*.46,1.12);float s=mod(n,2.)<.5?1.:-1.;float a=s*(.25+.55*sin(t*.8+n*.7+floor(ph/8.)*1.9));vec2 d=vec2(sin(a),-cos(a)),u=q-o;float al=dot(u,d);float di=abs(u.x*d.y-u.y*d.x);'+
'float on=.3+.7*step(.45,H1(n+floor(ph)*3.7));float w=.004+.05*max(al,0.)*.12;vec3 L=mod(n,3.)<1.?c1:mod(n,3.)<2.?c2:c3;c+=L*on*(.0052/(di+.004)+.16*smoothstep(w*9.,0.,di))*step(0.,al)*(.45+.9*fog)*(.55+1.1*p);}'+
'float fl=smoothstep(-.55,-1.1,q.y);c+=mix(c1,c2,.5+.5*sin(q.x*3.+t))*fl*(.25+.7*p);return c;}',
// kaleidoscope
'vec3 scene(vec2 q){float r=length(q),a=atan(q.y,q.x)+t*.12;float n=6.2832/(floor(mod(sd,3.))*2.+6.);a=abs(mod(a,n)-n*.5);vec2 u=r*vec2(cos(a),sin(a));u*=rot(t*.17);vec3 c=vec3(0);float s=0.;vec2 z=u*1.15;for(int i=0;i<7;i++){z=abs(z)/clamp(dot(z,z),.12,3.)-vec2(.78+.05*sin(t*.4),.62+.10*b);z*=rot(.35);float d=length(z);s+=exp(-3.5*abs(d-.42));float w=float(i)/7.;c+=mix(c1,mix(c2,c3,w),.5+.5*sin(w*6.+t))*.028/(abs(d-.4-.1*p)+.03);}'+
'return c*(.6+.8*p)+c1*s*.035;}',
// warp speed
'vec3 scene(vec2 q){float r=length(q)+.001,a=atan(q.y,q.x);vec3 c=mix(c1,c2,.5+.5*sin(a*2.+t*.3))*F(q*1.3+t*.1)*.50+c2*.09/(r+.12)*(1.+2.*p);for(int i=0;i<4;i++){float n=float(i),k2=60.+n*34.;float s=floor((a/6.2832+.5)*k2);float x=H2(vec2(s,n+1.));float z=fract(x*7.+t*(.35+.4*x)+n*.25);float R1=z*z*2.6;float w=abs(fract((a/6.2832+.5)*k2)-.5);float len=.05+.35*z+.25*bd;float l=smoothstep(len,0.,abs(r-R1))*smoothstep(.34,.0,w)*step(.45,x);c+=l*mix(vec3(1),x<.7?c1:c3,.65)*z*(1.+1.4*p);}'+
'float g=fract(ph)*2.2;c+=c3*.02/(abs(r-g)+.02)*(1.-fract(ph))*.8;return c;}',
// flying through neon blocks
'float bx(vec3 q,vec3 s){q=abs(q)-s;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}vec3 scene(vec2 q){vec3 o=vec3(sin(t*.3)*.5,cos(t*.23)*.35,t*3.),d=normalize(vec3(q*rot(sin(t*.2)*.5),1.25));vec3 c=vec3(0);float z=.05;for(int i=0;i<46;i++){vec3 u=o+d*z;vec3 id=floor(u/2.);vec3 v=mod(u,2.)-1.;float n=H2(id.xy+id.z*1.7);float s=.20+.24*n*(.5+p);float x=bx(v,vec3(s));float ed=abs(x)+.012;vec3 L=n<.36?c1:n<.7?c2:c3;'+
'float open=smoothstep(.35,.9,length(u.xy-o.xy));c+=L*open*.0105/ed*exp(-z*.15)*(.55+1.2*k*step(.5,fract(n*9.+floor(ph)*.37)));z+=max(.055,abs(x)*.72);if(z>17.)break;}return c;}',
// disco ball
'vec3 scene(vec2 q){vec2 e=q-vec2(0,.12);float r=length(e),Z=.62+.03*p;vec3 c=mix(c1*.13,c2*.10,.5+.5*q.y);float a=atan(e.y,e.x);for(int i=0;i<3;i++){float n=float(i);float K=30.+n*12.;vec2 g=vec2((a/6.28318+.5)*K+t*(.45+.2*n),log(r+.05)*(5.+n)-t*.15);vec2 id=floor(g),f=fract(g)-.5;id.x=mod(id.x,K);float x=H2(id+n*7.);c+=(x<.5?c1:x<.8?c2:c3)*smoothstep(.30,.08,length(f))*step(.35,x)*(.32+.9*p)*step(Z,r);}'+
'if(r<Z){float y=sqrt(Z*Z-r*r);vec3 n=vec3(e,y)/Z;float la=asin(n.y),lo=atan(n.x,n.z)+t*.5;vec2 g=vec2(lo*7.6394,la*7.6394);vec2 id=floor(g),f=abs(fract(g)-.5);float x=H2(id);float tw=pow(.5+.5*sin(x*40.+t*3.+ph*1.57),6.);float gap=smoothstep(.5,.42,max(f.x,f.y));vec3 L=x<.4?c1:x<.75?c2:c3;c=(L*(.18+.35*n.y+.25*n.z)+mix(L,vec3(1),.6)*tw*(1.+1.6*p))*gap+.02;}c+=c3*.012/(abs(r-Z)+.012)*(.3+p);return c;}',
// blobs
'vec3 scene(vec2 q){float s=0.,s2=0.;for(int i=0;i<8;i++){float n=float(i);vec2 o=vec2(sin(t*(.5+.09*n)+n*2.1)*1.35,cos(t*(.43+.07*n)+n*1.3)*.75);float d=length(q-o);float w=(.10+.09*H1(n)+.07*b)/(d+.02);s+=w;s2+=w*n;}s2/=s*8.;float e=smoothstep(1.55,1.75,s);vec3 L=mix(c1,mix(c2,c3,smoothstep(.45,.75,s2)),smoothstep(.25,.6,s2));vec3 c=L*e*(.45+.5*smoothstep(1.7,4.,s))+L*.05/(abs(s-1.65)+.05)*(.8+1.6*p);float r=abs(fract(s*2.3-t*.4)-.5);c+=(1.-e)*c2*smoothstep(.08,0.,r)*.30;return c;}',
// pop art dots
'vec3 scene(vec2 q){q*=rot(.35+.05*sin(t*.3));float bt=floor(ph);float n=9.;vec2 g=q*n,id=floor(g),f=fract(g)-.5;float w=.5+.5*sin(length(id/n)*7.-t*4.);float z=.10+.36*w+.14*p;float d=smoothstep(z,z-.05,length(f));float A1=mod(floor(bt/4.),3.);vec3 bg=A1<1.?c1:A1<2.?c2:c3,fgc=A1<1.?c3:A1<2.?c1:c2;float ray=step(0.,sin(atan(q.y,q.x)*10.+t*.8));vec3 c=mix(bg*.62,bg*.36,ray);return mix(c,mix(fgc,vec3(1),.12*p),d);}'
];
return A.map(function(s){return H+s+M;});
})();

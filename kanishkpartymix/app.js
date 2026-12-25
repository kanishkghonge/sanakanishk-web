/* Kanishk Party Mix: plays the mix (two files joined inside a silence) and draws everything in time with it. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},M=window.MIX,B=document.body,W=$('world');
if(!M){$('count').textContent='data.js is missing. Keep all the files together in one folder.';$('go').hidden=true;return;}
var S=M.songs,FX=M.fx,DUR=M.dur,N=S.length,mi=0;                       // mi: 0 = English mix, 1 = Hindi, Punjabi, English mix
var clamp=function(x,a,b){return x<a?a:x>b?b:x;},mix=function(a,b,x){return a+(b-a)*x;},rnd=Math.random;
function mmss(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2);}
function css(c,a){var r=c.map(function(x){return Math.round(clamp(x,0,1)*255);}).join(',');return a==null?'rgb('+r+')':'rgba('+r+','+a+')';}
var MIXES=[M,window.MIX2],NAMES=['English mix','Hindi, Punjabi, English mix'],DIR=['','desi/'];
var cover=function(i,m){return DIR[m==null?mi:m]+'covers/'+('0'+i).slice(-2)+'.jpg';};
var small=function(i,m){return cover(i,m).replace('covers/','covers/small/');};
var bin=atob(M.env),EN=bin.length/M.ch|0;
function env(t,c){var x=clamp(t*M.fps,0,EN-2),i=x|0,f=x-i;return mix(bin.charCodeAt(i*M.ch+c),bin.charCodeAt((i+1)*M.ch+c),f)/255;}
function songAt(t){var a=0,b=N-1;while(a<b){var m=(a+b+1)>>1;if(S[m].t<=t)a=m;else b=m-1;}return a;}
var store={get:function(k){try{return localStorage.getItem('kpm:'+k);}catch(e){return null;}},set:function(k,v){try{localStorage.setItem('kpm:'+k,v);}catch(e){}}};

/* ---------- sound: with and without vocals, each in two overlapping halves joined inside a silence ---------- */
var CUT=M.cut,OFF=[0,CUT-4],SETS=[[['mix-1.m4a','mix-2.m4a'],['karaoke-1.m4a','karaoke-2.m4a'],['voice-1.m4a','voice-2.m4a']],[['desi/mix.m4a']]],FILES=SETS[0],AA=SETS[0].map(function(q,m){return q.map(function(f){var a=new Audio();a.preload='none';a.addEventListener('loadedmetadata',function(){if(a._on&&a._to!=null){if(Math.abs(a.currentTime-a._to)>.3)a.currentTime=a._to;a._to=null;}});return a;});});
function need(m,k){var a=AA[m][k];if(!a._on){a._on=1;a.preload='auto';a.src=FILES[m][k];a.load();}return a;}      // only fetch a file once it is really wanted
function setAt(a,t){a._to=a.readyState>0?null:t;try{a.currentTime=t;}catch(e){}}
var A=AA[0],mode0=0,cur=0,want=false,vol=+(store.get('vol')||1),duck=1,busy=0,primed=false,sw=null;
if(!(vol>=0&&vol<=1))vol=1;
function setVol(){for(var m=0;m<2;m++)for(var k=0;k<2;k++)AA[m][k].volume=m===mode0&&k===cur?clamp(vol*duck,0,1):0;}
function raw(){return A[cur].currentTime+OFF[cur];}
function swap(){var o=A[cur];cur=1-cur;A[cur].muted=false;setVol();o.muted=true;o.pause();primed=false;}
function join(){                                              // called often: lines up part 2 under part 1, then swaps
  if(cur||!want||busy||sw||!FILES[0][1])return;var a=A[0],b=A[1],t=a.currentTime;if(t>CUT-75)need(mode0,1);
  if(!primed&&t>CUT-3.7&&t<CUT){primed=true;b.muted=true;b.volume=0;b.playbackRate=1;b.currentTime=t-OFF[1]+.03;play(b);return;}
  if(primed&&t<CUT-.12){var d=b.currentTime+OFF[1]-t;if(!b.seeking&&!b.paused){if(Math.abs(d)>.35)b.currentTime=t-OFF[1]+.03;else b.playbackRate=Math.abs(d)<.006?1:clamp(1-d*2,.8,1.25);}}
  if(t>=CUT||a.ended){b.playbackRate=1;if(!primed||b.paused||Math.abs(b.currentTime+OFF[1]-t)>.35){b.currentTime=Math.max(0,(a.ended?CUT:t)-OFF[1]);play(b);}swap();}
}
function vocals(on){if(!M.kar)return;                                          // line the other version up silently, then cross over in a blink
  var m=on?0:1;if(sw){clearInterval(sw.i);sw.n.pause();sw.n.playbackRate=1;sw=null;}
  if(m===mode0){voxUI(on);return;}voxUI(on);
  var o=A[cur],n=need(m,cur),c=cur,t0=Date.now(),ok=0;
  if(primed){A[1].pause();primed=false;}
  function done(){clearInterval(q.i);sw=null;n.playbackRate=1;n.muted=false;if(!want){n.pause();}A=AA[m];mode0=m;var v0=clamp(vol*duck,0,1),k=0,f=setInterval(function(){k++;var y=k/5;if(mode0===m){n.volume=v0*Math.min(1,y);o.volume=v0*(1-Math.min(1,y));}if(k>=5){clearInterval(f);if(mode0===m){o.pause();setVol();}}},14);if(/^Loading/.test($('msg').textContent))say('');}
  var q={n:n};
  if(!want){setAt(n,o.currentTime);A=AA[m];mode0=m;n.muted=false;setVol();return;}
  n.muted=true;n.volume=0;setAt(n,o.currentTime+.05);play(n);
  sw=q;q.i=setInterval(function(){
    if(!want||cur!==c||busy){clearInterval(q.i);sw=null;n.pause();n.playbackRate=1;voxUI(mode0===0);return;}
    if(n.readyState<3||n.seeking){if(Date.now()-t0>700)say('Loading the music');return;}
    if(n.paused){play(n);return;}
    var d=n.currentTime-o.currentTime;if(Math.abs(d)>.25){n.currentTime=o.currentTime+.04;ok=0;return;}
    if(Math.abs(d)<(Date.now()-t0>500?.022:.012))ok++;else ok=0;n.playbackRate=Math.abs(d)<.005?1:clamp(1-d*2.5,.85,1.15);
    if(ok>=2||(q.r=(q.r||0)+1)>90)done();
  },25);
}
/* with vocals off, the singer alone plays quietly on top at the level of the Voice slider */
var guide=store.get('guide')===null?.2:clamp(+store.get('guide')||0,0,1),lv=0,test=new Audio();test.volume=.5;var canVol=test.volume===.5;if(!canVol)guide=0;
function hush(){lv=0;AA[2].forEach(function(v){v.volume=0;if(v._on&&!v.paused)v.pause();v.playbackRate=1;});}
function voice(){
  var a=A[cur],v=AA[2][cur],o=AA[2][1-cur];
  if(mode0!==1||!want||busy||sw||!guide&&lv<.01||a.readyState<3||a.paused){if(lv||!AA[2][0].paused||!AA[2][1].paused)hush();return;}
  if(o._on&&!o.paused){o.volume=0;o.pause();lv=0;}
  if(cur===0&&a.currentTime>CUT-60){need(2,1);if(a.currentTime>CUT-5&&!o._cue&&o.readyState>0){o._cue=1;o.currentTime=CUT-OFF[1]+.05;}}else if(cur===0)o._cue=0;
  if(!v._on){need(2,cur);setAt(v,a.currentTime+.05);}
  if(v.readyState<1)return;
  if(v.paused){if(Math.abs(v.currentTime-a.currentTime)>.3)v.currentTime=a.currentTime+.05;v.muted=false;v.volume=0;play(v);return;}
  if(v.seeking||v.readyState<3){lv=0;v.volume=0;return;}
  var d=v.currentTime-a.currentTime;if(Math.abs(d)>.3){lv=0;v.volume=0;v.currentTime=a.currentTime+.05;return;}
  v.playbackRate=Math.abs(d)<.015?1:clamp(1-d*1.5,.85,1.15);
  var g=Math.abs(d)<.07?guide:0;lv+=clamp(g-lv,-.12,.12);v.volume=clamp(vol*duck*lv,0,1);
}
setInterval(voice,40);
function setGuide(x){if(!canVol)return;guide=clamp(Math.round(x*100)/100,0,1);store.set('guide',guide);guideUI();poke();}
function guideUI(){$('guide').value=guide;$('gpc').textContent=Math.round(guide*100)+'%';}
function voxUI(on){$('gwrap').hidden=on||!canVol;$('vox').textContent=on?'Vocals on':'Vocals off';$('vox').setAttribute('aria-pressed',on);}
function play(a){var p=a.play();if(p&&p.catch)p.catch(function(e){if(e.name!=='AbortError'&&a===A[cur]){want=false;icon();say('Press play to start the sound');}});}
function icon(){$('pi').setAttribute('d',want?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z');$('play').setAttribute('aria-label',want?'Pause':'Play');if(navigator.mediaSession)try{navigator.mediaSession.playbackState=want?'playing':'paused';}catch(e){}}
function toggle(){want=!want;if(want){if(raw()>=DUR-.3)seek(0);else play(A[cur]);awake();}else{AA.forEach(function(q){q[0].pause();q[1].pause();});primed=false;}icon();poke();}
function seek(t){
  t=clamp(t,0,DUR-.2);busy++;var my=busy;if(sw){clearInterval(sw.i);sw.n.pause();sw.n.playbackRate=1;sw=null;voxUI(mode0===0);}duck=0;setVol();
  setTimeout(function(){if(my!==busy)return;var k=t<CUT?0:1;if(k!==cur){A[cur].pause();cur=k;}need(mode0,k);A[1-cur].pause();primed=false;A[cur].muted=false;A[cur].playbackRate=1;setAt(A[cur],t-OFF[cur]);
    T=t;lastRaw=-1;curSong=-1;fxOn=-1;kReset=true;hitQ=0;if(want)play(A[cur]);duck=1;setVol();busy=0;},want?70:0);
}
function skip(d){var i=songAt(T+.05);if(d<0&&T-S[i].t>4)d=0;i=clamp(i+d,0,N-1);if(d>0&&songAt(T+.05)===N-1)i=0;seek(S[i].t+.001);poke();}
AA.forEach(function(q,m){q.forEach(function(a,k){
  a.addEventListener('error',function(){if(!a._on||(m!==mode0&&!sw))return;if(sw){clearInterval(sw.i);sw=null;voxUI(mode0===0);}say('Cannot load '+FILES[m][k]+'. Keep all the files together in one folder.');});
  a.addEventListener('waiting',function(){if(a===A[cur]&&want)say('Loading the music');});
  ['playing','seeked','pause'].forEach(function(e){a.addEventListener(e,function(){if(a===A[cur]&&/^Loading/.test($('msg').textContent)&&!(e==='seeked'&&a.readyState<3))say('');});});
  a.addEventListener('timeupdate',join);
  a.addEventListener('ended',function(){if(a!==A[cur])return;if(k||!FILES[0][1]){want=false;icon();show();}else join();});
});});
setInterval(join,30);
var stall=0,stT=-1;setInterval(function(){                    // connection hung: ask for the music again from the same spot
  var a=A[cur];if(!want||busy||!a._on||a.readyState>2&&a.currentTime!==stT){stall=0;stT=a.currentTime;return;}
  stall++;if(stall===3)say('Loading the music');if(stall>=15){stall=0;var t=a._to!=null?a._to:a.currentTime;a.load();setAt(a,t);play(a);}
},1000);
var sayT;function say(s){clearTimeout(sayT);$('msg').textContent=s;if(s&&!/^(Loading|Cannot)/.test(s))sayT=setTimeout(function(){$('msg').textContent='';},3000);}

/* ---------- WebGL backgrounds ---------- */
var cv=$('gl'),gl=null,progs=[],scale=.75,buf;
function initGL(){
  progs=[];try{var o={alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'};gl=cv.getContext('webgl',o)||cv.getContext('experimental-webgl',o);}catch(e){gl=null;}
  if(!gl)return;buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var sh=function(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;},vs=sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),i=0;
  (function next(){if(!gl||gl.isContextLost()||i>=window.SCENES.length)return;var p=gl.createProgram(),fs=sh(gl.FRAGMENT_SHADER,window.SCENES[i]);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(gl.getProgramParameter(p,gl.LINK_STATUS)){var u={},n=['R','t','b','m','h','p','k','bd','dk','wa','ph','sd','c1','c2','c3','S'];n.forEach(function(x){u[x]=gl.getUniformLocation(p,x);});progs.push({p:p,u:u,id:i});}
    else (window.PARTY.errors=window.PARTY.errors||[]).push(i+': '+(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(p)));
    i++;setTimeout(next,15);})();
}
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();progs=[];});
cv.addEventListener('webglcontextrestored',initGL);
var fg=$('fg'),g=fg.getContext('2d'),w=0,h=0,vw=1,vh=1;
function size(){vw=window.innerWidth||1;vh=window.innerHeight||1;var d=Math.min(window.devicePixelRatio||1,1920/Math.max(vw,vh));if(d<.5)d=.5;w=fg.width=Math.round(vw*d);h=fg.height=Math.round(vh*d);glSize();fit();ka=-2;}
function glSize(){var k=Math.min(1,1920/Math.max(vw,vh))*scale;cv.width=Math.max(160,Math.round(vw*k));cv.height=Math.max(90,Math.round(vh*k));}
window.addEventListener('resize',size);

/* ---------- show state ---------- */
function saved(m){var x=+(store.get(m?'pos2':'pos')||0);return x>=0&&x<MIXES[m].dur-5?x:0;}
var T=saved(0),lastRaw=-1,curSong=-1,fxOn=-1,hitQ=0,seg=-1,look=0,lay=0,sc=0,flashOK=true,lastFlash=0,fl=0,st=0,sp=1,kick=0,shake=0,dark=0,spec=[],C=[[1,.2,.5],[.2,.8,1],[1,.8,.2]],TC=C,parts=[],rings=[],li=-1,words=[],vis=0,rot=0,seed=1,noLyr=false;
for(var q0=0;q0<16;q0++)spec.push(0);
var LAY=['','l-side','l-word','','l-wall','l-side','l-word'];
function reduced(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function flash(x){if(!flashOK){x*=.12;}var n=performance.now();if(n-lastFlash<380)return;lastFlash=n;fl=Math.max(fl,x);}
function hit(x){flash(.75*x);shake=Math.max(shake,x);rings.push({t:0,s:x});if(rings.length>5)rings.shift();confetti(Math.round(90*x));}
function confetti(n){for(var i=0;i<n&&parts.length<420;i++){var a=rnd()*6.283,v=(.35+rnd()*1.1);parts.push({x:.5+(rnd()-.5)*.1,y:.42,vx:Math.cos(a)*v*.62,vy:Math.sin(a)*v-.45,r:rnd()*6,vr:(rnd()-.5)*14,s:.006+rnd()*.012,c:rnd()*4|0,l:1.6+rnd()*1.6});}}
var cardT;
function setSong(i,jump){
  curSong=i;var s=S[i],u='url("'+cover(i)+'")';TC=s.c;look=(i*7)%97;seg=-1;seed=(i*1.37)%9+1;li=-1;noLyr=false;
  ['cover','e1','e2'].forEach(function(k){$(k).style.backgroundImage=u;});
  var x=$('wall').children;for(var k=0;k<x.length;k++)x[k].style.backgroundImage=u;
  if(S[i+1]){var im=new Image();im.src=cover(i+1);}
  var r=document.documentElement.style;r.setProperty('--c1',css(s.c[0]));r.setProperty('--c2',css(s.c[1]));r.setProperty('--c3',css(s.c[2]));r.setProperty('--hi',css(s.c[2].map(function(x){return x+(1-x)*(s.c[2][1]<.55?.5:.12);})));
  $('card').children[0].textContent=s.n;$('card').children[1].textContent=s.a;$('card').className='in';clearTimeout(cardT);cardT=setTimeout(function(){$('card').className='';},6500);
  $('meta').children[0].textContent=s.n;$('meta').children[1].textContent=s.a+(S[i+1]?'  ·  Next: '+S[i+1].n:'');
  var l=$('songs').children;for(k=0;k<l.length;k++)l[k].className=k===i?'on':'';
  if(navigator.mediaSession&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.n,artist:s.a,album:'Kanishk Party Mix',artwork:/^http/.test(location.protocol)?[{src:new URL(cover(i),location.href).href,sizes:'800x800',type:'image/jpeg'}]:[]});}catch(e){}
  if(T-s.t<2)hit(1);
}
function phrase(ph){                                          // new background and layout every 8 bars, on the beat
  var n=Math.floor(ph/32+.001);if(n===seg)return;var first=seg<0;seg=n;sc=((look+n*3)%10+10)%10;lay=((look+n)%LAY.length+LAY.length)%LAY.length;layout();if(!first){flash(.4);shake=Math.max(shake,.5);}
}
function layout(){var L=LAY[lay];if(noLyr&&(L==='l-word'||L==='l-side'))L='';var c='';if(B.classList.contains('quiet'))c+=' quiet';if(B.classList.contains('idle'))c+=' idle';if(W._crowd)c+=' crowd';if(kar)c+=' kar';B.className=(L+c).trim();fit();}

/* lyrics */
function setLine(i){
  li=i;var el=$('lyric'),L=S[curSong].l[i];el.textContent='';words=[];if(!L)return;
  el.className='k'+((curSong+i*(curSong%2))%4);var ws=L[2].split(/\s+/),tot=0,len=clamp((L[1]-L[0])*.82,.25,Math.max(.6,L[2].length*.085));
  ws.forEach(function(x){tot+=x.length+1.5;});var a=0;
  ws.forEach(function(x,k){var s=document.createElement('span');s.textContent=x;el.appendChild(s);if(k<ws.length-1)el.appendChild(document.createTextNode(' '));words.push({e:s,t:L[3]?L[3][k][0]:L[0]+len*a/tot,o:-1});a+=x.length+1.5;});fit();
}
function fit(){var el=$('lyric');if(!el.firstChild)return;el.style.fontSize='';var max=vh*(W._crowd?.52:LAY[lay]==='l-side'?.66:LAY[lay]?.62:.26),f=parseFloat(getComputedStyle(el).fontSize),n=0;while(n++<9&&(el.offsetHeight>max||el.scrollWidth>el.clientWidth+4)){f*=.86;el.style.fontSize=f+'px';}}
var kar=false,kl=[],kSong=-1,ka=-2;
function kBuild(){                                            // every line of the song in one scrolling column, each word has a coloured copy that fills in
  kSong=curSong;ka=-2;kl=[];var el=$('kara');el.textContent='';var L=S[curSong].l;
  L.forEach(function(l){var d=document.createElement('div'),ws=l[2].split(/\s+/),q=[];d.className='kl';ws.forEach(function(x,k){var s=document.createElement('span'),i=document.createElement('i');s.textContent=x;i.textContent=x;i.setAttribute('aria-hidden','true');s.appendChild(i);d.appendChild(s);if(k<ws.length-1)d.appendChild(document.createTextNode(' '));
    var n=l[3]?l[3][k]:[l[0]+(l[1]-l[0])*.8*k/ws.length,l[0]+(l[1]-l[0])*.8*(k+1)/ws.length];q.push({i:i,a:n[0],b:n[1],p:-1});});
    d.onclick=function(e){e.stopPropagation();seek(Math.max(S[curSong].t+.001,l[0]-.15));};el.appendChild(d);kl.push({d:d,w:q,s:q[0].a,a:0,b:0});});
  var F=[],j,x,A0,pr=-1;kl.forEach(function(o){o.w.forEach(function(w){F.push(w);});});A0=F.map(function(w){return w.a;});      // singers read ahead: every word lights up when the word two before it is sung
  for(j=0;j<F.length;j++){x=F[j];x.s=A0[j];x.d=x.b-x.a;x.a=Math.max(pr+.03,A0[j]-(j<2?.9:clamp(A0[j]-A0[j-2],.4,1.3)));pr=x.a;}
  for(j=0;j<F.length;j++){x=F[j];x.b=Math.max(x.a+.05,Math.min(x.a+x.d,j+1<F.length?F[j+1].a:1e9));}
  kl.forEach(function(o){o.a=o.w[0].a;o.b=o.w[o.w.length-1].b;});
  if(!kl.length)el.textContent='No words for this one, just dance';
}
function karaoke(t){
  if(kSong!==curSong)kBuild();var i,n=0,x;for(i=0;i<kl.length;i++)if(kl[i].a<=t+.12)n=i;
  if(kl.length>n+1&&t>kl[n].b+.9&&kl[n+1].a-t<2.6)n++;                 // move up early so singers can read what is next
  if(n!==ka&&kl.length){ka=n;for(i=0;i<kl.length;i++){x=kl[i];x.d.className='kl'+(i===n?' at':i===n+1?' up':i===n-1?' was last':i<n?' was':'');}kPos();}
  for(i=Math.max(0,n-1);i<Math.min(kl.length,n+2);i++)for(var k=0;k<kl[i].w.length;k++){x=kl[i].w[k];var p=t<=x.a?0:t>=x.b?100:Math.round(100*(t-x.a)/(x.b-x.a));if(p!==x.p){x.p=p;x.i.style.width=p+'%';}}
  if(kReset){kReset=false;for(i=0;i<kl.length;i++)if(i<n-1||i>n+1)for(k=0;k<kl[i].w.length;k++){x=kl[i].w[k];p=i<n?100:0;x.p=p;x.i.style.width=p+'%';}}
  var g=kl[n]?kl[n].s-t:0,o='';if(g>.15&&g<4&&(n===0||kl[n].s-kl[n-1].b>3.4))o='\u25CF\u25CF\u25CF'.slice(0,Math.ceil(Math.min(3,g*S[curSong].bpm/60/(S[curSong].bpm>105?2:1))));if($('dots').textContent!==o)$('dots').textContent=o;
}
var kReset=false;
function kPos(){if(!kl[ka])return;var d=kl[ka].d;$('kara').style.transform='translateY('+(vh*.44-d.offsetTop-d.offsetHeight/2)+'px)';}
function karOn(on,keep){if(on&&!M.kar)return;kar=on;$('kar').setAttribute('aria-pressed',on);$('kar').textContent=on?'Exit karaoke':'Karaoke';kSong=-1;kReset=true;layout();if(!keep)vocals(!on);poke();}
function lyrics(t){
  if(kar){karaoke(t);return;}
  var L=S[curSong].l,i=-1,a=Math.max(0,li-1);if(li>=0&&L[a]&&L[a][0]>t)a=0;for(;a<L.length&&L[a][0]<=t+.04;a++)i=a;
  if(i>=0&&t>L[i][1]+.05)i=-1;if(i!==li)setLine(i);
  for(var k=0;k<words.length;k++){var x=words[k],o=t+.03>=x.t?(k===words.length-1||t+.03<words[k+1].t?2:1):0;if(o!==x.o){x.o=o;x.e.className=o===2?'on now':o?'on':'';}}
  var near=i>=0;if(!near)for(a=0;a<L.length;a++)if(L[a][0]>t&&L[a][0]<t+5||L[a][1]<t&&L[a][1]>t-4){near=true;break;}
  if(noLyr!==!near){noLyr=!near;layout();}
}

/* ---------- drawing over the background ---------- */
var CR=[];(function(){for(var i=0;i<34;i++)CR.push({x:(i+.5)/34+(rnd()-.5)*.02,s:.75+rnd()*.5,o:rnd(),r:i%2,a:rnd(),h:rnd()});})();
function crowd(ph,e,cd){
  var col='#050409',bf=ph*Math.PI;for(var r=0;r<2;r++)for(var i=0;i<CR.length;i++){var c=CR[i];if(c.r!==r)continue;var u=h*.062*c.s*(r?1.25:1),j=Math.abs(Math.sin(bf+c.o*.9))*u*(.25+.75*e)*(cd?.35:1),x=c.x*w,y=h-u*(r?.45:1.35)-j;g.fillStyle=r?col:css(C[0].map(function(z){return z*.10;}));
    g.beginPath();g.arc(x,y,u*.42,0,6.3);g.fill();g.beginPath();g.moveTo(x-u*.95,h);g.quadraticCurveTo(x-u*.9,y+u*.6,x,y+u*.38);g.quadraticCurveTo(x+u*.9,y+u*.6,x+u*.95,h);g.fill();
    if(c.a>.34||cd){g.strokeStyle=g.fillStyle;g.lineWidth=u*.24;g.lineCap='round';var sw=cd?Math.sin(ph*Math.PI/2+c.x*3)*u*.35:Math.sin(bf+c.o*6)*u*.2;for(var k=-1;k<2;k+=2){if(k<0&&c.h>.6)continue;var ax=x+k*u*.7,hx=ax+k*u*.12+sw,hy=y-u*(.7+.7*c.h);g.beginPath();g.moveTo(ax,y+u*.8);g.lineTo(ax+k*u*.18,y+u*.1);g.lineTo(hx,hy);g.stroke();
      if(cd&&k>0&&c.h<.75){g.save();g.globalCompositeOperation='lighter';var q=g.createRadialGradient(hx,hy-u*.2,0,hx,hy-u*.2,u*.55);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.2,'rgba(220,235,255,.38)');q.addColorStop(1,'rgba(180,210,255,0)');g.fillStyle=q;g.fillRect(hx-u*1.2,hy-u*1.4,u*2.4,u*2.4);g.restore();g.fillStyle=g.strokeStyle;}}}
  }
}
function overlay(dt,ph,pulse,e,mode,build){
  g.clearRect(0,0,w,h);var i,L=LAY[lay],mn=Math.min(w,h),side=B.classList.contains('l-side'),mid=!side&&!B.classList.contains('l-word')&&!B.classList.contains('l-wall');
  if(!gl||!progs.length){var bg=g.createRadialGradient(w/2,h*.45,0,w/2,h*.45,w*.7);bg.addColorStop(0,css(C[0].map(function(x){return x*(.45+.5*pulse)*(1-dark);})));bg.addColorStop(.6,css(C[1].map(function(x){return x*.25*(1-dark);})));bg.addColorStop(1,'#000');g.fillStyle=bg;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h*.45);g.rotate(st*.15);g.fillStyle=css(C[2],.10+.14*pulse);for(i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(w,-w*.12);g.lineTo(w,w*.12);g.fill();}g.restore();}
  if((mid||side)&&mode!=='cut'&&!kar){                               // ring of bars around the cover
    var land=w>=h,cx=land?(side?.25:.5)*w:w/2,cy=(land?(side?.46:.40):(side?.34:.36))*h,R=(land?h*.21:w*.35)*(side?1.06:1.46),n=64;g.save();g.translate(cx,cy);g.rotate(rot*.4);g.lineCap='butt';g.lineWidth=R*.055;
    for(i=0;i<n;i++){var b=i<n/2?i:n-1-i,z=b/(n/2)*15,v=mix(spec[z|0],spec[Math.min(15,(z|0)+1)],z%1),l=R*(.03+.42*v*v*(.8+.5*pulse)),a=i/n*6.2832+1.57;g.strokeStyle=css(i%8<4?C[1]:C[2],.92);g.beginPath();g.moveTo(Math.cos(a)*R,Math.sin(a)*R);g.lineTo(Math.cos(a)*(R+l),Math.sin(a)*(R+l));g.stroke();}g.restore();
  }
  for(i=rings.length-1;i>=0;i--){var r=rings[i];r.t+=dt*1.5;if(r.t>1){rings.splice(i,1);continue;}g.strokeStyle=css(C[2],(1-r.t)*.9);g.lineWidth=mn*.05*(1-r.t)*r.s;g.beginPath();g.arc(w/2,h*.42,mn*.15+r.t*w*.6,0,6.3);g.stroke();}
  if(mode==='lp'){g.fillStyle='rgba(190,235,255,.3)';for(i=0;i<38;i++){var by=1-((st*.13*(1+i%4*.3)+i*.137)%1);g.beginPath();g.arc((((i*.618)%1)+Math.sin(st*1.5+i)*.012)*w,by*h,mn*(.004+.012*((i*.37)%1)),0,6.3);g.fill();}}
  for(i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<0||p.y>1.05){parts.splice(i,1);continue;}p.vy+=1.05*dt;p.vx*=1-.8*dt;p.vy*=1-.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;var s=p.s*mn;g.save();g.translate(p.x*w,p.y*h);g.rotate(p.r);g.fillStyle=p.c>2?'#fff':css(C[p.c]);g.globalAlpha=Math.min(1,p.l*2);g.fillRect(-s,-s*.5*Math.abs(Math.cos(p.r*1.7)),s*2,s*Math.abs(Math.cos(p.r*1.7))+1);g.restore();}
  crowd(ph,e,mode==='cut');
}

/* ---------- main loop ---------- */
var last=0,slow=0,fast=0,uiT=0;
function frame(now){
  requestAnimationFrame(frame);var dt=Math.min(.1,(now-last)/1000||.016),real=(now-last);last=now;
  var a=A[cur],running=want&&!a.paused&&!a.seeking&&a.readyState>2&&!busy;
  if(!busy&&started){var r=raw();if(running){T+=dt;if(Math.abs(T-r)>.18)T=r;else T+=(r-T)*.06;}else if(!a.seeking&&a.readyState>0&&(want||a.currentTime>0))T=r;}
  var t=clamp(T,0,DUR),i=songAt(t);if(!started)return;if(i!==curSong)setSong(i);var s=S[i],ph=(t-s.t)*s.bpm/60+s.b,bf=ph-Math.floor(ph),left=(s.e-t)*s.bpm/60,nx=S[i+1];phrase(ph);
  // moves inside songs
  var fi=-1,mode='',k;for(k=0;k<FX.length;k++)if(t>=FX[k][0]&&t<FX[k][1]){fi=k;mode=FX[k][2];}
  if(fi!==fxOn){if(fxOn>=0&&fi<0&&Math.abs(t-FX[fxOn][1])<.4)hit(FX[fxOn][2]==='cut'?1:.8);fxOn=fi;}
  var cd=mode==='cut';if(!!W._crowd!==cd){W._crowd=cd;layout();}
  var tr=nx&&left<8?nx.x:'',build=tr?Math.pow(1-left/8,2):0,end=nx&&left<1.6;
  kick=running?Math.max(kick*Math.pow(.004,dt),env(t,16)):kick*.94;var pulse=running?Math.exp(-bf*4.2)*.75+kick*.35:.05,e=running?env(t,17):.1;
  for(k=0;k<16;k++)spec[k]+=((running?env(t,k):0)-spec[k])*Math.min(1,dt*22);
  for(k=0;k<3;k++)C=C.map(function(c,x){return c.map(function(z,y){return z+(TC[x][y]-z)*Math.min(1,dt*3);});});
  dark+=((mode==='cut'?.9:kar?.42:0)-dark)*Math.min(1,dt*(mode==='cut'?12:30));
  // how time itself moves: brake slows, spinback reverses, scratch jitters
  var v=running?.55+.9*e:.12,shx=0,sr=0,sz=1;
  if(tr==='K'&&left<2){v*=Math.max(.02,left/2);sz=1+.12*(1-left/2);}
  if(tr==='S'&&left<1.5){v=-7;sr=-(1.5-left)*46;var ra=Math.abs(sr)*Math.PI/180;sz=Math.max(Math.cos(ra)+Math.sin(ra)*vw/vh,Math.cos(ra)+Math.sin(ra)*vh/vw)+.03;}
  if(mode==='scr'){shx=Math.sin(ph*Math.PI*8)*.028;v=Math.sin(ph*Math.PI*8)*5;}
  if(mode==='rep'||tr==='R'&&left<8){var q=left<2||mode==='rep'?4:2,z2=(ph*q)%1;sz=1+.09*(1-z2);if(tr==='R')sz+=build*.12;}
  if(mode==='gate'){pulse=(ph*2)%1<.54?1:0;}
  st+=dt*v;rot+=dt*(.15+.5*e)*(v<0?-6:1);shake*=Math.pow(.02,dt);
  var j=shake*.012;W.style.transform='translate3d('+((rnd()-.5)*j+shx)*vw+'px,'+(rnd()-.5)*j*vh+'px,0) rotate('+sr.toFixed(2)+'deg) scale('+(sz+shake*.05+.012*pulse).toFixed(4)+')';
  // background
  if(frame.rs){frame.rs=0;glSize();}
  if(gl&&progs.length&&!gl.isContextLost()){var P=null;for(k=0;k<progs.length;k++)if(progs[k].id===sc)P=progs[k];P=P||progs[sc%progs.length];var u=P.u;gl.viewport(0,0,cv.width,cv.height);gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.t,st+seed*5);gl.uniform1f(u.b,(spec[0]+spec[1]+spec[2])/3);gl.uniform1f(u.m,(spec[6]+spec[7]+spec[8])/3);gl.uniform1f(u.h,(spec[12]+spec[13]+spec[14])/3);gl.uniform1f(u.p,pulse);gl.uniform1f(u.k,kick);gl.uniform1f(u.bd,build);gl.uniform1f(u.dk,dark);gl.uniform1f(u.wa,mode==='lp'?1:0);gl.uniform1f(u.ph,ph);gl.uniform1f(u.sd,seed);gl.uniform3fv(u.c1,C[0]);gl.uniform3fv(u.c2,C[1]);gl.uniform3fv(u.c3,C[2]);gl.uniform1fv(u.S,spec);gl.drawArrays(gl.TRIANGLES,0,3);}
  overlay(dt,ph,pulse,e,mode,build);
  // cover
  var side=B.classList.contains('l-side'),bt=Math.floor(ph),sw=Math.sin(ph*Math.PI/2),cs='perspective(900px) rotateY('+(sw*(14+10*e)).toFixed(2)+'deg) rotateX('+(Math.cos(ph*Math.PI/4)*7).toFixed(2)+'deg) rotate('+((bt%2?1:-1)*2.2*Math.exp(-bf*5)).toFixed(2)+'deg) scale('+(1+.10*pulse+build*.12).toFixed(3)+')';
  $('cover').style.transform=side?cs+' scale(.72)':cs;$('vinyl').style.transform='scale(1.42) rotate('+(rot*160%360).toFixed(1)+'deg)';
  var gh=Math.max(kick>.7?(kick-.7)*1.6:0,(tr==='E'&&left<2)?.75:0,mode==='rep'?.5:0,shake*.8);
  $('e1').style.opacity=$('e2').style.opacity=gh.toFixed(2);if(gh>.01){var gx=(tr==='E'?(2-left)*30:6+10*gh);$('e1').style.transform=cs+(side?' scale(.72)':'')+' translate('+gx+'%,'+(-gx*.3)+'%)';$('e2').style.transform=cs+(side?' scale(.72)':'')+' translate('+(-gx)+'%,'+gx*.3+'%)';}
  if(B.classList.contains('l-wall')&&$('wall')._b!==bt){$('wall')._b=bt;var x=$('wall').children;for(k=0;k<x.length;k++)x[k].className=((k*7+bt*3)%5===0?'d':(k+bt)%2?'b':'');}
  lyrics(t);var ly=$('lyric'),cen=B.classList.contains('l-word')||B.classList.contains('l-wall')||mode==='cut'||side;ly.style.transform='translateY('+(cen?'-50%':'0')+') scale('+(1+.035*pulse+build*.05).toFixed(3)+') rotate('+(mode==='lp'?Math.sin(st*3)*2:0).toFixed(2)+'deg)';
  if(mode==='cut')$('sing').style.transform='scale('+(1+.10*Math.exp(-bf*4)).toFixed(3)+')';
  fl*=Math.pow(.0012,dt);if(fl<.004)fl=0;$('flash').style.opacity=fl.toFixed(3);
  // keep it smooth on any machine
  if(running&&document.visibilityState==='visible'&&real<400){if(real>24)slow++;else if(real<18.5)fast++;if(slow+fast>=90){if(slow>40&&scale>.28){scale*=.8;frame.rs=1;}else if(slow<3&&scale<1&&!frame.max){scale=Math.min(1,scale*1.12);frame.rs=1;frame.up=now;}if(slow>40&&frame.up&&now-frame.up<9000)frame.max=true;slow=fast=0;}}
  if(now-uiT>200){uiT=now;$('fill').style.width=100*t/DUR+'%';$('time').textContent=mmss(t)+' / '+mmss(DUR);$('bar').setAttribute('aria-valuenow',Math.round(t));$('bar').setAttribute('aria-valuetext',s.n+', '+mmss(t));if(want&&Math.floor(now/3000)!==frame.sv){frame.sv=Math.floor(now/3000);store.set(mi?'pos2':'pos',t.toFixed(1));}}
}

/* ---------- controls ---------- */
var started=false,hideT;
function show(){B.classList.remove('quiet');clearTimeout(hideT);}
function poke(){if(!started)return;show();hideT=setTimeout(function(){if(want&&$('list').hidden){if($('ui').contains(D.activeElement))D.activeElement.blur();B.classList.add('quiet');}},2800);}
['mousemove','mousedown','touchstart'].forEach(function(e){window.addEventListener(e,poke,{passive:true});});
var D=document,E=D.documentElement;
function isFull(){return D.fullscreenElement||D.webkitFullscreenElement||D.msFullscreenElement;}
function goFull(){var f=E.requestFullscreen||E.webkitRequestFullscreen||E.msRequestFullscreen;if(!f)return;try{var p=f.call(E,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(e){window.PARTY.fs=String(e);});}catch(e){window.PARTY.fs=String(e);}}
function full(){if(isFull()){(D.exitFullscreen||D.webkitExitFullscreen||D.msExitFullscreen).call(D);}else goFull();}
if(!(E.requestFullscreen||E.webkitRequestFullscreen||E.msRequestFullscreen))$('full').hidden=true;
['fullscreenchange','webkitfullscreenchange'].forEach(function(e){D.addEventListener(e,function(){$('full').textContent=isFull()?'Exit full screen':'Full screen';setTimeout(size,60);});});
var lock;function awake(){if(navigator.wakeLock&&want)navigator.wakeLock.request('screen').then(function(l){lock=l;}).catch(function(){});}
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='visible')awake();});
function flashes(on){flashOK=on;$('fls').textContent=on?'Flashes on':'Flashes off';$('fls').setAttribute('aria-pressed',on);$('fl0').checked=on;store.set('fl',on?1:0);}
function newLook(){look++;var s=seg;seg=-1;phrase(s*32+.5);seg=s;flash(.4);}
var SIL='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
function unlock(a){if(a._on)return;a.muted=true;a.src=SIL;var p=a.play();if(p&&p.catch)p.catch(function(){});}       // phones only allow sound that a tap started, so tap them all now
/* two mixes share one player */
function clear(){                                             // let go of the sound files of the mix we are leaving
  if(sw){clearInterval(sw.i);sw.n.playbackRate=1;sw=null;}hush();
  AA.forEach(function(q){q.forEach(function(a){if(!a._on)return;a._on=0;a._to=null;a._cue=0;a.pause();a.removeAttribute('src');a.load();a.playbackRate=1;});});
}
function use(i){
  clear();if(kar)karOn(false,true);mi=i;M=MIXES[i];S=M.songs;FX=M.fx;DUR=M.dur;N=S.length;bin=atob(M.env);EN=bin.length/M.ch|0;CUT=M.cut||1e9;OFF=[0,CUT-4];FILES=SETS[i];
  A=AA[0];mode0=0;T=saved(i);cur=T<CUT?0:1;primed=false;busy=0;duck=1;stall=0;lastRaw=-1;curSong=-1;fxOn=-1;kSong=-1;li=-1;hitQ=0;kReset=true;store.set('mix',i);setVol();dress();
}
function dress(){                                             // everything on the page that depends on the mix
  $('kar').hidden=$('vox').hidden=!M.kar;voxUI(true);$('ticks').textContent='';S.forEach(function(s){var x=D.createElement('i');x.style.left=100*s.t/DUR+'%';$('ticks').appendChild(x);});
  $('bar').setAttribute('aria-valuemin',0);$('bar').setAttribute('aria-valuemax',Math.round(DUR));$('songs').textContent='';
  for(var i=0;i<2;i++)$('m'+i).setAttribute('aria-pressed',i===mi);
}
function load(){if(!$('go2'))return;if(MIXES[1]||load.on)return;load.on=1;var s=D.createElement('script');s.src='desi/data.js';s.onload=function(){load.on=0;MIXES[1]=window.MIX2;ready();};s.onerror=function(){load.on=0;s.remove();if(waitFor){load.n=(load.n||0)+1;if(load.n<8)setTimeout(load,1500);else say('Cannot load this mix. Check the internet and reload the page.');}};D.body.appendChild(s);}
var waitFor=false;
function ready(){info(1);if(waitFor){waitFor=false;if(started)change(1);else start(1);return;}if(!started&&store.get('mix')==='1'){use(1);first();}}
function info(i){var m=MIXES[i],x=saved(i);$(i?'go2':'go').children[1].textContent=m.songs.length+' songs, '+Math.round(m.dur/60)+' minutes';}
function first(){var k=T<CUT?0:1;need(0,k);if(T>1)setAt(A[k],T-OFF[k]);}
function change(i){                                           // other mix, from the song list
  if(i===mi)return;if(!MIXES[i]){waitFor=true;say('Loading the music');load();return;}
  use(i);var a=need(0,cur);a.muted=false;if(T>1)setAt(a,T-OFF[cur]);if(want){play(a);say('Loading the music');}$('list').hidden=true;poke();
}
function begin(i){
  if(started||waitFor)return;if(i!==0&&i!==1)i=mi;goFull();if(i!==mi)clear();
  for(var m=0;m<3;m++)for(var k=0;k<2;k++)unlock(AA[m][k]);
  if(!MIXES[i]){waitFor=true;say('Loading the music');load();return;}start(i);
}
function start(i){
  if(i!==mi)use(i);started=true;store.set('mix',i);B.classList.remove('idle');$('start').className='off';setTimeout(function(){$('start').hidden=true;$('start').style.display='none';},600);
  cur=T<CUT?0:1;  want=true;var a=need(0,cur);a.muted=false;setVol();if(T>1)setAt(a,T-OFF[cur]);play(a);if(a.readyState<3)say('Loading the music');
  icon();awake();poke();size();
}
$('go').onclick=function(){begin(0);};$('go2').onclick=function(){begin(1);};$('m0').onclick=function(){change(0);};$('m1').onclick=function(){change(1);};$('play').onclick=toggle;$('next').onclick=function(){skip(1);};$('prev').onclick=function(){skip(-1);};$('full').onclick=full;$('look').onclick=newLook;$('fls').onclick=function(){flashes(!flashOK);};$('fl0').onchange=function(){flashes(this.checked);};
guideUI();$('guide').oninput=function(){setGuide(+this.value);};
$('vol').value=vol;$('vol').oninput=function(){vol=+this.value;store.set('vol',vol);setVol();};
function list(){var p=$('list'),l=$('songs');p.hidden=!p.hidden;if(!p.hidden){if(!l.firstChild)S.forEach(function(s,i){var b=D.createElement('button'),m=D.createElement('img'),x=D.createElement('div'),y=D.createElement('small');m.loading='lazy';m.alt='';m.src=small(i);x.textContent=s.n;y.textContent=s.a+'  '+mmss(s.t);x.appendChild(y);b.appendChild(m);b.appendChild(x);b.onclick=function(){seek(s.t+.001);p.hidden=true;poke();};l.appendChild(b);});for(var k=0;k<N;k++)l.children[k].className=k===curSong?'on':'';if(l.children[curSong])l.children[curSong].scrollIntoView({block:'center'});show();}else poke();}
$('kar').onclick=function(){karOn(!kar);};$('vox').onclick=function(){vocals($('vox').getAttribute('aria-pressed')!=='true');poke();};
$('lst').onclick=function(e){e.stopPropagation();list();};
W.addEventListener('click',function(){if(!$('list').hidden)list();});W.addEventListener('dblclick',full);
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&e.detail>0)b.blur();});
function at(e){var r=$('bar').getBoundingClientRect(),x=(e.touches?e.touches[0]:e).clientX;return DUR*clamp((x-r.left)/r.width,0,1);}
$('bar').addEventListener('click',function(e){seek(at(e));});
D.addEventListener('keydown',function(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return;var k=e.key,on=e.target&&e.target.tagName;if(!started){if((k==='Enter'||k===' ')&&on!=='INPUT'&&on!=='BUTTON'){e.preventDefault();begin();}return;}
  if((e.target===$('vol')||e.target===$('guide'))&&/^Arrow/.test(k))return;
  if(k===' '&&on==='BUTTON')return;
  var f={' ':toggle,'k':function(){karOn(!kar);},'m':function(){vocals($('vox').getAttribute('aria-pressed')!=='true');poke();},'MediaPlayPause':toggle,'ArrowRight':function(){skip(1);},'n':function(){skip(1);},'MediaTrackNext':function(){skip(1);},'ArrowLeft':function(){skip(-1);},'p':function(){skip(-1);},'MediaTrackPrevious':function(){skip(-1);},'f':full,'l':list,'v':newLook,'b':function(){flashes(!flashOK);},
    '[':function(){setGuide(guide-.05);},']':function(){setGuide(guide+.05);},
    'ArrowUp':function(){vol=clamp(vol+.05,0,1);$('vol').value=vol;setVol();poke();},'ArrowDown':function(){vol=clamp(vol-.05,0,1);$('vol').value=vol;setVol();poke();},'Escape':function(){if(!$('list').hidden)list();}}[k.length===1?k.toLowerCase():k];
  if(f){e.preventDefault();f();}
});
if(navigator.mediaSession)[['play',function(){if(!want)toggle();}],['pause',function(){if(want)toggle();}],['nexttrack',function(){skip(1);}],['previoustrack',function(){skip(-1);}]].forEach(function(x){try{navigator.mediaSession.setActionHandler(x[0],x[1]);}catch(e){}});

/* ---------- set the page up ---------- */
(function(){var i,d;if(store.get('mix')!=='1')first();for(i=0;i<15;i++)$('wall').appendChild(D.createElement('div'));for(i=0;i<80;i++){d=D.createElement('div');d.style.backgroundImage='url("'+(i%2?small(i*17%37,1):small(i*17%N,0))+'")';$('reel').appendChild(d);}
  dress();info(0);load();
  var f=store.get('fl');flashes(f===null?!reduced():f==='1');
  var l=D.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Anton&display=swap';l.onload=function(){setTimeout(fit,300);};D.head.appendChild(l);})();
window.PARTY={change:change,vocals:vocals,karaoke:karOn,sharp:function(x){scale=x;frame.rs=1;},seek:seek,skip:skip,begin:begin,look:function(a,b){sc=a;if(b!=null){lay=b;layout();}},state:function(){return{mix:mi,cut:CUT,T:T,raw:raw(),part:cur+1,song:S[curSong]&&S[curSong].n,want:want,paused:A[cur].paused,scale:scale,progs:progs.length,errors:window.PARTY.errors||[],drift:A[1].currentTime+OFF[1]-A[0].currentTime,lay:B.className,sc:sc,vol:[A[0].volume,A[1].volume],muted:[A[0].muted,A[1].muted],line:$('lyric').textContent,vocals:mode0===0,switching:!!sw,voice:{lv:lv,vol:AA[2][cur].volume,paused:AA[2][cur].paused,other:AA[2][1-cur].paused,off:AA[2][cur].currentTime-A[cur].currentTime},off:AA[1-mode0][cur].currentTime-A[cur].currentTime,kar:kar,lit:function(){var r=[];kl.forEach(function(o,i){o.w.forEach(function(w){r.push([i,w.i.textContent,w.s,w.p]);});});return r;},dots:$('dots').textContent};}};
initGL();size();icon();requestAnimationFrame(frame);
})();

// 360° tour of one office: a light viewer that loads only the three.js core and one room picture at a time
import * as THREE from 'three';
const TOURS={a:{p:'',S:[
 {k:'hol',n:'Kat holü',yaw:58,l:[['kabin',79,-5],['giris',162,-6]]},
 {k:'kabin',n:'Asansör',yaw:232,l:[['hol',270,-4]]},
 {k:'giris',n:'Giriş',yaw:188,l:[['hol',18,-6],['wc',94,-8],['mutfak',140,-6],['acik',205,-10]]},
 {k:'acik',n:'Açık ofis',yaw:246,l:[['yonetici',269,-7],['balkon',172,-8],['mutfak',68,-8],['wc',45,-7],['giris',26,-9]]},
 {k:'yonetici',n:'Yönetici odası',yaw:212,l:[['acik',112,-8]]},
 {k:'mutfak',n:'Mutfak',yaw:80,l:[['giris',320,-8]]},
 {k:'wc',n:'WC',yaw:48,l:[['giris',272,-8]]},
 {k:'balkon',n:'Balkon',yaw:180,l:[['acik',342,-8]]}]},
 b:{p:'b_',S:[
 {k:'giris',n:'Giriş',yaw:300,l:[['hol',342,-6]]},
 {k:'hol',n:'Hol',yaw:75,l:[['giris',104,-6],['acik',74,-6],['calisma',60,-6],['yonetici',272,-6],['mutfak',236,-9],['wc',232,3]]},
 {k:'acik',n:'Açık ofis',yaw:320,l:[['hol',251,-6],['balkon',341,-8]]},
 {k:'calisma',n:'Çalışma odası',yaw:300,l:[['hol',168,-6],['balkon',0,-10]]},
 {k:'yonetici',n:'Yönetici odası',yaw:312,l:[['hol',162,-6]]},
 {k:'mutfak',n:'Mutfak',yaw:180,l:[['hol',89,-6]]},
 {k:'wc',n:'WC',yaw:160,l:[['hol',270,-6]]},
 {k:'balkon',n:'Balkon',yaw:0,l:[['calisma',262,-8],['acik',164,-8]]}]},
 c:{p:'c_',S:[
 {k:'giris',n:'Giriş',yaw:281,l:[['hol',282,-6],['yonetici',322,-8]]},
 {k:'hol',n:'Hol',yaw:270,l:[['giris',100,-8],['mutfak',271,-7],['wc',241,-8],['calisma',283,-8],['calisma2',303,-8]]},
 {k:'mutfak',n:'Mutfak',yaw:180,l:[['hol',74,-8]]},
 {k:'wc',n:'WC',yaw:90,l:[['hol',4,-8]]},
 {k:'calisma',n:'Çalışma odası 1',yaw:0,l:[['hol',118,-8]]},
 {k:'calisma2',n:'Çalışma odası 2',yaw:0,l:[['hol',239,-10]]},
 {k:'yonetici',n:'Yönetici odası',yaw:30,l:[['giris',147,-8],['balkon',8,-10]]},
 {k:'balkon',n:'Balkon',yaw:0,l:[['yonetici',196,-10]]}]}};
const XY={a:{hol:[19.95,10.1],kabin:[22.25,10.35],giris:[20.8,5.5],acik:[19.7,3.15],yonetici:[15.2,3.55],mutfak:[22.75,2.9],wc:[22.6,5.3],balkon:[19.75,.5]},
 b:{giris:[9.65,8.15],hol:[6.3,9.8],acik:[11.25,11.3],calisma:[7.45,12],yonetici:[3.35,11.5],mutfak:[2.9,8.5],wc:[6.3,8.55],balkon:[10,15.05]},
 c:{giris:[10.4,9.7],hol:[5.6,10.6],mutfak:[1.9,10.4],wc:[4.4,9.45],calisma:[2,11.9],calisma2:[5.9,12.4],yonetici:[8.9,12],balkon:[9.6,15.15]}};
let S=TOURS.a.S,PRE='',TK='',MAP=null;
const ATL=1333,PIN=1280,D=Math.PI/180,small=matchMedia('(pointer:coarse)').matches||innerWidth<760,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let R,scene,cam,mat,box,done,cur=-1,yaw=0,pitch=0,fov=68,vy=0,vp=0,raf=0,open_=false,busy=false,yaw0=null;const tex=new Map(),pts=new Map();
function load(k){k=PRE+k;if(tex.has(k))return tex.get(k);const p=(async()=>{const im=new Image();im.src=`img/tur_${k}${small?'_m':''}.jpg?v=20261218d`;await im.decode();const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();tex.set(k,p);p.catch(()=>tex.delete(k));return p}
const want=()=>{if(!raf&&open_)raf=requestAnimationFrame(frame)};
function frame(){raf=0;if(!open_)return;if(!pts.size){yaw+=vy;pitch+=vp;vy*=.9;vp*=.9}pitch=clamp(pitch,-82,82);const y=yaw*D,p=pitch*D;cam.aspect=innerWidth/innerHeight;cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));cam.updateMatrixWorld();R.render(scene,cam);
 const v=new THREE.Vector3();box.querySelectorAll('.hp').forEach(b=>{const a=b.dataset.y*D,q=b.dataset.p*D;v.set(Math.sin(a)*Math.cos(q),Math.sin(q),-Math.cos(a)*Math.cos(q)).project(cam);const ok=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;b.style.visibility=ok?'':'hidden';if(ok)b.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-27px)`});
 const cn=box.querySelector('.mm .cn');if(cn&&cn.dataset.t)cn.setAttribute('transform',cn.dataset.t+` rotate(${yaw})`);
 if(!pts.size&&Math.abs(vy)+Math.abs(vp)>.01)want()}
async function go(i){if(busy||i===cur)return;busy=true;const ld=box.querySelector('.ld');ld.classList.add('on');
 try{const [t]=await Promise.all([load(S[i].k),new Promise(r=>setTimeout(r,cur<0?0:250))]);const s=S[i];cur=i;mat.map=t;mat.needsUpdate=true;yaw=yaw0==='in'?(s.l[0]?s.l[0][1]:s.yaw):yaw0??s.yaw;yaw0=null;pitch=-3;vy=vp=0;fov=innerWidth<innerHeight?84:68;
  box.querySelector('.ft b').textContent=s.n;mm(i);box.querySelectorAll('.ch button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);if(j===i)b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.offsetLeft-(b.parentNode.clientWidth-b.offsetWidth)/2,behavior:'smooth'})});
  box.querySelectorAll('.hp').forEach(b=>b.remove());for(const [k,y,p] of s.l){const j=S.findIndex(x=>x.k===k),b=document.createElement('button');b.className='hp';b.dataset.y=y;b.dataset.p=p;b.innerHTML='<i></i><span></span>';b.querySelector('span').textContent=S[j].n;b.setAttribute('aria-label',S[j].n+' noktasına geç');b.onclick=()=>go(j);box.insertBefore(b,ld)}
  want();ld.classList.remove('on');if(!small)for(const [k] of s.l.slice(0,2))load(k).catch(()=>{});
  const keep=new Set([s.k,...s.l.map(x=>x[0])].map(x=>PRE+x));for(const [k,p] of tex)if(!keep.has(k)){tex.delete(k);p.then(t=>t.dispose())}
 }catch(e){ld.textContent='Görüntü yüklenemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin.'}busy=false}
function mm(i){const m=box.querySelector('.mm');if(!m)return;const xy=XY[TK]&&XY[TK][S[i].k];m.querySelectorAll('.st').forEach(g=>g.classList.toggle('on',+g.dataset.i===i));
 const cn=m.querySelector('.cn');if(xy){cn.dataset.t=`translate(${xy[0]} ${(MAP.H-xy[1]).toFixed(2)})`;cn.style.display=''}else cn.style.display='none';
 const r=MAP.rm.find(r=>xy&&r[2][0]<=xy[0]&&xy[0]<=r[2][2]&&r[2][1]<=xy[1]&&xy[1]<=r[2][3]);m.querySelector('.rm').textContent=r?`${r[0]} · ≈ ${r[1].toLocaleString('tr-TR',{maximumFractionDigits:1})} m²`:S[i].n;
 m.querySelectorAll('.rr').forEach(e=>e.classList.toggle('on',!!r&&e.dataset.n===r[0]))}
function mkmap(el){const old=el.querySelector('.mm');if(old)old.remove();if(!MAP||!XY[TK])return;const H=MAP.H,P=XY[TK],R=[...MAP.rects,...MAP.balc];
 let x0=Math.min(...R.map(r=>r[0])),x1=Math.max(...R.map(r=>r[2])),y0=Math.min(...R.map(r=>r[1])),y1=Math.max(...R.map(r=>r[3]));for(const k in P){x0=Math.min(x0,P[k][0]-.6);x1=Math.max(x1,P[k][0]+.6);y0=Math.min(y0,P[k][1]-.6);y1=Math.max(y1,P[k][1]+.6)}x0-=.3;x1+=.3;y0-=.3;y1+=.3;
 const rc=(r,c,n)=>`<rect class="${c}"${n?` data-n="${n}"`:''} x="${r[0]}" y="${(H-r[3]).toFixed(2)}" width="${(r[2]-r[0]).toFixed(2)}" height="${(r[3]-r[1]).toFixed(2)}"/>`;
 const d=document.createElement('div');d.className='mm';d.innerHTML=`<p><b>${MAP.tip}</b><span>≈ ${MAP.br} m² brüt</span></p><svg viewBox="${x0} ${(H-y1).toFixed(2)} ${(x1-x0).toFixed(2)} ${(y1-y0).toFixed(2)}" aria-hidden="true">${MAP.hall.map(r=>rc(r,'co')).join('')}${MAP.balc.map(r=>rc(r,'bc')).join('')}${MAP.rects.map(r=>rc(r,'fl')).join('')}${MAP.rm.filter(r=>r[0]!=='Balkon').map(r=>rc(r[2],'rr',r[0])).join('')}<path class="wl" d="${MAP.walls}"/>
  <g class="cn"><path d="M0 0L${(-Math.tan(.55)*3).toFixed(2)} -3A3 3 0 0 1 ${(Math.tan(.55)*3).toFixed(2)} -3Z"/></g>${S.map((s,j)=>P[s.k]?`<g class="st" data-i="${j}"><circle cx="${P[s.k][0]}" cy="${(H-P[s.k][1]).toFixed(2)}" r=".42"/><circle class="h" cx="${P[s.k][0]}" cy="${(H-P[s.k][1]).toFixed(2)}" r="1"/></g>`:'').join('')}</svg><p class="rm"></p>`;
 d.querySelector('svg').onclick=e=>{const g=e.target.closest('.st');if(g)go(+g.dataset.i)};el.appendChild(d)}
function close(){open_=false;box.classList.remove('on');cancelAnimationFrame(raf);raf=0;done&&done()}
function size(){if(!open_)return;R.setSize(innerWidth,innerHeight,false);want()}
// start: room key, label: which office the visitor is looking at, tour: 'a' Kuzey Blok Ofis 17 or 'b' Guney Blok
export function open(el,onClose,start='hol',label='',tour='a',map=null,y0=null){done=onClose;yaw0=y0;open_=true;el.classList.add('on');const T=TOURS[tour]||TOURS.a;
 if(!box){box=el;el.innerHTML=`<canvas tabindex="0" aria-label="360° görüntü, ok tuşlarıyla çevirin"></canvas><div class="ld on">Yükleniyor</div><div class="ft"><b></b><p></p><div class="ch"></div></div><button class="cl">Kapat</button>`;
  const c=el.querySelector('canvas');R=new THREE.WebGLRenderer({canvas:c,antialias:false,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(70,1,.05,10);mat=new THREE.MeshBasicMaterial({toneMapped:false});
  const m=(1-PIN/ATL)/2;[[0,0,-1,0,1,0],[1,0,0,0,1,0],[0,0,1,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1]].forEach((f,j)=>{const d=new THREE.Vector3(f[0],f[1],f[2]),up=new THREE.Vector3(f[3],f[4],f[5]),z=d.clone().negate(),x=new THREE.Vector3().crossVectors(up,z),g=new THREE.PlaneGeometry(2,2),uv=g.attributes.uv,cx=j%3,cy=1-(j/3|0);
   for(let q=0;q<uv.count;q++)uv.setXY(q,(cx+m+uv.getX(q)*(1-2*m))/3,(cy+m+uv.getY(q)*(1-2*m))/2);g.applyMatrix4(new THREE.Matrix4().makeBasis(x,up,z).setPosition(d));scene.add(new THREE.Mesh(g,mat))});
  const gap=()=>{const [a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);vy=vp=0};
  c.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;if(pts.size>1){const g0=gap();pts.set(e.pointerId,[e.clientX,e.clientY]);fov=clamp(fov*g0/Math.max(20,gap()),36,92);return want()}const q=fov/innerHeight*1.1;vy=-(e.clientX-o[0])*q;vp=(e.clientY-o[1])*q;yaw+=vy;pitch+=vp;pts.set(e.pointerId,[e.clientX,e.clientY]);want()};
  c.onpointerup=c.onpointercancel=e=>{pts.delete(e.pointerId);want()};
  c.addEventListener('wheel',e=>{e.preventDefault();fov=clamp(fov+e.deltaY*.03,36,92);want()},{passive:false});
  el.querySelector('.ch').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};el.querySelector('.cl').onclick=close;addEventListener('resize',size);
  addEventListener('keydown',e=>{if(!open_)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')vy=-2.4;if(e.key==='ArrowRight')vy=2.4;want()})}
 if(TK!==tour){TK=tour;S=T.S;PRE=T.p;cur=-1;for(const [,q] of tex)q.then(t=>t.dispose(),()=>{});tex.clear();el.querySelector('.ch').innerHTML=S.map((s,i)=>`<button data-i="${i}">${s.n}</button>`).join('');MAP=map;mkmap(el)}
 el.querySelector('.ft p').textContent=label;size();go(Math.max(0,S.findIndex(s=>s.k===start)));el.querySelector('.cl').focus()}

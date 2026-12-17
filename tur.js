// 360° tour of one office: a light viewer that loads only the three.js core and one room picture at a time
import * as THREE from 'three';
const S=[
 {k:'hol',n:'Kat holü',yaw:58,l:[['kabin',79,-12],['giris',161,-9]]},
 {k:'kabin',n:'Asansör',yaw:232,l:[['hol',270,-12]]},
 {k:'giris',n:'Giriş',yaw:188,l:[['hol',23,-12],['wc',100,-14],['mutfak',141,-14],['acik',205,-14]]},
 {k:'acik',n:'Açık ofis',yaw:246,l:[['yonetici',268,-10],['balkon',172,-12],['mutfak',66,-9],['wc',45,-9],['giris',26,-9]]},
 {k:'yonetici',n:'Yönetici odası',yaw:212,l:[['acik',118,-12]]},
 {k:'mutfak',n:'Mutfak',yaw:80,l:[['giris',319,-14]]},
 {k:'wc',n:'WC',yaw:48,l:[['giris',272,-14]]},
 {k:'balkon',n:'Balkon',yaw:180,l:[['acik',342,-14]]}];
const ATL=1333,PIN=1280,D=Math.PI/180,small=matchMedia('(pointer:coarse)').matches||innerWidth<760,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let R,scene,cam,mat,box,done,cur=-1,yaw=0,pitch=0,fov=68,vy=0,vp=0,raf=0,open_=false,busy=false;const tex=new Map(),pts=new Map();
function load(k){if(tex.has(k))return tex.get(k);const p=(async()=>{const im=new Image();im.src=`img/tur_${k}${small?'_m':''}.jpg`;await im.decode();const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();tex.set(k,p);p.catch(()=>tex.delete(k));return p}
const want=()=>{if(!raf&&open_)raf=requestAnimationFrame(frame)};
function frame(){raf=0;if(!open_)return;if(!pts.size){yaw+=vy;pitch+=vp;vy*=.9;vp*=.9}pitch=clamp(pitch,-82,82);const y=yaw*D,p=pitch*D;cam.aspect=innerWidth/innerHeight;cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));cam.updateMatrixWorld();R.render(scene,cam);
 const v=new THREE.Vector3();box.querySelectorAll('.hp').forEach(b=>{const a=b.dataset.y*D,q=b.dataset.p*D;v.set(Math.sin(a)*Math.cos(q),Math.sin(q),-Math.cos(a)*Math.cos(q)).project(cam);const ok=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;b.style.visibility=ok?'':'hidden';if(ok)b.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-27px)`});
 if(!pts.size&&Math.abs(vy)+Math.abs(vp)>.01)want()}
async function go(i){if(busy||i===cur)return;busy=true;const ld=box.querySelector('.ld');ld.classList.add('on');
 try{const [t]=await Promise.all([load(S[i].k),new Promise(r=>setTimeout(r,cur<0?0:250))]);const s=S[i];cur=i;mat.map=t;mat.needsUpdate=true;yaw=s.yaw;pitch=-3;vy=vp=0;fov=innerWidth<innerHeight?84:68;
  box.querySelector('.ft b').textContent=s.n;box.querySelectorAll('.ch button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);if(j===i)b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.offsetLeft-(b.parentNode.clientWidth-b.offsetWidth)/2,behavior:'smooth'})});
  box.querySelectorAll('.hp').forEach(b=>b.remove());for(const [k,y,p] of s.l){const j=S.findIndex(x=>x.k===k),b=document.createElement('button');b.className='hp';b.dataset.y=y;b.dataset.p=p;b.innerHTML='<i></i><span></span>';b.querySelector('span').textContent=S[j].n;b.setAttribute('aria-label',S[j].n+' noktasına geç');b.onclick=()=>go(j);box.insertBefore(b,ld)}
  want();ld.classList.remove('on');if(!small)for(const [k] of s.l.slice(0,2))load(k).catch(()=>{});
  const keep=new Set([s.k,...s.l.map(x=>x[0])]);for(const [k,p] of tex)if(!keep.has(k)){tex.delete(k);p.then(t=>t.dispose())}
 }catch(e){ld.textContent='Görüntü yüklenemedi. Bağlantınızı kontrol edip başka bir nokta seçin.'}busy=false}
function close(){open_=false;box.classList.remove('on');cancelAnimationFrame(raf);raf=0;done&&done()}
function size(){if(!open_)return;R.setSize(innerWidth,innerHeight,false);want()}
export function open(el,onClose){done=onClose;open_=true;el.classList.add('on');
 if(!box){box=el;el.innerHTML=`<canvas tabindex="0" aria-label="360° görüntü, ok tuşlarıyla çevirin"></canvas><div class="ld on">Yükleniyor</div><div class="ft"><b></b><div class="ch">${S.map((s,i)=>`<button data-i="${i}">${s.n}</button>`).join('')}</div></div><button class="cl">Kapat</button>`;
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
 size();if(cur<0)go(0);el.querySelector('.cl').focus()}

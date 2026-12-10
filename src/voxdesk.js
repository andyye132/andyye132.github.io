// Hand-authored voxel DESK PROPS for the lobby (src/pages/index.astro): one per hobby / research area.
// Same toolkit + conventions as src/voxbuildings.js (x = width, y = up, z = depth, FRONT = +z faces the
// lobby camera), rendered by makeVoxels() from src/voxrender.js. Each model returns a list of {x,y,z,c[,t]}.
import { Model } from './voxbuildings.js';

const ss=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); };
// 3D voxel line with corner-filling, so thin diagonal parts (brush handles, the piano's prop stick) stay solid
function line(m,a,d,len,colorAt){
  const n=Math.hypot(...d), u=d.map(q=>q/n); let prev=null;
  for(let t=0;t<=len+1e-6;t+=0.2){
    const p=[0,1,2].map(i=>Math.round(a[i]+u[i]*t)), c=colorAt(t/len);
    if(prev){ const q=[...prev]; for(let i=0;i<3;i++) if(q[i]!==p[i]){ q[i]=p[i]; if(q.join()!==p.join()) m.set(q[0],q[1],q[2],c); } }
    m.set(p[0],p[1],p[2],c); prev=p;
  }
}

const MODELS={
  // ── stack of clothbound books, reading glasses on top (reading + writing) ──
  books(){ const m=Model();
    const PG=['#f4ecda','#e5d8be'], GOLD='#d6b25a';
    const book=(x,y,z,w,h,d,c,c2)=>{
      m.box(x,y,z,w,1,d,c); m.box(x,y+h-1,z,w,1,d,c);                                  // covers
      for(let j=1;j<h-1;j++){ m.box(x+1,y+j,z+1,w-2,1,d-2,PG[j%2]); m.box(x,y+j,z+d-1,w,1,1,c); }   // pages + spine (front)
      for(let j=0;j<h;j++){ m.set(x+1,y+j,z+d-1,GOLD); m.set(x+w-2,y+j,z+d-1,GOLD); } // gold bands
      for(let i=x+4;i<=x+w-5;i++) m.set(i,y+(h>>1),z+d-1,c2);                          // title label
    };
    book(0,0,0,17,4,12,'#33517c','#e9dcc0');
    book(1,4,1,15,3,10,'#c9708a','#f6e7d5');
    book(0,7,0,16,4,12,'#6e9466','#efe3c4');
    book(2,11,2,13,3,9,'#e2b450','#5a4630');
    book(3,14,3,11,3,8,'#8b5f93','#f0e2f0');
    for(let y=5;y<=9;y++) m.set(12,y,12,'#b8323e'); m.set(11,5,12,'#b8323e');          // ribbon bookmark
    const T='#5a3b2a';
    for(const cx of [6,10]){ for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++) if(i||l) m.set(cx+i,17,8+l,T); m.setT(cx,17,8,'#cfe4ee','g'); }
    m.set(8,17,7,T); for(let z=3;z<=6;z++){ m.set(5,17,z,T); m.set(11,17,z,T); }
    return m; },

  // ── open notebook with handwriting + a pencil ──
  notebook(){ const m=Model();
    const PG=['#f4ecda','#e5d8be'], INK='#2d3756', LN='#b8c9dd';
    m.box(0,0,0,15,1,12,'#41566b');                                                    // cover
    for(let x=1;x<=13;x++)for(let z=1;z<=10;z++) m.set(x,1,z,x===7?'#d4c8ae':PG[0]);  // pages, gutter shadow
    for(const z of [1,10]) for(let x=1;x<=13;x++) if(x!==7) m.set(x,1,z,PG[1]);
    const rows={2:[[1,1,0,1,1],[1,1,1,0,1]],4:[[1,0,1,1,1],[1,0,0,0,0]],6:[[1,1,1,0,1],[0,0,0,0,0]],8:[[1,1,0,0,0],[0,0,0,0,0]]};
    for(const [z,[a,b]] of Object.entries(rows)) for(let k=0;k<5;k++){ m.set(2+k,1,+z,a[k]?INK:LN); m.set(8+k,1,+z,b[k]?INK:LN); }
    m.set(11,2,1,'#3a3a3a'); m.set(11,2,2,'#e8c99a');                                   // pencil
    for(let z=3;z<=8;z++) m.set(11,2,z,'#f2c23a'); m.set(11,2,9,'#c7c9cc'); m.set(11,2,10,'#e88f9b');
    return m; },

  // ── lavender gamepad lying face up (game development) ──
  controller(){ const m=Model();
    const S='#b9a7dc', S2='#a08cc8', K='#2a2733', K2='#4a4455';
    const E=(x,z,cx,cz,rx,rz)=>((x-cx)/rx)**2+((z-cz)/rz)**2<=1;
    const body=(x,z,k=0)=>E(x,z,13.5,5.5,12.5-k,5.5-k)||E(x,z,6,10.5,4.8-k,5.8-k)||E(x,z,21,10.5,4.8-k,5.8-k);
    const grip=(x,z)=>E(x,z,6,12,3.4,3.8)||E(x,z,21,12,3.4,3.8);
    for(let x=-1;x<29;x++)for(let z=-1;z<18;z++){
      if(grip(x,z)) m.set(x,-1,z,S2);                       // grips bulge lower than the centre
      if(body(x,z,1)) m.set(x,0,z,S2);                      // bevelled underside
      if(body(x,z)){ m.set(x,1,z,S); m.set(x,2,z,S); }
      if(body(x,z,1.3)) m.set(x,3,z,S);                     // inset top → rounded edge
    }
    const stick=(cx,cz)=>{ for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++){ m.set(cx+i,4,cz+l,K2); m.set(cx+i,6,cz+l,K); } m.set(cx,5,cz,K); m.set(cx,6,cz,K2); };
    stick(8,5); stick(19,10);
    for(const [i,l] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) m.set(8+i,4,10+l,K);           // d-pad
    m.set(19,4,7,'#4fae52'); m.set(21,4,5,'#c0453e'); m.set(17,4,5,'#3f6fc4'); m.set(19,4,3,'#d8b13c');   // face buttons
    m.set(11,4,5,K); m.set(16,4,5,K);                                                      // view / menu
    m.set(13,4,2,'#f4f0ff'); m.set(14,4,2,'#f4f0ff');                                      // home button
    for(const [x0,x1] of [[3,9],[18,24]]) for(let x=x0;x<=x1;x++){                        // bumpers + triggers
      let zmin=99; for(let z=-1;z<18;z++) if(body(x,z)){ zmin=z; break; }
      m.set(x,1,zmin-1,K2); m.set(x,2,zmin-1,K2); if(x>x0&&x<x1){ m.set(x,3,zmin-1,K); m.set(x,3,zmin,K); }
    }
    return m; },

  // ── small grand piano, lid propped open, with its bench (piano) ──
  piano(){ const m=Model();
    const L='#25212a', L2='#2f2a35', W='#f4efe4', W2='#e3dccd', B='#141217', G='#cfa64e', SB='#d9b57e', ST='#c8c6c2', P='#f8f3e8', R='#a4506a';
    const FZ=20, xr=z=>Math.round(15-9*ss(0.2,0.75,(FZ-z)/FZ));
    const inO=(x,z)=>z>=0&&z<=FZ&&x>=0&&x<=xr(z)&&(z>=4||((x-4)/4.5)**2+((z-4)/4.5)**2<=1);
    const edge=(x,z)=>!inO(x-1,z)||!inO(x+1,z)||!inO(x,z-1)||!inO(x,z+1);
    for(let x=0;x<=15;x++)for(let z=0;z<=FZ;z++){ if(!inO(x,z)) continue;
      m.set(x,5,z,L);                                                          // case bottom
      if(edge(x,z)) for(let y=6;y<=9;y++) m.set(x,y,z,L);                      // curved rim
      else { m.set(x,6,z,SB);                                                  // soundboard
        if(z>=FZ-4){ m.set(x,7,z,G); if(z===FZ-3&&x%2) m.set(x,8,z,B); }      // gold plate + tuning pins
        else if(x%2===0) m.set(x,7,z,ST); }                                    // strings
    }
    m.set(7,8,FZ,G); m.set(8,8,FZ,G);                                           // brass nameplate
    const ca=Math.cos(0.785), sa=Math.sin(0.785);                               // lid hinged on the straight side, 45° → even steps
    for(let z=1;z<=FZ-2;z++){ let lo=99,hi=-1; for(let x=0;x<=15;x++) if(inO(x,z)){ lo=Math.min(lo,x); hi=x; }
      if(hi<0) continue; let px=null,py=null;
      for(let u=lo;u<=hi+1e-6;u+=0.2){ const lx=Math.round(u*ca), ly=10+Math.round(u*sa);
        if(px!==null&&lx!==px&&ly!==py) m.set(lx,py,z,L2); m.set(lx,ly,z,L2); px=lx; py=ly; } }
    line(m,[12,10,12],[-3,7,0],7.6,()=>'#3a3440');                             // prop stick
    m.box(4,8,FZ-1,8,5,1,L); m.box(5,10,FZ,3,3,1,P); m.box(8,10,FZ,3,3,1,P);    // music stand + two sheets
    m.set(6,11,FZ,'#b9b2a4'); m.set(9,12,FZ,'#b9b2a4');
    for(let x=-1;x<=16;x++)for(let z=FZ+1;z<=FZ+5;z++){ m.set(x,5,z,L); m.set(x,6,z,L); }   // keybed
    for(let x=0;x<=15;x++)for(let z=FZ+1;z<=FZ+4;z++) m.set(x,7,z,x%2?W:W2);             // white keys
    for(let x=0;x<=15;x++) if([0,1,3,4,5].includes(x%7)) for(const z of [FZ+1,FZ+2]) m.set(x,8,z,B);   // black keys, 2+3 groups
    for(const x of [-1,16]) for(let z=FZ+1;z<=FZ+5;z++){ m.set(x,7,z,L); m.set(x,8,z,L); }  // cheek blocks
    for(let x=0;x<=15;x++) m.set(x,7,FZ+5,L);                                                // key slip
    const leg=(x,z)=>{ m.box(x,1,z,2,4,2,L); m.box(x,0,z,2,1,2,G); };
    leg(-1,FZ+2); leg(15,FZ+2); leg(3,3);
    m.box(5,0,FZ,7,1,1,L); m.box(6,1,FZ,1,4,1,L); m.box(10,1,FZ,1,4,1,L);                   // pedal lyre
    for(const x of [6,8,10]) m.set(x,1,FZ+1,G);
    const BZ=FZ+8;                                                                          // bench
    for(const [x,z] of [[4,BZ],[11,BZ],[4,BZ+2],[11,BZ+2]]) m.box(x,0,z,1,4,1,L);
    m.box(4,4,BZ,8,1,3,L); m.box(4,5,BZ,8,1,3,R);
    return m; },

  // ── glazed cup of brushes (oil painting) ──
  brushes(){ const m=Model();
    const C='#8db3bf', C2='#7da4b0', CR='#eee5d3', RIM='#b3d0d7', R=3.7, H=9;
    for(let y=0;y<H;y++)for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){ const r=Math.hypot(x,z); if(r>R) continue;
      if(y===0||r>R-1.15) m.set(x,y,z, y===6?CR: y===H-1?RIM: ((x*3+z*5+y*7)%9===0?C2:C)); }
    for(const [x,len,c] of [[-1,3,'#d0607a'],[1,2,'#3f6cc0'],[2,4,'#e2a93a']]){ const z=Math.floor(Math.sqrt(R*R-x*x)); for(let k=0;k<len;k++) m.set(x,H-1-k,z,c); }   // drips
    const brush=(a,d,len,handle,tip,paint,wide)=>{
      line(m,a,d,len,t=>t<0.7?handle:t<0.79?'#c9ccd3':(paint&&t>0.92)?paint:tip);
      if(wide){ const n=Math.hypot(...d), u=d.map(q=>q/n), p=[0,1,2].map(i=>Math.round(a[i]+u[i]*len));
        for(const dx of [-1,1]){ m.set(p[0]+dx,p[1]-1,p[2],tip); m.set(p[0]+dx,p[1],p[2],paint||tip); } }
    };
    brush([0,1,0],[0.06,1,0.04],18,'#a8352f','#e8d4a6','#4a78b5');
    brush([-1,1,1],[-0.24,1,0.14],16,'#2b292e','#c9a46a','#d0607a');
    brush([1,1,-1],[0.26,1,-0.08],15,'#c8955a','#e2c38c','#d9a032');
    brush([-1,1,-1],[-0.1,1,-0.26],14,'#3d6b58','#d8c08e',null);
    brush([1,1,1],[0.2,1,0.26],12,'#e6c56a','#ece0c4','#5f9a58',true);                     // fan brush
    return m; },

  // ── wooden palette with fresh paint + a squeezed tube in front of it (oil painting, with the brush cup) ──
  palette(){ const m=Model();
    const PX=6, PZ=4.4;
    for(let x=PX-6;x<=PX+6;x++)for(let z=0;z<=9;z++){ const e=((x-PX)/6)**2+((z-PZ)/4.4)**2;
      if(e>1||(x-(PX+3.2))**2+(z-(PZ+1.8))**2<1.3||(x-(PX-6.5))**2+(z-(PZ+2))**2<3) continue;   // thumb hole + kidney notch
      m.set(x,0,z,e>0.72?'#a8763f':'#c9955b'); }
    const bx=Math.round(PX), bz=Math.round(PZ);
    for(const [x,z,c,big] of [[bx-4,bz-1,'#f6f2ea',1],[bx-2,bz-3,'#e8bd3a',1],[bx+1,bz-3,'#c9463d',1],[bx+4,bz-1,'#3d5fb0',0],[bx-3,bz+2,'#4f8a4a',0],[bx+1,bz+3,'#8a4a2a',0]]){
      m.set(x,1,z,c); if(big){ m.set(x+1,1,z,c); m.set(x,1,z+1,c); m.set(x,2,z,c); } }
    m.set(bx,0,bz,'#d995a8'); m.set(bx+1,0,bz,'#d995a8'); m.set(bx,0,bz+1,'#9a8fc4');      // mixed smear
    for(let x=2;x<=7;x++)for(const z of [11,12]){ const c=(x===4||x===5)?'#3d5fb0':'#ece8df'; m.set(x,0,z,c); if(x>=3&&x<=6) m.set(x,1,z,c); }   // paint tube
    for(let z=10;z<=13;z++) m.set(1,0,z,'#c9ccd3'); m.set(8,0,11,'#2a2a2e'); m.set(8,0,12,'#2a2a2e'); m.set(9,0,11,'#3d5fb0');
    return m; },

  // ── tin wind-up robot, one arm up in a wave (research: robotics). 'w' = eyes + antenna glow at night ──
  robot(){ const m=Model();
    const T='#9ec3d6', T2='#83abc2', D='#3b4654', K='#262b33', R='#d77a8c', GOLD='#d6b25a', W='#eef3f6';
    m.box(1,0,0,4,2,5,D); m.box(7,0,0,4,2,5,D);                                    // feet
    m.box(1,0,4,4,1,1,K); m.box(7,0,4,4,1,1,K);                                    // toe caps
    m.box(2,2,1,2,3,2,T2); m.box(8,2,1,2,3,2,T2);                                  // legs
    m.box(0,5,0,12,8,5,T);                                                         // body
    m.box(0,5,0,12,1,5,T2);                                                        // belt band
    for(const [x,y] of [[0,12],[11,12],[0,6],[11,6]]) m.set(x,y,4,T2);              // rivets
    for(let z=1;z<=3;z+=2){ m.set(11,8,z,T2); m.set(11,10,z,T2); }
    m.box(3,7,5,6,4,1,D);                                                          // chest panel (raised)
    m.set(4,10,5,R); m.set(5,10,5,'#f2c94c'); m.set(6,10,5,'#7fcf8f');             // status lights
    m.box(7,8,5,2,2,1,W); m.set(8,9,5,K);                                          // dial + needle
    for(let x=4;x<=6;x++){ m.set(x,8,5,T2); }                                      // speaker grille
    m.box(-1,11,1,1,2,3,T2); m.box(12,11,1,1,2,3,T2);                              // shoulders
    m.box(-3,6,1,2,6,2,T); m.box(-3,4,1,2,2,2,D); m.del(-3,4,2);                   // left arm hanging + claw
    m.box(13,11,1,2,2,2,T); m.box(14,13,1,2,4,2,T);                                // right arm raised (waving)
    m.box(14,17,1,2,2,2,D); m.del(15,18,2);                                        // open claw
    m.box(4,13,1,4,1,3,D);                                                         // neck
    m.box(1,14,0,10,7,5,T);                                                        // head
    m.box(1,20,0,10,1,5,T2);                                                       // head cap seam
    for(const ex of [2,6]){ for(let x=ex;x<ex+4;x++)for(let y=16;y<=19;y++) m.set(x,y,4,D);   // eye sockets
      m.setT(ex+1,17,5,'#ffd27a','w'); m.setT(ex+2,17,5,'#ffd27a','w'); m.setT(ex+1,18,5,'#ffd27a','w'); m.setT(ex+2,18,5,'#ffd27a','w'); }
    for(let x=3;x<=8;x++) m.set(x,15,4,x%2?W:D);                                   // mouth grille
    m.box(0,16,1,1,2,3,R); m.box(11,16,1,1,2,3,R);                                 // ear bolts
    m.set(5,21,2,D); m.set(5,22,2,D); m.setT(5,23,2,'#ff9aa8','w');                 // antenna
    m.box(5,9,-1,2,1,1,GOLD); m.box(3,8,-2,6,3,1,GOLD); m.del(4,9,-2); m.del(7,9,-2);   // wind-up key on the back
    return m; },

  // ── smartwatch on a charging stand (research: ubiquitous computing / wearables) ──
  watch(){ const m=Model();
    const P='#ece8f0', P2='#d9d3e0', C='#c9ccd6', C2='#a9adba', S='#15151c', B='#d98fa0', B2='#bf7487';
    for(let x=0;x<=9;x++)for(let z=0;z<=7;z++){ if((x===0||x===9)&&(z===0||z===7)) continue; m.set(x,0,z,P2); m.set(x,1,z,P); }   // charging base
    m.box(3,2,1,4,9,2,P);                                                          // stand post
    for(let z=3;z<=7;z++)for(let x=3;x<=6;x++) m.set(x,2,z,(z===6&&(x===4||x===5))?B2:B);   // lower strap lying forward
    for(let x=1;x<=8;x++)for(let y=3;y<=13;y++){ if((x===1||x===8)&&(y===3||y===13)) continue; m.set(x,y,3,C); m.set(x,y,4,C); }   // case
    for(let x=2;x<=7;x++)for(let y=4;y<=12;y++) m.set(x,y,4,S);                    // screen
    for(let x=3;x<=6;x++) m.set(x,12,4,'#f2eef6');                                  // time
    for(let x=2;x<=7;x++)for(let y=5;y<=10;y++){ const ring=x===2||x===7||y===5||y===10, mid=(x===3||x===6||y===6||y===9)&&x>=3&&x<=6&&y>=6&&y<=9, core=x>=4&&x<=5&&y>=7&&y<=8;
      if(core) m.set(x,y,4,'#5ad1ea'); else if(mid&&!(x===3&&y===9)) m.set(x,y,4,'#a6e05a'); else if(ring&&!(y===10&&x<=3)) m.set(x,y,4,'#f0627a'); }   // activity rings
    m.box(9,9,3,1,2,2,C2); m.set(9,6,3,C);                                         // crown + side button
    for(let y=14;y<=15;y++)for(let x=3;x<=6;x++) m.set(x,y,3,B);                    // upper strap, up and over the post
    for(let x=3;x<=6;x++){ m.set(x,16,2,B); m.set(x,16,1,B); for(let y=11;y<=15;y++) m.set(x,y,0,B); m.set(x,13,0,B2); }
    return m; },
};

export const DESK_NAMES = Object.keys(MODELS);
export function buildDesk(name){ return MODELS[name]().list(); }

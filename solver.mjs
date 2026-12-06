/**
 * Cubies use URF/UFL/ULB/UBR/DFR/DLF/DBL/DRB corner order and
 * UR/UF/UL/UB/DR/DF/DL/DB/FR/FL/BL/BR edge order. Phase one tracks
 * seven independent base-three twists, eleven binary flips, and a four-edge
 * slice subset. Phase two uses Lehmer ranks for both eight-piece permutations
 * and the four slice pieces. Paired BFS distances are admissible IDA* bounds.
 * Tables are generated once; search order and work limits are deterministic.
 */
const CUBE_NODE_BUDGET = 2000000;
const CANDIDATE_NODE_BUDGET = 150000;
const faces = 'URFDLB';
const cornerFacelets = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const edgeFacelets = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const cornerColors = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const edgeColors = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const identity = n => Array.from({length:n}, (_,i) => i);
const solved = () => ({cp:identity(8), co:Array(8).fill(0), ep:identity(12), eo:Array(12).fill(0)});
const cornerCycles = [[3,0,1,2,4,5,6,7],[4,1,2,0,7,5,6,3],[1,5,2,3,0,4,6,7],[0,1,2,3,5,6,7,4],[0,2,6,3,4,1,5,7],[0,1,3,7,4,5,2,6]];
const edgeCycles = [[3,0,1,2,4,5,6,7,8,9,10,11],[8,1,2,3,11,5,6,7,4,9,10,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,2,3,5,6,7,4,8,9,10,11],[0,1,10,3,4,5,9,7,8,2,6,11],[0,1,2,11,4,5,6,10,8,9,3,7]];
const twists = [[0,0,0,0,0,0,0,0],[2,0,0,1,1,0,0,2],[1,2,0,0,2,1,0,0],[0,0,0,0,0,0,0,0],[0,1,2,0,0,2,1,0],[0,0,1,2,0,0,2,1]];
function multiply(a,b) {
  return {cp:b.cp.map(i=>a.cp[i]), co:b.cp.map((i,j)=>(a.co[i]+b.co[j])%3),
    ep:b.ep.map(i=>a.ep[i]), eo:b.ep.map((i,j)=>a.eo[i]^b.eo[j])};
}
const moves = [];
for (let f=0; f<6; f++) {
  const basic = {cp:cornerCycles[f],co:twists[f],ep:edgeCycles[f],eo:edgeCycles[f].map((_,i)=>(f===2 && [1,5,8,9].includes(i)) || (f===5 && [3,7,10,11].includes(i)) ? 1:0)};
  let c=solved();
  for(let p=0;p<3;p++) { c=multiply(c,basic); moves.push(c); }
}
function parse(s) {
  const c=solved();
  for(let i=0;i<8;i++) {
    const a=cornerFacelets[i].map(j=>s[j]);
    const o=a.findIndex(x=>x==='U'||x==='D');
    c.co[i]=o;
    c.cp[i]=cornerColors.indexOf(a[o]+a[(o+1)%3]+a[(o+2)%3]);
  }
  for(let i=0;i<12;i++) {
    const a=edgeFacelets[i].map(j=>s[j]).join('');
    const j=edgeColors.indexOf(a);
    c.eo[i]=j<0?1:0;
    c.ep[i]=j<0?edgeColors.indexOf(a[1]+a[0]):j;
  }
  return c;
}
function orientation(a,base,n) { let x=0; for(let i=0;i<n-1;i++) x=x*base+a[i]; return x; }
function decodeOrientation(x,base,n) {
  const a=Array(n).fill(0); let sum=0;
  for(let i=n-2;i>=0;i--) {a[i]=x%base;sum+=a[i];x=Math.floor(x/base);}
  a[n-1]=(base-sum%base)%base; return a;
}
function rank(a) {
  let r=0;
  for(let i=0;i<a.length;i++) {let k=0; for(let j=i+1;j<a.length;j++) if(a[j]<a[i]) k++; r=r*(a.length-i)+k;}
  return r;
}
function unrank(r,n) {
  const digits=Array(n).fill(0), pool=identity(n);
  for(let i=1;i<=n;i++) {digits[n-i]=r%i;r=Math.floor(r/i);}
  return digits.map(d=>pool.splice(d,1)[0]);
}
const masks=[], maskIndex=new Int16Array(4096).fill(-1);
for(let m=0;m<4096;m++) {let x=m,k=0;while(x){x&=x-1;k++;}if(k===4){maskIndex[m]=masks.length;masks.push(m);}}
const sliceGoal=maskIndex[3840];
function sliceRank(ep) {let m=0;for(let i=0;i<12;i++) if(ep[i]>=8)m|=1<<i;return maskIndex[m];}
const phase2Moves=[0,1,2,4,7,9,10,11,13,16];
function makeTable(n,allowed,decode,encode) {
  const t=new Uint16Array(n*allowed.length);
  for(let i=0;i<n;i++) {
    const c=decode(i);
    for(let j=0;j<allowed.length;j++)t[i*allowed.length+j]=encode(multiply(c,moves[allowed[j]]));
  }
  return t;
}
function pruning(a,na,b,nb,width,ga,gb) {
  const dist=new Uint8Array(na*nb).fill(255), queue=new Int32Array(na*nb);
  let head=0,tail=1;queue[0]=ga*nb+gb;dist[queue[0]]=0;
  while(head<tail) {
    const x=queue[head++], ca=Math.floor(x/nb)*width, cb=(x%nb)*width, d=dist[x]+1;
    for(let m=0;m<width;m++) {const y=a[ca+m]*nb+b[cb+m];if(dist[y]===255){dist[y]=d;queue[tail++]=y;}}
  }
  return dist;
}
let tables;
export function initialize() {
  if(tables)return;
  const all=identity(18);
  const co=makeTable(2187,all,i=>({...solved(),co:decodeOrientation(i,3,8)}),c=>orientation(c.co,3,8));
  const eo=makeTable(2048,all,i=>({...solved(),eo:decodeOrientation(i,2,12)}),c=>orientation(c.eo,2,12));
  const sl=makeTable(495,all,i=>{const c=solved();c.ep=identity(12).map(j=>(masks[i]>>j)&1?8:0);return c;},c=>sliceRank(c.ep));
  const cp=makeTable(40320,phase2Moves,i=>({...solved(),cp:unrank(i,8)}),c=>rank(c.cp));
  const ep=makeTable(40320,phase2Moves,i=>({...solved(),ep:[...unrank(i,8),8,9,10,11]}),c=>rank(c.ep.slice(0,8)));
  const sp=makeTable(24,phase2Moves,i=>({...solved(),ep:[0,1,2,3,4,5,6,7,...unrank(i,4).map(x=>x+8)]}),c=>rank(c.ep.slice(8)));
  tables={co,eo,sl,cp,ep,sp,
    cs:pruning(co,2187,sl,495,18,0,sliceGoal), es:pruning(eo,2048,sl,495,18,0,sliceGoal),
    cps:pruning(cp,40320,sp,24,10,0,0), eps:pruning(ep,40320,sp,24,10,0,0)};
}
// Canonicalize commuting opposite turns as well as cancelling same-face turns.
function skip(face,last) {return face===last || (face===last-3);}
export function solve(facelets) {
  initialize();
  const t=tables, cube=parse(facelets), path=[], p2path=[];
  let best=null, nodes=0, localNodes=0;
  const budget=CUBE_NODE_BUDGET;
  function search2(c,e,s,left,last,level) {
    nodes++;localNodes++;
    if(localNodes>CANDIDATE_NODE_BUDGET || (best && nodes>budget))return false;
    if(t.cps[c*24+s]>left || t.eps[e*24+s]>left)return false;
    if(left===0)return c===0&&e===0&&s===0;
    for(let j=0;j<10;j++) {
      const m=phase2Moves[j],f=Math.floor(m/3);if(skip(f,last))continue;
      p2path[level]=m;
      if(search2(t.cp[c*10+j],t.ep[e*10+j],t.sp[s*10+j],left-1,f,level+1))return true;
    }
    return false;
  }
  function complete(depth,last) {
    // Avoid repeated subgroup entries reached by a phase-two final move.
    if(depth && phase2Moves.includes(path[depth-1]))return;
    let c=cube;for(let i=0;i<depth;i++)c=multiply(c,moves[path[i]]);
    const cp=rank(c.cp), ep=rank(c.ep.slice(0,8)), sp=rank(c.ep.slice(8));
    const lower=Math.max(t.cps[cp*24+sp],t.eps[ep*24+sp]);
    localNodes=0;
    for(let d=lower;d<=Math.min(18,(best?best.length-1:31)-depth);d++) {
      if(search2(cp,ep,sp,d,last,0)) {best=[...path.slice(0,depth),...p2path.slice(0,d)];break;}
      if(localNodes>CANDIDATE_NODE_BUDGET || (best&&nodes>budget))break;
    }
  }
  function search1(c,e,s,left,last,level) {
    nodes++;
    if(best&&nodes>budget)return;
    if(t.cs[c*495+s]>left || t.es[e*495+s]>left)return;
    if(left===0){if(c===0&&e===0&&s===sliceGoal)complete(level,last);return;}
    for(let m=0;m<18;m++) {
      const f=Math.floor(m/3);if(skip(f,last))continue;
      path[level]=m;
      search1(t.co[c*18+m],t.eo[e*18+m],t.sl[s*18+m],left-1,f,level+1);
      if(best&&nodes>budget)return;
    }
  }
  const c=orientation(cube.co,3,8),e=orientation(cube.eo,2,12),s=sliceRank(cube.ep);
  for(let d=Math.max(t.cs[c*495+s],t.es[e*495+s]);d<=13;d++) {
    search1(c,e,s,d,-1,0);
    if(best&&nodes>budget)break;
  }
  if(!best)throw new Error('Search exhausted without a solution');
  return best.map(m=>faces[Math.floor(m/3)]+['','2',"'"][m%3]).join(' ');
}

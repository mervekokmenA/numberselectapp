// Oynanma haritası kabul testi: eski çekilişlerle eğit, en yeni %20 ile sına (korelasyon). Kullanım: NODE_PATH=$(npm root -g) node scripts/dev/oyn-test.cjs [oyun…]
const {chromium}=require('playwright');
(async()=>{const oy=process.argv.slice(2).length?process.argv.slice(2):['super','sayisal','sans','onnumara'];
const b=await chromium.launch(),p=await b.newPage();await p.route(u=>!/localhost/.test(u.hostname),r=>r.abort());
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);await p.evaluate(()=>_oynYukle());
for(const gid of oy){
 const r=await p.evaluate(g=>{
  const M=getGame(g).max,S=_oynSatirlar(g,_oynVeri);if(S.length<60)return {g,n:S.length};
  const kes=Math.floor(S.length*0.8),tr=S.slice(0,kes),te=S.slice(kes),f=_oynRidge(tr,M,_OYN_LAMBDA);if(!f)return {g,n:S.length,hata:'model'};
  const K=g==='sayisal'?6:g==='sans'?5:getGame(g).count,tah=te.map(r=>r.x.reduce((a,v)=>a+(f.beta[v]-f.mu[v]*0),0)+f.yb);
  const y=te.map(r=>r.y),ort=a=>a.reduce((x,z)=>x+z,0)/a.length,my=ort(y),mt=ort(tah);
  let sxy=0,sxx=0,syy=0;for(let i=0;i<y.length;i++){sxy+=(y[i]-my)*(tah[i]-mt);sxx+=(tah[i]-mt)**2;syy+=(y[i]-my)**2;}
  // kıyas: aynı veriyle ham sıklık (kaç kez çıktı) tabanlı basit skor
  return {g,n:S.length,egitim:tr.length,sinama:te.length,korelasyon:+(sxy/Math.sqrt(sxx*syy)).toFixed(3),ilk:S[0].d,son:S[S.length-1].d};},gid);
 console.log(JSON.stringify(r));}
await b.close();})();

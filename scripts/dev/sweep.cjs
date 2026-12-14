// Kullanım: NODE_PATH=$(npm root -g) timeout 115 node scripts/dev/sweep.cjs
// Tüm sayfaları (2 oyunla) gezer; beklenen son satır: "pages 28 kalıntı false ERRORS []"
const path=require('path');const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.goto('file://'+path.join(__dirname,'..','..','index.html'));await p.waitForTimeout(3500);
const ids=await p.evaluate(()=>_PAGE_IDS);
for(const g of ['sans','sayisal']){await p.evaluate(g=>selectGame(g),g);
for(const id of ids){await p.evaluate(i=>showMainPage(i),id);await p.waitForTimeout(700);}}
const bad=await p.evaluate(()=>/Tekrar Eden|3 Bilet AI|Çekirdek Motor|Anahtar Şablon/.test(document.body.innerText));
console.log('pages',ids.length,'kalıntı',bad,'ERRORS',errs.slice(0,6));await b.close();})();

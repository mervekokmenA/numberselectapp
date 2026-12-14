// Kullanım: node scripts/dev/syn.cjs   → beklenen çıktı: "scripts N bad 0"
// index.html içindeki satır içi <script> bloklarının sözdizimini new Function ile denetler.
const fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8');
const re=/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g;let m,i=0,bad=0;
while((m=re.exec(h))){i++;try{new Function(m[1]);}catch(e){bad++;console.log('script',i,e.message);}}
console.log('scripts',i,'bad',bad);

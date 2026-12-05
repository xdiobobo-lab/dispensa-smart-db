// Lettura vera di un codice a barre (libreria reale): foto caricata
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=(process.env.SITE||path.resolve(__dirname,'..'));
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=u==='/config.js'?path.join(__dirname,'fixtures','config-vuoto.js'):path.join(ROOT,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':u.endsWith('.js')?'text/javascript':u.endsWith('.html')?'text/html':'application/octet-stream'});r.end(fs.readFileSync(f))});
let ok=0,ko=0;const T=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);c?ok++:ko++};
(async()=>{await new Promise(r=>srv.listen(8823,r));const b=await chromium.launch(),p=await(await b.newContext({serviceWorkers:'block',viewport:{width:390,height:800}})).newPage();
await p.route('https://world.openfoodfacts.org/**',r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({status:1,product:{product_name:"Penne rigate",quantity:"500 g"}})}));
await p.goto('http://localhost:8823/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{S.items=[];S.tab="add";render();navigator.mediaDevices&&(navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}));bcStart()});await p.waitForTimeout(400);
T('pulsante foto presente',await p.evaluate(()=>!!document.getElementById('bcf')));
await p.setInputFiles('#bcf',path.join(__dirname,'fixtures','codice-barre.png'));await p.waitForTimeout(2500);
T('foto di un codice EAN-13 letta con la libreria vera → prodotto compilato',await p.evaluate(()=>!document.getElementById('bco')&&$("n").value==="Penne rigate"&&S.bcCur==="4006381333931"));
console.log(ok+' ok, '+ko+' ko');await b.close();srv.close()})();

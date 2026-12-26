const {chromium,devices}=require('playwright');const fs=require('fs'),assert=require('assert');
const T=fs.mkdtempSync(require('os').tmpdir()+'/gastos-');
const mock=()=>{const S={};const L=[];window.S=S;let n=0;
const snap=c=>({docs:Object.keys(S).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.split('/')[1],exists:true,data:()=>Object.freeze(structuredClone(S[k]))})),metadata:{fromCache:false}});
const fire=()=>L.forEach(([c,f])=>f(snap(c)));
const doc=p=>({id:p.split('/')[1],set:async d=>{S[p]=JSON.parse(JSON.stringify(d));fire()},update:async d=>{Object.assign(S[p],d);fire()},delete:async()=>{delete S[p];fire()}});
const db={doc,collection:c=>({doc:()=>doc(c+'/x'+n++),onSnapshot:f=>{L.push([c,f]);setTimeout(()=>f(snap(c)),20)}})};
const sample=()=>{};sample.limits=async()=>({images:{maxCount:5}});
sample.json=async(p,o)=>{window.P=p;window.N=o.images.map(b=>b.type+b.size);await new Promise(r=>setTimeout(r,300));if(window.FAIL)throw{code:'rate_limited'};const h=/Hoy es (\S+)\./.exec(p)[1];return window.R||{esTicket:true,tienda:'Central <b>Abastos',fecha:h,articulos:[{nombre:'Jitomate saladette',cantidad:10,importe:245.5},{nombre:'Aceite 1-2-3 1L',cantidad:12,importe:'438.00'}],total:683.5,pago:null,dudas:['tienda']}};
const assets={upload:async b=>({id:'a'+n++}),delete:async()=>{}};
window.claude={use:async k=>({db,sample,assets,downloads:{save:async f=>{window.CSV=f}}})[k]??null}};
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'es-MX',timezoneId:'America/Mexico_City'});const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mock);await p.clock.setFixedTime(new Date('2026-12-25T18:28:00-06:00'));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForSelector('.sum');
await p.screenshot({path:T+'/0.png',scale:'css'});
fs.writeFileSync(T+'/tk.png',await p.screenshot());
await p.setInputFiles('#cam',T+'/tk.png');await p.waitForSelector('.read');await p.waitForSelector('#total');
await p.screenshot({path:T+'/1.png',scale:'css'});
assert.equal(await p.inputValue('#total'),'683.5');
await p.click('#gb');assert.match(await p.textContent('#err'),/Elige/);
await p.click('[data-v=efectivo]');await p.click('#gb');await p.waitForSelector('.row');
assert.match(await p.textContent('.sum'),/683\.50/);
// manual fiado
const add=async(t,tot,pg)=>{await p.click('[data-a=mano]');await p.fill('#tienda',t);await p.fill('#total',tot);await p.click(`.chips [data-v=${pg}]`);await p.click('#gb');await p.waitForFunction(()=>!document.querySelector('#dlg').open)};
await add('Tortillería','1,200.10','fiado');await add('Costco','2350','credito');
assert.match(await p.textContent('.sum'),/4,233\.60/);assert.match(await p.textContent('.paper'),/salió\$3,033\.50/);
await p.click('[data-a=cerrar]');await p.waitForSelector('[data-a=reabrir]');
await p.waitForTimeout(100);await p.evaluate(()=>document.querySelector('#toast').hidden=true);await p.screenshot({path:T+'/2.png',fullPage:true,scale:'css'});
await p.click('[data-v=deudas]');await p.click('[data-a=pagando]');await p.screenshot({path:T+'/3.png',scale:'css'});await p.click('[data-p=efectivo]');await p.waitForSelector('.empty');
await p.click('[data-v=corte]');assert.match(await p.textContent('.paper'),/Fiados que pagaste\$1,200\.10.*salió\$4,233\.60/s);assert.match(await p.textContent('.paper'),/Hubo cambios/);
await p.click('[data-a=cerrar]');await p.waitForFunction(()=>!/Hubo cambios/.test(document.querySelector('.paper').textContent));
// dup
await p.click('[data-a=mano]');await p.fill('#tienda','costco');await p.fill('#total','2350');await p.click('.chips [data-v=credito]');await p.click('#gb');assert.match(await p.textContent('#err'),/igual/);await p.click('[data-a=cancelar]');
await p.click('[data-v=compras]');await p.fill('#q','jitomáte');assert.equal(await p.locator('.row').count(),1);assert.match(await p.textContent('.row'),/245\.50/);
await p.fill('#q','');await p.click('[data-a=csv]');console.log((await p.evaluate(()=>CSV.data)));
await p.click('.row >> nth=0');await p.click('[data-a=borrar]');await p.click('[data-a=borrar]');await p.waitForFunction(()=>document.querySelectorAll('.row').length==2);
await p.evaluate(()=>{window.FAIL=1;document.querySelector('#cam').value=''});await p.setInputFiles('#cam',T+'/tk.png');await p.waitForSelector('.note');assert.match(await p.textContent('.note'),/límite/);
await p.click('[data-a=cancelar]');
// Fecha en clave ddmmaa leída como aammdd: 251226 es 25/12/2026, no 26/12/2025
const foto=async R=>{await p.evaluate(R=>{window.FAIL=0;window.R=R;document.querySelector('#cam').value=''},R);await p.setInputFiles('#cam',T+'/tk.png');await p.waitForSelector('#total')};
const sams={esTicket:true,tienda:"Sam's Club",fecha:'2025-12-26',articulos:[],total:1848.57,pago:'credito',dudas:[]};
await foto(sams);assert.equal(await p.inputValue('#fecha'),'2026-12-25');assert.equal(await p.locator('.duda #fecha').count(),1);
await p.click('#gb');await p.waitForFunction(()=>!document.querySelector('#dlg').open);
assert.match(await p.textContent('.pay'),/crédito\$4,198\.57/);
// Una fecha vieja de verdad se respeta, pero avisa antes de guardar
await foto({...sams,fecha:'2026-03-14',total:50});assert.equal(await p.inputValue('#fecha'),'2026-03-14');
await p.click('#gb');assert.match(await p.textContent('#err'),/fecha/);await p.click('[data-a=cancelar]');
// Total del mes y corte con confirmación visible
await p.click('[data-v=corte]');assert.match(await p.textContent('.mes'),/diciembre.*5,398\.67/);
await p.click('[data-a=cerrar]');await p.waitForSelector('.sello');assert.match(await p.textContent('.sello'),/Corte hecho/);
await p.evaluate(()=>{document.querySelector('#toast').hidden=true;scrollTo(0,0)});await p.screenshot({path:T+'/5.png',fullPage:true,scale:'css'});
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.emulateMedia({colorScheme:'dark'});await p.click('[data-v=corte]');await p.waitForTimeout(100);await p.screenshot({path:T+'/4.png',scale:'css'});
assert.deepEqual(errs,[]);console.log('OK',T);await b.close()})().catch(e=>{console.error(e);process.exit(1)});

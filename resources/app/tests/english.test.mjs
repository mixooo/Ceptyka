import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {createApp,pickSystemLanguage} from '../server.mjs';
const require=createRequire(import.meta.url),locales=require('../locales/runtime.cjs');

test('English is the only application language, regardless of system or saved locale',()=>{
 assert.deepEqual(locales.languages.map(l=>l.id),['en']);
 for(const system of [undefined,[],['pt-BR'],['de-DE'],['en-US']])assert.equal(pickSystemLanguage(system),'en');
 for(const saved of ['pt-BR','es','fr','de','en',undefined]){
  const l=locales.create(saved);assert.equal(l.language,'en');l.setLanguage('pt-BR');assert.equal(l.language,'en');
  assert.equal(l.t('ui.c111e0ab9ddb'),'Cancel');
 }
 const catalog=require('../locales/catalog.cjs');for(const row of Object.values(catalog))assert.deepEqual(Object.keys(row),['en']);
 const source=fs.readFileSync(new URL('../web/app.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/renderLanguagePicker|name="language"|data-language=/);
 assert.match(fs.readFileSync(new URL('../web/index.html',import.meta.url),'utf8'),/lang="en"/);
 for(const file of ['pt-BR.json','es.json','fr.json','de.json'])assert.equal(fs.existsSync(new URL('../locales/'+file,import.meta.url)),false);
});

test('Existing partial settings migrate to English; API rejects non-English language requests',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ceptyka-english-'));
 fs.writeFileSync(path.join(dir,'config.json'),JSON.stringify({language:'pt-BR',injectSteam:false,preferences:{autoDiscover:false,startWithWindows:false}}));
 const port=48997,app=createApp({dataDir:dir,port,systemLanguages:['pt-BR']});
 await new Promise(r=>app.server.listen(port,'127.0.0.1',r));
 t.after(async()=>{app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(dir,{recursive:true,force:true});});
 const cfg=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8')),base='http://127.0.0.1:'+app.server.address().port;
 const call=(route,body)=>fetch(base+route,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+cfg.adminToken,'Content-Type':'application/json',Connection:'close'},body:body===undefined?undefined:JSON.stringify(body)});
 const state=await (await call('/api/state')).json();assert.equal(state.settings.language,'en');assert.equal(state.settings.languageChosen,true);assert.deepEqual(state.settings.roots,[]);
 assert.equal(app.getLanguage(),'en');assert.equal(cfg.language,'en');
 const denied=await call('/api/settings',{language:'fr'});assert.equal(denied.status,400);assert.match((await denied.json()).error,/English only/);
 const html=await (await call('/')).text();assert.match(html,/<title>Ceptyka<\/title>/);assert.match(html,/lang="en"/);
 for(const name of ['es','fr','de','pt-BR'])assert.equal((await call('/flags/'+name+'.svg')).status,404);
 assert.equal((await call('/ceptyka.css')).status,200);
});

test('Compiled Steam page renders English with a non-English Steam client',()=>{
 const noop=()=>null,react={createElement:noop,Fragment:'f',StrictMode:'s',Suspense:'su',Children:{map:()=>[],forEach(){},toArray:()=>[],count:()=>0,only:x=>x},cloneElement:x=>x,isValidElement:()=>false,createRef:()=>({current:null}),createContext:v=>({Provider:'p',Consumer:'c',_currentValue:v}),useContext:c=>c?._currentValue,useState:v=>[typeof v==='function'?v():v,noop],useReducer:(f,v)=>[v,noop],useEffect:noop,useLayoutEffect:noop,useInsertionEffect:noop,useMemo:f=>f(),useRef:v=>({current:v}),useCallback:f=>f,useId:()=>'id',useTransition:()=>[false,f=>f()],useDeferredValue:v=>v,useImperativeHandle:noop,useDebugValue:noop,useSyncExternalStore:(s,g)=>g(),startTransition:f=>f(),memo:x=>x,forwardRef:x=>x,lazy:x=>x,Component:class{},PureComponent:class{}};react.default=react;
 const context={console:{log(){},warn(){},error(){},info(){},debug(){}},setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,URL,URLSearchParams,TextEncoder,TextDecoder,Intl,Date,Math,JSON,Promise,Map,Set,WeakMap,WeakSet,Symbol,Array,Object,String,Number,Boolean,RegExp,Error,
 navigator:{language:'pt-BR'},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{documentElement:{lang:'pt-BR'},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({style:{},setAttribute(){},appendChild(){}}),head:{appendChild(){}},body:{appendChild(){}}},
 SP_REACT:react,SP_REACTDOM:{createPortal:()=>null,render(){},createRoot:()=>({render(){},unmount(){}})},__TAIGA_CATALOG__:{language:'pt-BR'},__TAIGA_MILLENNIUM_API__:{callable:()=>async()=>null,Millennium:{},IconsModule:{},definePlugin:x=>x,findClassModule:()=>null,findModuleExport:()=>null,findSP:()=>null,modules:new Map(),GamepadButton:{}}};
 context.window=context;context.self=context;context.globalThis=context;context.addEventListener=()=>{};context.removeEventListener=()=>{};
 vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../steam/ngl.bundle.js',import.meta.url),'utf8'),context);
 const l=context.__TAIGA_NGL_MODULE__.__taigaI18n;
 assert.equal(l.displayLanguage(),'english');assert.equal(l.gdlText('activity','Activity'),'Activity');assert.deepEqual(Object.keys(l.tables.taiga),['english']);assert.deepEqual(Object.keys(l.tables.tokens),['english']);
 assert.deepEqual(Object.keys(l.tables.other),[]);assert.deepEqual(Object.keys(l.tables.spanish),[]);
});

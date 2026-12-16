import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {Providers} from '../lib/providers.mjs';
import {createApp} from '../server.mjs';
const temp=t=>{const p=fs.mkdtempSync(path.join(os.tmpdir(),'ceptyka-artwork-'));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p;};
const official={id:'steam-cover',url:'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/620/library_600x900.jpg',preview:'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/620/library_600x900.jpg',author:'Steam'};

test('The shared artwork default works with empty credentials and does not enable other shared services',async t=>{
 const config={},p=new Providers(()=>config,temp(t),{offline:true,defaultArtworkServer:'https://art.example/'});
 p.request=async(url,options)=>{assert.equal(url,'https://art.example/v1/sgdb/search/autocomplete/Portal%202');assert.equal(options?.headers?.Authorization,undefined);return {success:true,data:[{id:17830,name:'Portal 2'}]};};
 assert.equal(p.sgAvailable(),true);assert.equal(p.artworkSource(),'shared');assert.equal(p.server(),'');assert.equal(p.igAvailable(),false);
 assert.equal((await p.sg('search/autocomplete/Portal%202'))[0].id,17830);assert.deepEqual(config,{});
 const invalid=new Providers(()=>({}),p.dir,{defaultArtworkServer:'http://art.example'});assert.equal(invalid.sgAvailable(),false);
});

test('Personal credentials and an explicit server take precedence over the shared artwork service',async t=>{
 const config={},p=new Providers(()=>config,temp(t),{offline:true,defaultArtworkServer:'https://shared.example'}),calls=[];
 p.request=async(url,options)=>{calls.push({url,auth:options?.headers?.Authorization});return {success:true,data:[{id:calls.length}]};};
 const endpoint='search/autocomplete/Portal';await p.sg(endpoint);
 config.profileServer='https://own.example/';assert.equal(p.artworkSource(),'server');await p.sg(endpoint);
 config.sgdbKey='fixture-only';assert.equal(p.artworkSource(),'personal');await p.sg(endpoint);
 assert.deepEqual(calls,[{url:'https://shared.example/v1/sgdb/'+endpoint,auth:undefined},{url:'https://own.example/v1/sgdb/'+endpoint,auth:undefined},{url:'https://www.steamgriddb.com/api/v2/'+endpoint,auth:'Bearer fixture-only'}]);
 delete config.sgdbKey;await p.sg(endpoint);assert.equal(calls.length,3,'Configured-server cache is isolated from personal/shared caches.');
});

test('Keyless batch requests populate the same cache as individual artwork queries',async t=>{
 const p=new Providers(()=>({}),temp(t),{offline:false,defaultArtworkServer:'https://shared.example'}),endpoints=['grids/game/17830','heroes/game/17830'];let calls=0;
 p.request=async(url,options)=>{calls++;assert.equal(url,'https://shared.example/v1/sgdb/batch');assert.equal(options.method,'POST');assert.deepEqual(JSON.parse(options.body),{endpoints});return {results:Object.fromEntries(endpoints.map((endpoint,i)=>[endpoint,{status:200,body:{success:true,data:[{id:i+1}]}}]))};};
 await p.sgPrefetch(endpoints);assert.equal((await p.sg(endpoints[0]))[0].id,1);assert.equal((await p.sg(endpoints[1]))[0].id,2);assert.equal(calls,1);
});

test('A saved SteamGridDB ID without credentials still offers official Steam artwork',async t=>{
 const p=new Providers(()=>({}),temp(t),{offline:true});p.steamArtwork=async()=>[official];p.sg=async()=>{throw Error('SteamGridDB must not be called without credentials');};
 assert.deepEqual(await p.artwork({sgdbId:999,title:'Portal 2'},'cover',0,{steamAppId:620}),[official]);
});

test('SteamGridDB errors preserve available free artwork and surface when nothing else is available',async t=>{
 const p=new Providers(()=>({sgdbKey:'test-only'}),temp(t),{offline:true}),error=Error('HTTP 401');p.sg=async()=>{throw error;};p.steamArtwork=async()=>[official];
 assert.deepEqual(await p.artwork({sgdbId:999},'cover',0,{steamAppId:620}),[official]);
 p.steamArtwork=async()=>[];await assert.rejects(p.artwork({sgdbId:999},'cover',0,{steamAppId:620}),/HTTP 401/);
});

test('All five artwork slots use the right API category, dimensions, pagination and content filters',async t=>{
 const p=new Providers(()=>({sgdbKey:'test-only'}),temp(t),{offline:true});let endpoint='';
 p.sg=async value=>{endpoint=value;return [{id:1,url:'https://cdn2.steamgriddb.com/grid/ok.png',thumb:'https://cdn2.steamgriddb.com/thumb/ok.png',author:{name:'Artist'},width:600,height:900},{id:2,url:'https://cdn2.steamgriddb.com/grid/nsfw.png',nsfw:true},{id:3,url:'https://cdn2.steamgriddb.com/grid/joke.png',humor:true}];};
 for(const [kind,category,dimensions] of [['cover','grids','600x900'],['hero','heroes',null],['logo','logos',null],['icon','icons',null],['wide','grids','460x215,920x430']]){
  const result=await p.artwork({sgdbId:999},kind,2);assert.equal(result.length,1);assert.ok(endpoint.startsWith(category+'/game/999?'));assert.ok(endpoint.includes('page=2'));if(dimensions)assert.ok(endpoint.includes('dimensions='+dimensions));else assert.ok(!endpoint.includes('dimensions='));assert.equal(result[0].author,'Artist');
 }
 await p.artwork({sgdbId:999},'cover',100);assert.ok(endpoint.endsWith('page=20'));
});

test('Artwork search/matching and five selections are game-bound, pinned and separate from game identity',async t=>{
 const dir=temp(t),port=48996;
 const games=['a','b'].map(id=>({id,uuid:crypto.randomUUID(),title:'Original '+id,profile:'pc',platformName:'PC (Microsoft Windows)',path:path.join(dir,id+'.exe'),demo:true,external:true,art:{},bindings:{},metadata:{summary:'Keep this description'},metadataSteamAppId:620,achievementSettings:{provider:'steam',steamAppId:620}}));
 fs.writeFileSync(path.join(dir,'games.json'),JSON.stringify({version:1,games}));
 fs.writeFileSync(path.join(dir,'config.json'),JSON.stringify({injectSteam:false,preferences:{autoLookup:false,autoDiscover:false,scanOnStart:false,watchFolders:false}}));
 const app=createApp({dataDir:dir,port,providersFactory:(cfg,data)=>{const p=new Providers(cfg,data,{offline:true});p.sgAvailable=()=>true;p.sg=async endpoint=>{assert.match(endpoint,/^search\/autocomplete\//);return [{id:999,name:'Chosen artwork edition',release_date:1600000000}];};p.artwork=async(g,kind)=>[{id:kind,url:'https://cdn2.steamgriddb.com/'+kind+'/fixture.png',preview:'https://cdn2.steamgriddb.com/'+kind+'/fixture.png',author:'Fixture artist'}];p.image=async url=>{const name=crypto.createHash('sha256').update(url).digest('hex').slice(0,24)+'.png';fs.mkdirSync(path.join(data,'art'),{recursive:true});fs.writeFileSync(path.join(data,'art',name),Buffer.from([137,80,78,71,13,10,26,10,0]));return name;};return p;}});
 await new Promise(r=>app.server.listen(port,'127.0.0.1',r));
 t.after(async()=>{app.server.closeAllConnections();await new Promise(r=>app.server.close(r));});
 const config=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8'));
 const call=async(route,body,status=200,token=config.adminToken)=>{const res=await fetch('http://127.0.0.1:'+port+'/api/'+route,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',Connection:'close'},body:JSON.stringify(body)});const data=await res.json();assert.equal(res.status,status,JSON.stringify(data));return data;};
 const found=await call('art-game-search',{id:'a',query:'Chosen edition'});assert.equal(found.items[0].name,'Chosen artwork edition');
 await call('art-game-match',{id:'b',choice:found.items[0].choice},400);
 await call('art-game-match',{id:'a',choice:'unreviewed'},400);
 await call('art-game-match',{id:'a',choice:found.items[0].choice},403,config.readToken);
 assert.equal((await call('art-game-match',{id:'a',choice:found.items[0].choice})).sgdbId,999);
 const selections={};for(const kind of ['cover','hero','logo','icon','wide'])selections[kind]=(await call('art-list',{id:'a',kind,page:0})).items[0].choice;
 await call('art-save',{id:'b',selections:{cover:selections.cover}},400);
 await call('art-save',{id:'a',selections:{cover:selections.hero}},400);
 await call('art-save',{id:'a',selections});
 const saved=JSON.parse(fs.readFileSync(path.join(dir,'games.json'),'utf8')).games,game=saved.find(g=>g.id==='a');
 assert.equal(game.sgdbId,999);assert.equal(game.title,'Original a');assert.equal(game.metadataSteamAppId,620);assert.deepEqual(game.achievementSettings,{provider:'steam',steamAppId:620});assert.equal(game.metadata.summary,'Keep this description');
 for(const kind of ['cover','hero','logo','icon','wide']){assert.ok(game.art[kind].endsWith('.png'));assert.equal(game.artPinned[kind],true);}
 assert.deepEqual(saved.find(g=>g.id==='b').art,{});
});

/* Ceptyka modification: all application text resolves to English, independent of OS language. */
(function(root){
'use strict';
const messages=typeof document==='undefined'?require('./catalog.cjs'):root.TaigaMessages;
const sources=typeof document==='undefined'?messages.__sources:root.TaigaMessageSources;
const languages=Object.freeze([Object.freeze({id:'en',name:'English',flag:'🇺🇸'})]);
const lookup=new Map(Object.entries(sources||{}));
const escapeRe=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const templates=Object.entries(sources||{}).filter(([source])=>/\{\w+\}/.test(source)).map(([source,key])=>{
 const names=[];
 const re=new RegExp('^'+source.split(/(\{\w+\})/).map(part=>{
  const m=part.match(/^\{(\w+)\}$/);if(m){names.push(m[1]);return '([\\s\\S]+?)';}return escapeRe(part);
 }).join('')+'$');
 return {key,re,names,fixed:source.replace(/\{\w+\}/g,'').length};
}).filter(t=>t.fixed>=4).sort((a,b)=>b.fixed-a.fixed);
function create(){
 const api={language:'en',setLanguage(){},t(key,params={}){
  return String(messages[key]?.en||key).replace(/\{([\w]+)\}/g,(whole,name)=>params[name]===undefined?whole:String(params[name]));
 },text(value){
  const text=String(value??'');if(!text.trim())return text;
  const whole=translate(text,0);if(whole!==null)return whole;
  return text.split(/(?<=[.!?:])\s+(?=[A-ZÀ-Ú"“(])/).map(part=>translate(part,0)??part).join(' ');
 }};
 function translate(text,depth){
  const trimmed=text.trim();if(!trimmed)return text;
  const key=lookup.get(trimmed);if(key)return text.replace(trimmed,api.t(key));
  if(depth>2||trimmed.length>600)return null;
  for(const t of templates){const m=trimmed.match(t.re);if(!m)continue;const params={};t.names.forEach((name,i)=>params[name]=translate(m[i+1],depth+1)??m[i+1]);return text.replace(trimmed,api.t(t.key,params));}
  return null;
 }
 return api;
}
const api={create,languages};if(typeof document==='undefined')module.exports=api;else root.TaigaLocales=api;
})(globalThis);

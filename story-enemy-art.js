/* Dedicated world 11–20 sprites. Source sprites face right; enemy CSS mirrors them. */
(()=>{
 'use strict';
 const art=window.JQArt,previous=art.actor,version=window.JQ_VER||'2026-11-29-0001';
 const assets=Object.fromEntries(Array.from({length:10},(_,n)=>Array.from({length:5},(_,i)=>{
  const key=`s${n+11}-${i}`,root=`img/story-enemies-v1/${key}`;
  return [key,{body:`${root}.png?v=${version}`,face:`${root}-face.png?v=${version}`,arm:'',hand:[0,1,2].map(h=>art.handIcon(h)),generated:true}];
 })).flat());
 art.actor=(kind,key)=>kind==='e'&&assets[key]?assets[key]:previous(kind,key);
 const pending=new Map();
 function load(src){if(!pending.has(src))pending.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=async()=>{try{if(im.decode)await im.decode();resolve(im);}catch(e){reject(e);}};im.onerror=()=>{pending.delete(src);reject(new Error('敵画像を読み込めませんでした: '+src));};im.src=src;}));return pending.get(src);}
 async function readyFor(keys){await Promise.all([...new Set(keys)].flatMap(k=>assets[k]?[load(assets[k].body),load(assets[k].face)]:[]));}
 window.JQStoryEnemyArt={assets,readyFor};
})();

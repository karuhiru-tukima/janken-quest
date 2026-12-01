/* Visible body bounds determine size and spacing, including transparent margins. */
(()=>{
 'use strict';
 function plan(width,preferred,actors){
  const inset=Math.max(10,Math.min(24,width*.035));
  // Keep the opposing teams apart. Two enemies share their own smaller gap.
  const gaps=actors.slice(1).map((_,i)=>i===0?Math.max(28,Math.min(110,width*.10)):Math.max(12,Math.min(28,width*.04)));
  const gapTotal=gaps.reduce((n,x)=>n+x,0),weights=actors.map(a=>a.width*a.scale),available=Math.max(1,width-inset*2-gapTotal);
  const zoom=Math.min(preferred,available/weights.reduce((n,x)=>n+x,0));
  const used=weights.reduce((n,x)=>n+x*zoom,0)+gapTotal;
  // Spread spare room between teams instead of clustering all actors centrally.
  if(gaps.length)gaps[0]+=Math.max(0,width-inset*2-used);
  let x=inset;
  return actors.map((a,i)=>{const w=weights[i]*zoom,result={center:x+w/2,width:w,scale:a.scale,zoom};x+=w+(gaps[i]||0);return result;});
 }
 const bounds=new Map(),watching=new WeakSet();
 function pixels(image){
  const key=image.currentSrc||image.src;if(bounds.has(key))return bounds.get(key);
  if(!image.complete||!image.naturalWidth)return null;
  try{const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=0,b=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>=224){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);}if(r<=l||b<=t)return null;const box={l:l/c.width,r:r/c.width,t:t/c.height,b:b/c.height};bounds.set(key,box);return box;}catch{return null;}
 }
 function apply(stage,player,enemies,battle){
  stage.classList.toggle('battle-pair',battle.slots.length===2);if(!player||stage.clientWidth<=0)return;
  const actors=[player,...enemies.slice(0,battle.slots.length)];
  const metrics=actors.map(a=>{if(!a)return{width:120,height:145,center:42,foot:0};const im=a.querySelector('.spr'),style=getComputedStyle(im),w=parseFloat(style.width)||128,h=parseFloat(style.height)||160,box=pixels(im)||{l:.05,r:.95,t:.04,b:.97};
   if(!im.complete&&!watching.has(im)){watching.add(im);im.addEventListener('load',()=>{watching.delete(im);if(player.isConnected)apply(stage,player,enemies,battle);},{once:true});}
   const rawCenter=(parseFloat(style.left)||0)+w*(box.l+box.r)/2;return{width:w*(box.r-box.l),height:h*(box.b-box.t),center:a.classList.contains('e')?a.offsetWidth-rawCenter:rawCenter,foot:-(parseFloat(style.bottom)||0)-h*(1-box.b)};
  });
  const target=metrics[0].height,spec=metrics.map((m,i)=>({width:m.width,scale:i?target/m.height*(battle.slots[i-1]?.boss?1.15:1.03):1}));
  const heightCap=stage.clientHeight*.82/Math.max(...metrics.map((m,i)=>m.height*spec[i].scale)),preferred=Math.min(parseFloat(getComputedStyle(stage).getPropertyValue('--zs'))||1,heightCap),positions=plan(stage.clientWidth,preferred,spec);
  positions.forEach((p,i)=>{const a=actors[i];if(!a)return;const origin=a.offsetWidth/2;a.style.setProperty('--zs',p.zoom);a.style.setProperty('--s',p.scale);a._s=p.scale;a.dataset.bodyHeight=(metrics[i].height*p.scale*p.zoom).toFixed(2);a.dataset.bodyWidth=(metrics[i].width*p.scale*p.zoom).toFixed(2);a.style.left=(p.center-origin-(metrics[i].center-origin)*p.scale*p.zoom)+'px';a.style.right='auto';a.style.bottom=(stage.clientHeight*.1+metrics[i].foot*p.scale*p.zoom)+'px';});
 }
 window.JQBattleLayout={plan,apply};
})();

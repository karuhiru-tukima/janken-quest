/* A separate, darker journey through the regular stages. */
(() => {
  'use strict';
  function create(worlds,templates){
    const keys=worlds.flatMap(w=>w.stages.map((_,i)=>w.no+'-'+(i+1))),valid=new Set(keys);
    const clean=list=>[...new Set(Array.isArray(list)?list:[])].filter(k=>valid.has(k));
    const mode=value=>value==='dark'?'dark':'normal';
    const cleared=(state,route=state.stageMode)=>mode(route)==='dark'?(state.darkCleared??=[]):state.cleared;
    const label=route=>mode(route)==='dark'?'裏':'通常';
    const titleNames={normal:'光の世界の踏破者',dark:'闇を越えし者'};
    const all=(state,route)=>keys.every(k=>(cleared(state,route)||[]).includes(k));
    const titles=state=>['normal','dark'].filter(r=>all(state,r)).map(r=>titleNames[r]);
    const unlocked=(state,w,i,route=state.stageMode)=>{
      const key=w+'-'+(i+1),index=keys.indexOf(key);if(index<0)return false;if(state.unlockAll)return true;
      const done=cleared(state,route);if(mode(route)==='dark')return state.cleared.includes(w+'-'+worlds[w-1].stages.length)&&(i===0||done.includes(w+'-'+i));return index===0||done.includes(keys[index-1]);
    };
    const world=(no,route)=>{
      const base=worlds[no-1];if(!base||mode(route)!=='dark')return base;
      return {...base,name:'影の'+base.name,sky:['#160e2b','#2d193b','#4a2646'],stages:base.stages.map(list=>list.map(([tk,hits,attack])=>[tk,hits*(templates[tk].boss?1.5:1.35),(attack??base.atk)*(templates[tk].boss?1.25:1.2)]))};
    };
    const enemy=(tk,route)=>{
      const base=templates[tk];if(!base||mode(route)!=='dark')return base;
      const ai={...base.ai};
      if(ai.t==='bias'){ai.w=[ai.w[2],ai.w[0],ai.w[1]];}
      else if(ai.t==='cycle')ai.d=ai.d===1?2:1;
      const hint=ai.t==='bias'?['グーが多い','チョキが多い','パーが多い'][ai.w.indexOf(Math.max(...ai.w))]:ai.t==='cycle'?'通常とは逆順に手を回す':base.hint;
      return {...base,ai,name:(base.name.startsWith('影の')?'堕ちた':'影の')+base.name,hint,abil:[...new Set([...(base.abil||[]),'qcharge'])],dark:true};
    };
    function complete(state,w,i,route){const done=cleared(state,route),key=w+'-'+(i+1);if(!valid.has(key))return false;if(done.includes(key))return false;done.push(key);return true;}
    return {keys,clean,mode,label,cleared,unlocked,world,enemy,complete,all,titles,titleNames};
  }
  window.JQDarkRoute={create};
})();

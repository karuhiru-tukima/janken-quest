/* Shared character rules for regular stages, duels and co-op. */
(() => {
  'use strict';
  const round=n=>Math.round(n*100)/100;
  const characters=[
    {id:19,name:'アキナ',title:'ツケの算盤',glyph:'算',color:'#e6b65b',ab:'<b>後払い</b>：負けのダメージは半分をすぐに受け、残りは<b>次のターンの終わり</b>に受ける。次のターンに勝てば、その支払いは帳消し。連続で負けたら前の分を払い、新しい分だけ持ち越す。後払い分でも倒れる。'},
    {id:20,name:'イタチ',title:'掠め取る指',glyph:'盗',color:'#88bc9d',ab:'<b>チョキで勝つ</b>と敵の連勝数を奪い、自分の連勝に足す。敵の身構えも奪い、次に受けるダメージを半減。対戦では相手のアルカナの盾も奪う。'},
    {id:21,name:'ヤマセ',title:'仕掛けの掌',glyph:'罠',color:'#b9a17c',ab:'<b>パーで負ける</b>と、その相手へわなを置く。以後その相手が<b>チョキ</b>を出すと、勝敗に関係なく<b>基礎攻撃力ぶん</b>の反撃。わなは1つだけで、新しく置くと更新する。'},
    {id:22,name:'サイ',title:'天運の賽',glyph:'賽',color:'#bd9ae0',ab:'<b>ギャンブルハンド</b>：当たりの手で勝つとダメージ<b>2倍</b>、はずれの手なら<b>0.5倍</b>。当たりとはずれは重ならず、ステージ開始時と勝ったターンの終わりに変わる。'},
  ];
  const home={19:['お代は、あとでいいよ','勝てば帳消し！','損して得とれ、ってね'],20:['その勢い、いただき！','チョキで、すっと抜き取る','ぼくの手は早いよ'],21:['足元には、気をつけて','同じ手は、二度通じない','待つのも、狩りのうち'],22:['さあ、どれが当たりかな','運も実力のうちさ','外れても、次がある']};
  const entry={19:'お代は、勝ってからでいいよ！',20:'お宝のにおいがする！',21:'獲物は、もう網の中',22:'さあ、運試しといこうか'};
  const stamps={19:{hello:'よろしくね！いい取引にしよう',thanks:'ありがとう！またごひいきに',next:'次は{h}でいくよ！'},20:{hello:'よろしく！手加減はなしだよ',thanks:'ありがと！いい勝負だった',next:'次は{h}だよ、ほんとだって！'},21:{hello:'よろしく。じっくりいこう',thanks:'ありがとう。いい狩りだった',next:'次は{h}を出す'},22:{hello:'よろしく。さあ、賭けようか',thanks:'ありがとう。楽しい勝負だった',next:'次は{h}に賭ける'}};
  function shuffle(f,rng=Math.random){
    const pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]],x=f.extra;
    const candidates=pairs.filter(([hit,miss])=>!x.luck||hit!==x.luck.hit&&miss!==x.luck.miss);
    const [hit,miss]=candidates[Math.min(candidates.length-1,Math.floor(rng()*candidates.length))];x.luck={hit,miss};
  }
  function init(f,ch=f.ch,rng=Math.random){
    if(!f.extra)f.extra={char:ch,debts:[],guard:false,trap:null};
    if(ch===22&&!f.extra.luck)shuffle(f,rng);
    return f.extra;
  }
  const is=(f,ch)=>f?.extra?.char===ch;
  function begin(f,ch,turn,rng){init(f,ch,rng);return {turn,trap:f.extra.trap};}
  function incoming(f,damage,turn,loss=true,pierce=false){
    let dmg=round(Math.max(0,damage)),deferred=0,guarded=false;
    if(dmg>0&&f.extra?.guard&&!pierce){f.extra.guard=false;dmg=round(dmg*.5);guarded=true;}
    if(loss&&is(f,19)&&dmg>0){const now=round(dmg*.5);deferred=round(dmg-now);dmg=now;f.extra.debts.push({amount:deferred,due:turn+1});}
    return {dmg,deferred,guarded};
  }
  function steal(f,enemy){
    if(!is(f,20))return {streak:0,guard:false,shield:0};
    const streak=Math.max(0,enemy.streak||0);enemy.streak=0;f.streak=(f.streak||0)+streak;
    const guard=!!(enemy.shield||enemy.extra?.guard);enemy.shield=false;if(enemy.extra)enemy.extra.guard=false;if(guard)f.extra.guard=true;
    const shield=Math.max(0,enemy.ms?.shd||0);if(shield){enemy.ms.shd=0;f.ms??={};f.ms.shd=round((f.ms.shd||0)+shield);}
    return {streak,guard,shield};
  }
  const multiplier=(f,h)=>is(f,22)?h===f.extra.luck.hit?2:h===f.extra.luck.miss?.5:1:1;
  function arm(f,h,result,target,turn){if(is(f,21)&&h===2&&result==='lose')f.extra.trap={target,hand:1,setTurn:turn};}
  function trigger(f,snapshot,opponentHand,target){
    const trap=snapshot?.trap;
    if(!trap||trap.setTurn>=snapshot.turn||trap.target!==target||trap.hand!==opponentHand)return 0;
    if(f.extra.trap===trap)f.extra.trap=null;
    return round(Math.max(0,f.atk||0));
  }
  function end(f,snapshot,won,rng=Math.random){
    if(!f.extra)return {paid:0,cancelled:0};
    const due=f.extra.debts.filter(d=>d.due<=snapshot.turn),total=round(due.reduce((sum,d)=>sum+d.amount,0));
    f.extra.debts=f.extra.debts.filter(d=>d.due>snapshot.turn);
    const paid=!won&&f.hp>0?Math.min(f.hp,total):0;
    if(paid)f.hp=round(Math.max(0,f.hp-paid));
    if(won&&is(f,22))shuffle(f,rng);
    return {paid:round(paid),cancelled:won?total:0};
  }
  function status(f,names=['グー','チョキ','パー']){
    const x=f.extra;if(!x)return [];
    const out=[];const debt=round(x.debts.reduce((sum,d)=>sum+d.amount,0));
    if(debt)out.push('後払い '+debt+'（翌ターンに勝てば帳消し）');
    if(x.guard)out.push('盗んだ身構え：次のダメージ半減');
    if(x.trap)out.push('わな：相手のチョキで発動');
    if(x.luck)out.push('当たり：'+names[x.luck.hit]+' ×2 ／ はずれ：'+names[x.luck.miss]+' ×0.5');
    return out;
  }
  window.JQExtraCharacters={characters,home,entry,stamps,init,begin,incoming,steal,multiplier,arm,trigger,end,status,shuffle};
})();

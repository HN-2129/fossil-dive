(()=>{
  'use strict';
  const R=window.BrawlRoster;
  const habitats=['海','陸','水辺'];
  const scenes={
    precambrian:['arena-pre-sea','arena-pre-sea','arena-pre-sea'],
    paleozoic:['arena-paleo-sea','arena-paleo-land','arena-paleo-shore'],
    mesozoic:['arena-meso-sea','arena-meso-land','arena-paleo-shore'],
    cenozoic:['arena-ceno-sea','arena-ceno-land','arena-ceno-sea']
  };
  function random(seed){
    let x=seed>>>0;
    return ()=>{x=(x+0x6d2b79f5)>>>0;let n=Math.imul(x^(x>>>15),1|x);n^=n+Math.imul(n^(n>>>7),61|n);return ((n^(n>>>14))>>>0)/4294967296;};
  }
  function shuffled(list,r){
    const result=[...list];for(let i=result.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
  }
  const fieldCache=new Map();
  function field(key){
    if(fieldCache.has(key))return fieldCache.get(key);
    const [code,habitat]=key.split(':'),period=code==='devonian-post'?'devonian':code,p=R.periods[period],h=habitats.indexOf(habitat);
    if(!p||h<0)throw Error('不明な地層です。');
    const devonLabel=period==='devonian'?(code==='devonian-post'?'（F-F後）':'（F-F前）'):'';
    const f={key,period,eraKey:p.eraKey,periodName:p.name,era:R.eras[p.eraKey].name,habitat,name:p.name+devonLabel+'・'+habitat,clue:p.clue,art:scenes[p.eraKey][h]};
    fieldCache.set(key,f);return f;
  }
  function drawField(r){
    const firstPeriod=R.timeline[Math.floor(r()*R.timeline.length)].id;
    return (firstPeriod==='devonian'&&r()<.5?'devonian-post':firstPeriod)+':'+habitats[Math.floor(r()*habitats.length)];
  }
  function draft(seed,{count=window.BrawlRules.DEFAULTS.draftSize}={}){
    if(!Number.isInteger(count)||count<3||count>Object.keys(R.cards).length)throw RangeError('ドラフトの候補数が範囲外です。');
    const r=random(seed^0xbc19ce27);
    const first=drawField(r);
    return {pool:shuffled(Object.keys(R.cards),r).slice(0,count),field:first};
  }
  function suddenDraft(seed){
    const r=random(seed^0xd3575ea7), field=drawField(r), ids=Object.keys(R.cards);
    // Both players draw from the full roster. Their offers can overlap.
    const pools=[shuffled(ids,r).slice(0,3),shuffled(ids,r).slice(0,3)];
    return {pools,field};
  }
  function autoPick(draft,style,seed){
    // Choose three distinct fossils from the CPU’s own draw.
    return shuffled(draft.pool,random(seed^0x923f44)).slice(0,3);
  }
  function withLead(team,id){
    if(!team.includes(id))throw RangeError('チームから先発を選んでください。');
    return [id,...team.filter(card=>card!==id)];
  }
  function historyRound(game){
    const log=game.log||[],last=game.last;
    const events=last&&last.turn!==log.at(-1)?.turn?[...log,last]:log;
    const teams=game.teams.map((team,side)=>{
      const seen=window.BrawlDuel.revealedSlots(game,side);
      return team.map((id,slot)=>seen[slot]?id:null);
    });
    return {round:game.suddenRound||0,teams,events,rules:game.rules};
  }
  function asset(name){return window.FOSSIL_ASSETS?.[name]||'art/'+name+'.webp';}
  window.BrawlSetup=Object.freeze({draft,suddenDraft,field,autoPick,withLead,historyRound,asset,habitats});
})();

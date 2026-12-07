(()=>{
  'use strict';
  const R=window.BrawlRoster,D=window.BrawlDuel,S=window.BrawlSetup;
  const sizes={small:'小型',medium:'中型',large:'大型'};
  const stances={normal:'通常',rush:'猛攻',guard:'守る'};
  const boundaryNames={OS:'O-S',FF:'F-F',PT:'P-T',TJ:'T-J',KPg:'K-Pg'};
  const img=id=>'<img alt="" draggable="false" data-portrait="'+id+'" src="'+S.asset('fighter-'+id)+'">';
  const bg=art=>'background-image:url('+S.asset(art)+')';
  const briefEra=c=>c.livedEras.map(k=>R.eras[k].name).join('・')||'年代未特定';
  function timeText(c){
    const periods=R.timeline.filter(p=>c.periods.includes(p.id));
    if(!periods.length)return '年代未特定';
    const ranges=[];
    for(const p of periods){
      const last=ranges.at(-1);
      if(last&&p.order===last.at(-1).order+1)last.push(p);
      else ranges.push([p]);
    }
    return ranges.map(run=>run.length===1?run[0].name:run[0].name+'～'+run.at(-1).name).join('・');
  }
  const selectionPrompts={
    team:'ランダムな6枚から好きな3体を選び、「チームを確定」を押そう。本戦は相手の3体を先に倒せば勝ち。',
    lead:'最初の地層を見て、先発を1体選ぼう。カードの「＋」は今の地層で増える攻撃力。'
  };
  function draft(root,d,selected,{confirm,cancel,choose,waiting=false,message='',showPrompt=true}){
    const field=choose?S.field(d.field):null;
    const footer='<div class="draft-bottom"><span id="draft-count" aria-live="polite"></span><button class="action" id="confirm-team" disabled>'+(choose?'先発を確定':'チームを確定')+'</button></div>';
    root.innerHTML='<section class="draft-screen"><div class="draft-head"><h2>'+(choose?'先発を選ぶ':'3体を選ぶ')+'</h2><button id="back-draft" class="subbtn">'+(choose?'対戦を終了':'戻る')+'</button></div>'+
      (showPrompt&&!waiting?'<p class="practice-prompt">'+(choose?selectionPrompts.lead:selectionPrompts.team)+'</p>':'')+
      (field?'<div class="sudden-field opener-field">'+scenery(field)+'<small>▼ 初期地層</small><b>'+field.name+'</b></div>':'')+
      '<div class="draft-chrono-head"><b>生息期間</b><span class="draft-target-key"><span class="destination-star" aria-hidden="true">★</span> 地層変更先</span><span class="draft-scope" aria-live="polite"></span><span class="draft-direction">古い → 新しい</span><button type="button" class="draft-unzoom" hidden>全時代に戻る</button></div>'+
      '<div class="draft-axes"></div><div class="draft-grid"></div>'+footer+'<p id="net-status" class="warning" role="status"></p></section>';
    root.querySelector('#net-status').textContent=message||(choose&&waiting?'相手の選択を待っています。':'');
    root.querySelector('#back-draft').onclick=cancel;
    const grid=root.querySelector('.draft-grid'), detail=window.BrawlCollection.specimenDialog();
    root.querySelector('.draft-screen').append(detail.element);
    const grouped=Object.keys(R.eras).map(id=>({id,name:R.eras[id].name,units:R.timeline.filter(p=>p.eraKey===id)}));
    const axes=root.querySelector('.draft-axes'),back=root.querySelector('.draft-unzoom');
    function showRange(eraId){
      const group=grouped.find(g=>g.id===eraId),mode=group?'zoom':'overview';
      root.querySelector('.draft-screen').dataset.scale=mode;
      root.querySelector('.draft-scope').textContent=group?group.name+'の'+group.units[0].rank:'';
      back.hidden=!group;
      root.querySelector('.draft-direction').textContent=group?'古い → 新しい':'時代を押して拡大';
      function currentAt(index,count){
        if(index<0)return '';
        return ' aria-current="true" style="--current-at:'+((index+.5)*100/count)+'%"';
      }
      const eras=grouped.map(g=>{
        const current=g.units.findIndex(p=>p.id===field?.period);
        return '<button type="button" class="draft-era-'+g.id+'" data-draft-era="'+g.id+'" aria-expanded="'+(g===group)+'" aria-label="'+g.name+'の'+g.units[0].rank+'を表示"'+currentAt(current,g.units.length)+'>'+g.name+'</button>';
      }).join('');
      const periods=group?'<div class="draft-ticks draft-zoom-units draft-era-'+group.id+'">'+group.units.map(p=>'<span class="draft-unit-tick"'+currentAt(p.id===field?.period?0:-1,1)+'><span>'+p.name+'</span></span>').join('')+'</div>':'';
      const axis='<div class="draft-axis" style="--unit-count:'+(group?group.units.length:4)+'"><div class="draft-ticks draft-overview">'+eras+'</div>'+periods+'</div>';
      axes.innerHTML=axis+axis;
      axes.querySelectorAll('[data-draft-era]').forEach((btn,i)=>btn.onclick=()=>{
        showRange(btn.dataset.draftEra===eraId?'':btn.dataset.draftEra);
        axes.querySelectorAll('[data-draft-era]')[i].focus({preventScroll:true});
      });
      back.onclick=()=>{showRange('');axes.querySelector('[data-draft-era="'+eraId+'"]').focus({preventScroll:true});};
      for(const row of grid.querySelectorAll('.draft-card')){
        const c=R.cards[row.dataset.id],track=row.querySelector('.draft-track');
        track.style.setProperty('--unit-count',group?group.units.length:4);
        const phase=c.shiftTarget.periodKey,target=phase==='devonian-post'?'devonian':phase;
        track.innerHTML=(group?[group]:grouped).map(g=>'<span class="draft-track-era draft-era-'+g.id+'">'+g.units.map(p=>{
          const marker=p.id===target?'<span class="draft-target-pin" data-target-phase="'+phase+'">★</span>':'';
          return '<span data-unit="'+p.id+'" class="'+(c.periods.includes(p.id)?'lived':'')+(p.id===field?.period?' current-period':'')+'">'+marker+'</span>';
        }).join('')+'</span>').join('');
      }
    }
    function update(){
      for(const b of grid.querySelectorAll('.draft-card')){
        const position=selected.indexOf(b.dataset.id);
        b.setAttribute('aria-pressed',String(position>=0));
        b.querySelector('i').textContent=position>=0?'✓':'';
        b.disabled=choose?waiting:(position<0 && selected.length===3);
      }
      const count=root.querySelector('#draft-count');
      count.textContent=choose?(selected.length?R.cards[selected[0]].name:''):selected.length+' / 3';
      root.querySelector('#confirm-team').disabled=waiting||selected.length!==(choose?1:3);
    }
    for(const id of d.pool){
      const c=R.cards[id],entry=document.createElement('div'),b=document.createElement('button');
      entry.className='draft-entry';b.type='button';b.className='draft-card';b.dataset.id=id;
      const size=sizeOf(c),habitats=c.environments.join('・'),target=c.shiftTarget;
      const destination=field?S.field(D.homeField(id,field.key)).name:target.periodKey?S.field(target.periodKey+':'+target.habitat).name:'年代維持・'+target.habitat;
      b.classList.toggle('short-range',Boolean(D.timeBonusFor(id)));
      const bonus=field?D.affinity(id,field.key).bonus:0;
      b.classList.toggle('opener-fit',bonus>0);
      const bonusLabel=field?(bonus?chip(id,field.key):'<small>地層＋0</small>'):'';
      b.innerHTML='<div class="draft-pic" data-size="'+size.tier+'">'+img(id)+'<i></i></div><div class="draft-info"><div class="draft-id"><strong>'+c.name+'</strong>'+bonusLabel+'</div>'+ 
        '<div class="draft-meta">'+fossilMarks(c,{kindName:true})+'<small class="draft-destination"><span class="destination-star" aria-hidden="true">★</span> '+destination+'</small></div>'+
        '<span class="draft-track" aria-hidden="true"'+(!c.periods.length?' hidden':'')+'></span></div>';
      const traits=Array.from(b.querySelectorAll('.fossil-mark'),mark=>mark.getAttribute('aria-label'));
      if(field)traits.push('地層ボーナス＋'+bonus);
      b.setAttribute('aria-label',[c.name,...traits,timeText(c),'環境 '+habitats,'地層変更先 '+destination,'選択'].join('、'));
      b.onclick=choose?()=>{if(!b.disabled){selected[0]=id;update();}}:()=>{const i=selected.indexOf(id);if(i>=0)selected.splice(i,1);else if(selected.length<3)selected.push(id);update();};
      const info=document.createElement('button');info.type='button';info.className='draft-inspect';
      info.setAttribute('aria-label',c.name+'の詳細');info.setAttribute('aria-haspopup','dialog');
      info.innerHTML='<span aria-hidden="true">i</span>';info.onclick=()=>detail.show(c);
      entry.append(b,info);grid.append(entry);
    }
    const submit=root.querySelector('#confirm-team');
    submit.onclick=()=>{
      if(submit.disabled)return;
      if(choose)choose(selected[0]);else confirm([...selected]);
    };
    showRange('');update();
  }
  const glyphs={
    clock:'<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></g>',
    water:'<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M2 8q3 4 6 0 3 4 6 0 3 4 8 0M2 15q3 4 6 0 3 4 6 0 3 4 8 0"/>',
    hourglass:'<path fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" d="M4 2h16M4 22h16M6 3c0 5 2 6 6 9-4 3-6 4-6 9m12-18c0 5-2 6-6 9 4 3 6 4 6 9"/><path d="m8 18 4-4 4 4z"/>',
    diamond:'<path d="m12 1 2.8 7.8L22 12l-7.2 3.2L12 23l-2.8-7.8L2 12l7.2-3.2z"/>',
    normal:'<path d="m17.5 2.5 4-.5-.5 4L10 17l-3-3zM4 13l7 7-2 2-7-7zM3 21l-1-1 3-4 2 2z"/>',
    rush:'<path d="m3 19 8-16h4L7 19zm8 2 8-16h4l-8 16z"/>',
    guard:'<path d="m12 2 9 4v6c0 4.5-3.2 8-9 11-5.8-3-9-6.5-9-11V6zm0 3.4v14.2c4-2.1 6-4.6 6-7.6V8z"/>',
    shift:'<path d="m13 1 8 6-8 6V9H3V5h10zm-2 10v4h10v4H11v4l-8-6z"/>'
  };
  const glyph=k=>'<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+glyphs[k]+'</svg>';
  function fossilMarks(card,{full=false,kindName=false,iconsOnly=false,rules=window.BrawlRules.DEFAULTS}={}){
    const facies=card.kind==='示相化石',index=card.kind==='示準化石';
    // The index badge uses the representative era; a group's fossil record can span several eras.
    const era=index?R.eras[card.eraKey].name:'';
    const kindLabel=index?'示準化石：'+era:card.kind;
    const kindText=index?(full?kindLabel:(iconsOnly?'':'示準：')+era[0]):full||kindName?card.kind:iconsOnly?'':'示相';
    let kind=facies||index?'<span role="img" class="fossil-mark kind-mark'+(facies?' draft-facies':'')+'" aria-label="'+kindLabel+'">'+glyph(facies?'water':'clock')+(kindText?'<span class="role-text">'+kindText+'</span>':'')+'</span>':'';
    if(card.kind==='印象化石'||card.kind==='置換化石'){
      kind='<span class="fossil-mark preservation-mark" aria-label="'+card.kind+'">'+(iconsOnly?card.kind.slice(0,2):card.kind)+'</span>';
    }
    const extra=D.timeBonusFor(card.id,rules);
    const total=rules.affinityBonus+extra;
    const periodLabel=extra?'得意な時代　'+timeText(card)+' ＋'+total:'';
    const short=extra?'<span role="img" class="fossil-mark short-mark" aria-label="'+periodLabel+'">'+glyph('hourglass')+(iconsOnly?'':'<span>'+(full?periodLabel:kindName?timeText(card)+' ＋'+total:'得意＋'+total)+'</span>')+'</span>':'';
    return kind||short?'<span class="fossil-marks'+(iconsOnly?' mini-marks':'')+'">'+kind+short+'</span>':'';
  }
  const sizeOf=c=>c.displaySize||{tier:c.size,label:sizes[c.size]};
  function rangeMarkup(card){
    return timeText(card).split(/([～・])/).map(t=>t==='～'||t==='・'?t+'<wbr>':'<span class="unit">'+t+'</span>').join('');
  }
  function cardAge(card){
    if(card.kind==='示相化石')return card.kind;
    if(!card.periods.length)return '標本の年代未特定';
    return card.eraLabel;
  }
  function chip(id,field,rules,full=false){
    const fit=D.affinity(id,field,rules);
    if(!fit.bonus)return '';
    const f=S.field(field);
    const text=fit.reason==='period'?f.periodName:fit.reason==='era-environment'?f.era+'・'+f.habitat:f.habitat;
    const label=fit.timeBonus?'得意な時代':'地層ボーナス';
    return '<span class="boost-chip'+(fit.timeBonus?' short-hit':'')+'" aria-label="'+text+'で'+label+'＋'+fit.bonus+'">'+glyph(fit.timeBonus?'hourglass':'diamond')+
      (full?'<span>'+text+'</span>':'')+'<b>+'+fit.bonus+'</b></span>';
  }
  const decisionLabels={damage:'累計ダメージで決着',closestAge:'同点・最後の地層に近い化石の勝ち',equalAge:'年代も同点・抽選で決着',unknownAge:'生息年代を比較できず、抽選で決着',affinity:'地層ボーナスで判定',gauge:'残り地層ゲージで判定',coin:'完全同点・コイントスで決着'};
  function suddenTitle(round){
    return round>1?'サドンデス 第'+round+'戦':'サドンデス';
  }
  function matchTools(animating=false){
    return '<div class="match-tools"><button type="button" class="text-btn" id="battle-history" aria-haspopup="dialog" '+(animating?'disabled':'')+'>履歴</button><button type="button" id="quit" class="text-btn">対戦を終了</button></div>';
  }
  const playerName=s=>'プレイヤー'+(s+1);
  function sideName(s,side,localPlayers){
    return localPlayers?playerName(s):s===side?'自分':'相手';
  }
  function historySlot(id,hp,loss,max,active,stance){
    if(!id)return '<span class="log-slot unknown" role="img" aria-label="未登場">?</span>';
    const name=R.cards[id].name,known=Number.isFinite(hp),before=hp+loss;
    const label=name+'、HP '+(known?before+' → '+hp:'不明')+(stance?'、'+stances[stance]:'')+(active?'、出場中':'');
    const bar=known?'<i class="log-hp"><i style="width:'+hp*100/max+'%"></i><i class="log-loss" style="width:'+loss*100/max+'%"></i></i>':'';
    return '<span class="log-slot'+(active?' active':'')+(hp===0?' down':'')+'" role="img" aria-label="'+label+'">'+img(id)+
      (stance?'<i class="log-stance">'+glyph(stance)+'</i>':'')+'<small>'+ (known?hp:'?')+'</small>'+bar+'</span>';
  }
  function visualRound(round,side,localPlayers){
    const {teams,rules}=round,max=rules.hp;
    const hp=teams.map(team=>team.map(()=>max)),seen=teams.map(team=>team.map((_,i)=>i===0));
    let gauge=teams.map(()=>round.round?rules.gaugeMax:rules.gaugeStart),lastTurn=0;
    const row=(s,e)=>{
      const move=e?.actions[s],who=sideName(s,side,localPlayers);
      const cards=teams[s].map((id,i)=>{
        const acted=e?.contestants[s]===i;
        return historySlot(seen[s][i]?id:null,hp[s][i],acted?e.damage[s]:0,max,(e?.afterActive[s]??0)===i,acted?move.stance:null);
      }).join('');
      const units=Number.isFinite(gauge[s])?gaugePips(gauge[s],rules.gaugeMax):'?';
      const shift=e?.shifts.find(m=>m.side===s);
      return '<span class="log-team"><span class="log-owner"><b>'+who+'</b><span role="img" aria-label="地層ゲージ '+(Number.isFinite(gauge[s])?gauge[s]:'不明')+' / '+rules.gaugeMax+'">'+units+'</span></span>'+
        '<span class="log-slots">'+cards+'</span><span class="log-attempt" aria-label="'+(shift?(shift.applied?'地層変更成功':'地層変更不成立'):'地層変更なし')+'">'+(shift?(shift.applied?'↗':'×'):'—')+'</span></span>';
    };
    const rows=e=>[side,1-side].map(s=>row(s,e)).join('');
    if(!round.events.length)return '<div class="log-opening"><b>先発</b>'+rows(null)+'</div>';
    const game={teams,rules,suddenRound:round.round};
    return round.events.map(e=>{
      if(e.turn!==lastTurn+1){hp.forEach(team=>team.fill(NaN));gauge=[NaN,NaN];}
      lastTurn=e.turn;
      for(const s of [0,1]){
        if(e.hpAfter)hp[s]=e.hpAfter[s].slice();
        else hp[s][e.contestants[s]]-=e.damage[s];
        if(e.revealedAfter)seen[s]=e.revealedAfter[s].slice();
        seen[s][e.contestants[s]]=seen[s][e.afterActive[s]]=true;
        gauge[s]=e.gaugeAfter?.[s]??D.gaugeAfterAction(gauge[s],e.actions[s],e.shifts.length===2,rules,round.round);
      }
      const layer=S.field(e.field),changed=e.fieldBefore!==e.field;
      const mark=changed?'→':e.collision?'×':'＝';
      const desc=changed?'地層変更':e.collision?'地層変更が相殺':'地層はそのまま';
      const route=(changed?S.field(e.fieldBefore).name+' ':'')+'<b class="log-field-mark" aria-label="'+desc+'">'+mark+'</b> '+layer.name;
      return '<details class="log-turn"><summary><span class="log-turn-title"><b>ターン '+e.turn+'</b><span>'+route+'</span></span>'+rows(e)+'</summary>'+turnResult(game,e,side,localPlayers)+'</details>';
    }).reverse().join('');
  }
  function matchHistoryPanel(rounds,side,localPlayers=false){
    if(localPlayers)side=0;
    const sections=rounds.slice().reverse().map(round=>{
      const winner=round.events.at(-1)?.winner;
      const outcome=winner==='draw'?'引き分け':[0,1].includes(winner)?sideName(winner,side,localPlayers)+'の勝利':'';
      const title=round.round?'決勝 第'+round.round+'戦':'本戦';
      return '<section class="history-round"><h3>'+title+(outcome?'　'+outcome:'')+'</h3>'+visualRound(round,side,localPlayers)+'</section>';
    });
    const key='<div class="log-legend"><span><i class="log-loss"></i>減ったHP</span><span>'+gaugePips(2,2)+'地層ゲージ</span><span>↗ 変更　× 不成立</span></div>';
    return '<section class="match-history"><h2>対戦履歴</h2>'+key+'<div class="history-scroll">'+sections.join('')+'</div></section>';
  }
  function localHistory(root,rounds,previous){
    const last=rounds.at(-1),key=(last?.round||0)+'/'+(last?.events.at(-1)?.turn||0);
    if(previous?.dataset.latest===key){root.append(previous);return;}
    const panel=document.createElement('aside');
    panel.className='local-log';panel.dataset.latest=key;panel.setAttribute('aria-label','対戦履歴');
    panel.innerHTML=matchHistoryPanel(rounds,0,true);
    root.append(panel);
  }
  function chooseFossil(root,{round=0,field,pool,selected,leadSelection=[],waiting,message,matchHistory=[],side=0,localPlayers=false},{choose,quit,explain}){
    if(!round){
      draft(root,{field,pool},selected==null?leadSelection:[selected],{choose,cancel:quit,waiting:waiting||selected!=null,message});
      return;
    }
    const place=S.field(field),locked=waiting||selected!=null;
    const candidates=pool.map(id=>{
      const card=R.cards[id],fit=D.affinity(id,field),picked=id===selected;
      const bonus=fit.bonus?chip(id,field,undefined,true):'<span class="sudden-no-bonus">地層＋0</span>';
      const target=S.field(D.homeField(id,field)).name;
      return '<button type="button" class="sudden-card'+(fit.bonus?' field-fit':'')+'" data-candidate="'+id+'" aria-pressed="'+picked+'" '+(locked?'disabled':'')+' aria-label="'+card.name+'を選ぶ、地層ボーナス＋'+fit.bonus+'、地層変更先 '+target+'">'+
        '<span class="sudden-art" data-size="'+sizeOf(card).tier+'">'+img(id)+'</span><strong>'+card.name+'</strong><span class="sudden-bonus">'+bonus+'</span><small class="sudden-home"><span class="destination-star" aria-hidden="true">★</span> '+target+'</small></button>';
    }).join('');
    root.innerHTML='<section class="sudden-select" aria-labelledby="sudden-title"><div class="sudden-head"><h2 id="sudden-title">'+suddenTitle(round)+'</h2>'+matchTools()+'</div>'+
      '<div class="sudden-field" style="'+bg(place.art)+'"><small>決勝の地層</small><b>'+place.name+'</b><span>'+place.era+'</span></div>'+
      '<div class="sudden-prompt"><h3>1体を選ぶ</h3><span>HP '+window.BrawlRules.DEFAULTS.suddenHP+'・最大'+window.BrawlRules.DEFAULTS.suddenMaxTurns+'ターン・ダメージ勝負</span></div>'+'<div class="sudden-grid">'+candidates+'</div>'+
      '<details class="sudden-help"><summary>決勝ルール</summary><p>相手のHPを多く削ると勝ち。同点なら、最後の地層に生息時代が近い化石の勝ち。年代でも決まらなければ抽選。</p><p>地層ゲージは満タンで開始。<span class="destination-star" aria-hidden="true">★</span>はその化石の地層変更先。地層変更後はゲージが1残ります。次のターンに「通常」か「守る」で2に戻ります。地層変更と「守る」は同時に選べません。</p><p>双方が地層変更を選び、片方だけが「通常」なら、その側の変更が通ります。</p><p>絶滅境界を越えると必ず絶滅ショックが起きます。このダメージも得点に含み、変更した側は1ダメージ、相手は2ダメージ。「守る」とショックのダメージも1に抑えられます。</p></details>'+'<p id="net-status" class="warning" role="status"></p></section>';
    root.querySelector('#net-status').textContent=message||(selected!=null?'相手の選択を待っています。':'');
    root.querySelector('#battle-history').onclick=()=>explain(matchHistoryPanel(matchHistory,side,localPlayers));
    root.querySelector('#quit').onclick=quit;
    root.querySelectorAll('[data-candidate]').forEach(button=>button.onclick=()=>{
      if(!button.disabled)choose(button.dataset.candidate);
    });
  }
  const phaseOf=f=>f.key.split(':')[0];
  function scenery(field, previous=false) {
    const animal=R.cards[field.inhabitant];
    const silhouette=animal?'<span class="scene-inhabitant" data-inhabitant="'+animal.id+
      '" data-size="'+sizeOf(animal).tier+'">'+img(animal.id)+'</span>':'';
    return '<div class="scenery'+(previous?' previous-scene':'')+'" aria-hidden="true" data-phase="'+phaseOf(field)+
      '" data-habitat="'+field.habitat+'" style="'+bg(field.art)+'">'+silhouette+'</div>';
  }
  const phases=R.timeline.flatMap(p=>p.id==='devonian'?
    [{...p,phase:'devonian',name:'デボン紀・F-F前'},{...p,phase:'devonian-post',name:'デボン紀・F-F後'}]:[{...p,phase:p.id}]);
  // Put the marker on the exact edge between adjacent field choices. The same
  // battle rule also determines which markers light up on a time jump.
  const edgeByPhase=new Map();
  for(let i=1;i<phases.length;i++){
    const previous=phases[i-1],next=phases[i];
    const [boundary]=D.boundary(previous.phase+':海',next.phase+':海').events;
    if(boundary)edgeByPhase.set(next.phase,{boundary,older:previous.name,younger:next.name});
  }
  function timeline(current,from,to,preview,mine,rival,swapPreview,rules,labels){
    const start=preview?current:from||current,end=preview?to:current;
    const crossed=D.boundary(start.key,end.key).events;
    const tracks=[
      {card:mine,color:'mine',label:swapPreview?'交代予定':labels[0]},
      {card:rival,color:'rival',label:labels[1]}
    ];
    function lifeBands(group){
      return '<span class="range-bands" aria-hidden="true">'+tracks.map(({card,color})=>{
        const cells=group.map(p=>'<span data-age="'+p.phase+'" class="range-cell'+(card.periods.includes(p.id)?' is-lived':'')+'"></span>').join('');
        return '<span class="range-lane range-'+color+(D.timeBonusFor(card.id,rules)?' short-range':'')+'" data-fossil="'+card.id+'">'+cells+'</span>';
      }).join('')+'</span>';
    }
    const key=tracks.map(({card,color,label})=>{
      return '<div class="range-key-item range-'+color+'" data-fossil="'+card.id+'"><span class="range-name"><span class="range-side">'+label+'</span><b>'+card.name+'</b></span>'+
        '<small>'+(card.kind==='示相化石'?'示相化石（年代未特定）':rangeMarkup(card))+'</small></div>';
    }).join('');
    function burst(edge){
      const marked=crossed.includes(edge.boundary),state=marked?(preview?' is-forecast':' is-crossed'):'';
      const name=boundaryNames[edge.boundary],label=name+'境界絶滅　'+edge.older+' → '+edge.younger+(marked?(preview?'　通過予定':'　通過'):'');
      return '<button type="button" class="shock-burst'+state+'" data-boundary="'+edge.boundary+'" aria-label="'+label+'">'+name+'</button>';
    }
    const point=field=>phases.findIndex(p=>p.phase===phaseOf(field))+.5;
    const origin=point(start),destination=point(end),hereAt=point(current);
    function routeSegment(first,count){
      const lo=Math.max(first,Math.min(origin,destination));
      const hi=Math.min(first+count,Math.max(origin,destination));
      if(hi<=lo)return '';
      return '<span class="overview-route" aria-hidden="true" style="left:'+100*(lo-first)/count+'%;width:'+100*(hi-lo)/count+'%;--travel-origin:'+(destination<origin?'right':'left')+'"></span>';
    }
    const currentPointer='<svg class="current-pointer" viewBox="0 0 16 12" aria-hidden="true"><path d="M1.5 1.5h13L8 10.5Z"/></svg>';
    const targetPointer='<svg class="target-pointer" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1 3.2 6.8 7.5 1-5.5 5.4 1.4 7.5-6.6-3.6-6.6 3.6 1.4-7.5L1.3 8.8l7.5-1z"/></svg>';
    const samePhase=preview&&destination===hereAt;
    let overview='',bands='';
    for(const [k,e] of Object.entries(R.eras)){
      const group=phases.filter(p=>p.eraKey===k),first=phases.indexOf(group[0]),last=first+group.length;
      const percent=n=>(n-first)*100/group.length;
      const mark=(at,cls,name,symbol='')=>at>=first&&at<last?'<span class="'+cls+(samePhase?' paired-pointer':'')+'" role="img" aria-label="'+name+'" style="left:'+percent(at)+'%">'+symbol+'</span>':'';
      const otherAt=preview?destination:origin;
      const pins=group.map((p,i)=>{
        const edge=edgeByPhase.get(p.phase);
        return edge?'<span class="shock-pin" data-edge="'+edge.boundary+'" style="left:'+100*i/group.length+'%">'+burst(edge)+'</span>':'';
      }).join('');
      const selectedEra=(preview?to:current).eraKey===k;
      overview+='<div class="overview-era age-'+k+(selectedEra?' zoom-source':'')+'" data-era="'+k+'"><button class="era-title" type="button" data-zoom-era="'+k+'" aria-label="'+e.name+'を拡大">'+e.name+'</button>'+lifeBands(group)+'<div class="overview-rail">'+routeSegment(first,group.length)+mark(hereAt,'map-current','現在地 '+current.name,currentPointer)+
        (preview?mark(otherAt,'map-target','変更先 '+end.name,targetPointer):otherAt!==hereAt?mark(otherAt,'map-other','変更前 '+start.name):'')+'</div>'+pins+'</div>';
      const nodes=group.map((p,i)=>{
        const here=p.phase===phaseOf(current),before=!preview&&from&&p.phase===phaseOf(from)&&!here;
        const target=preview&&p.phase===phaseOf(to);
        const edge=edgeByPhase.get(p.phase);
        return '<span class="age-step'+(here?' is-here':'')+(before?' was-here':'')+(target?' is-next':'')+'" data-phase="'+p.phase+'" '+(here?'aria-current="true"':'')+'>'+routeSegment(first+i,1)+'<i aria-hidden="true">'+(here?currentPointer:'')+(target?targetPointer:'')+'</i><span>'+p.name+'</span>'+lifeBands([p])+
          (edge?'<span class="detail-pin">'+burst(edge)+'</span>':'')+'</span>';
      }).join('');
      bands+='<div class="age-band age-'+k+'"><b>'+e.name+'</b><div>'+nodes+'</div></div>';
    }
    const route=preview?current.name+' → '+to.name:from&&from.key!==current.key?from.name+' → '+current.name:'';
    const quickKey=tracks.map(({color,label})=>'<span class="range-'+color+'"><span class="range-side">'+label+'</span></span>').join('');
    const locationKey='<span class="position-key"><span aria-hidden="true">▼</span>現在地</span>';
    const chart=(route?'<div class="map-route">'+route+'</div>':'')+'<div class="age-overview"><span class="shock-key" aria-label="ビッグファイブ（5回の大量絶滅）">ビッグファイブ</span>'+overview+'</div>';
    return {
      compact:'<section class="time-map" aria-label="地質時代年表"><div class="map-head"><button type="button" id="time-detail" aria-label="地質時代年表を拡大" aria-haspopup="dialog"><b>地質時代年表</b><span>拡大</span></button><span class="quick-key">'+locationKey+quickKey+'</span></div><div class="map-body">'+chart+'</div></section>',
      detail:'<div class="timeline-popup"><h2>地質時代年表 <small>'+locationKey+(preview?'<span class="position-key"><span class="destination-star" aria-hidden="true">★</span>変更先</span>':'')+'</small></h2>'+chart+
        '<div class="map-scroll zoom-window" tabindex="0" aria-label="拡大した時代"><div class="age-track">'+bands+'</div></div>'+
        '<p class="boundary-detail" aria-live="polite"></p><div class="range-key" role="group" aria-label="生息期間"><span class="range-title">生息期間</span>'+key+'</div></div>'
    };
  }
  function positionTimeline(root,field,era){
    const scroller=root.querySelector('.map-scroll');
    const node=era&&era!==field.eraKey?scroller.querySelector('.age-band.age-'+era):scroller.querySelector('[data-phase="'+phaseOf(field)+'"]');
    scroller.scrollLeft+=node.getBoundingClientRect().left-scroller.getBoundingClientRect().left+(node.offsetWidth-scroller.clientWidth)/2;
  }
  function shockSummary(e,side,localPlayers=false){
    return [side,1-side].map(s=>{
      const hpLost=Math.min(e.extinctionDamage[s],Math.max(0,e.damage[s]-e.attackDamage[s]));
      const changed=e.shifts.some(shift=>shift.applied&&shift.side===s);
      return sideName(s,side,localPlayers)+(changed?'（地層変更）':'')+(hpLost?' −'+hpLost:' 0');
    }).join(' ／ ');
  }
  function actionReadout(g,e,actor,side,localPlayers){
    const target=1-actor,move=e.actions[actor].stance,guard=move==='guard';
    const id=g.teams[actor][e.contestants[actor]],name=R.cards[id].name;
    const damage=Math.min(e.damage[target],e.attackDamage[target]);
    const title=sideName(actor,side,localPlayers)+'の'+name+'の'+(move==='normal'?'通常攻撃':stances[move]);
    const parts=[];
    if(!guard){
      parts.push(stances[move]+' '+(g.rules.baseAttack+(move==='rush'?g.rules.rushBonus:0)));
      const fit=D.affinity(id,e.field,g.rules);
      if(fit.bonus)parts.push('地層ボーナス '+fit.bonus);
      if(e.swapped[actor])parts.push('交代で半減');
      if(e.actions[target].stance==='guard')parts.push('守るで軽減');
      if(damage<e.attackDamage[target])parts.push('残りHPまで');
      if(e.hpAfter){
        const before=e.hpAfter[target][e.contestants[target]]+e.damage[target];
        parts.push(R.cards[g.teams[target][e.contestants[target]]].name+' HP '+before+' → '+(before-damage));
      }
    }
    return '<div class="action-readout" data-actor="'+actor+'"><strong>'+title+'</strong>'+
      (guard?'<b class="readout-total">防御</b>':'<b class="readout-total">'+damage+'<small>ダメージ</small></b>')+
      (parts.length?'<small class="readout-parts">'+parts.map(part=>'<span>'+part+'</span>').join('')+'</small>':'')+'</div>';
  }
  function turnResult(g,e,side,localPlayers=false){
    const row=s=>actionReadout(g,e,s,side,localPlayers);
    const special=[];
    if(e.decision)special.push(decisionLabels[e.decision]);
    if(e.collision)special.push('地層変更がぶつかり、'+S.field(e.field).name+'のまま');
    if(e.field!==e.fieldBefore){
      const mover=e.shifts.find(move=>move.applied).side;
      const who=sideName(mover,side,localPlayers);
      special.push(who+(e.prioritySide!=null?'の「通常」が優先':'が地層変更')+'　'+S.field(e.fieldBefore).name+' → '+S.field(e.field).name);
    }
    if(e.boundaries.length)special.push(e.boundaries.map(b=>boundaryNames[b]+'境界絶滅').join('・')+'を通過');
    if(e.extinction)special.push('絶滅ショック　'+shockSummary(e,side,localPlayers));
    for(const s of [side,1-side])if(e.defeated[s])special.push((localPlayers?playerName(s)+'の':'')+R.cards[g.teams[s][e.contestants[s]]].name+'がダウン');
    return '<section class="turn-result" aria-label="このターンの結果">'+row(side)+row(1-side)+
      (special.length?'<b class="event-result">'+special.join(' ／ ')+'</b>':'')+'</section>';
  }
  function hpbar(h,max,name=''){
    return '<span class="hptrack" role="meter" aria-label="'+(name?name+'のHP':'HP')+'" aria-valuemin="0" aria-valuenow="'+h+'" aria-valuemax="'+max+'"><span class="hpfill" style="display:block;width:'+100*h/max+'%"></span></span>';
  }
  function cardHealth(hp,max,name,status){
    return '<span class="card-health"><span class="card-state">'+status+'</span>'+hpbar(hp,max,name)+'<span class="card-hp-number">'+hp+'/'+max+'</span></span>';
  }
  function header(g,s,i,tag,right){
    const h=g.hp[s][i],max=g.maxHP[s][i];
    return '<div class="hpbox '+(right?'right':'')+'"><div class="hpname"><span class="team-tag">'+tag+'</span><b>'+R.cards[g.teams[s][i]].name+'</b></div><div class="hprow">'+hpbar(h,max)+'<small>'+h+'/'+max+'</small></div><span class="life-pips" aria-label="残り'+g.hp[s].filter(h=>h>0).length+'体">'+g.hp[s].map(h=>'<i class="'+(h?'alive':'')+'"></i>').join('')+'</span></div>';
  }
  function gaugePips(value,max){
    return '<span class="gauge-pips" aria-hidden="true">'+Array.from({length:max},(_,i)=>'<i class="'+(i<value?'full':'')+'"></i>').join('')+'</span>';
  }
  function opponentCards(g,side,active){
    const known=D.revealedSlots(g,side),gauge=D.gaugeFor(g,side),max=g.rules.gaugeMax;
    const cards=g.teams[side].map((id,i)=>{
      if(!known[i]||!id)return '';
      const hp=g.hp[side][i],card=R.cards[id];
      const fit=hp>0&&D.affinity(id,g.currentField,g.rules).bonus>0;
      return '<button type="button" class="scouted-card'+(i===active?' is-active':'')+(hp===0?' is-down':'')+(fit?' fit-card':'')+'" data-rival-slot="'+i+'" aria-haspopup="dialog">'+
        '<span class="scouted-name" data-size="'+sizeOf(card).tier+'">'+img(id)+'<b>'+fossilMarks(card,{iconsOnly:true,rules:g.rules})+card.name+'</b></span>'+cardHealth(hp,g.maxHP[side][i],card.name,hp===0?'ダウン':i===active?'出場中':'控え')+'</button>';
    }).join('');
    return '<div class="rival-strip"><div class="rival-gauge'+(gauge===max?' gauge-full':'')+'" aria-label="相手の地層ゲージ '+gauge+'/'+max+'"><span>相手の<wbr><span class="unit">地層ゲージ</span></span><b>'+gaugePips(gauge,max)+'<span>'+gauge+'/'+max+'</span></b></div>'+
      '<div class="rival-roster"><span class="rival-title">判明した相手</span><div class="rival-cards" role="group" aria-label="登場した相手のカード">'+cards+'</div></div></div>';
  }
  function damageSummary(g,side){
    const event=g.last;
    const amount=s=>{
      const card=R.cards[g.teams[s][event.contestants[s]]];
      const loss=event.damage[s];
      return '<span class="damage-recipient"><span>'+(card?.name||'？')+'</span><b>'+(loss?'−'+loss:'0')+'</b></span>';
    };
    return '<div class="damage-summary">'+amount(side)+'<small>T'+event.turn+' 被ダメージ</small>'+amount(1-side)+'</div>';
  }
  function sharedResults(g){
    const event=g.last;
    return '<div class="shared-results">'+[0,1].map(s=>{
      const name=playerName(s),action=event.actions[s],value=D.gaugeFor(g,s);
      const known=D.revealedSlots(g,s);
      const cards=g.teams[s].map((id,i)=>known[i]?'<button type="button" class="shared-fossil" data-card-side="'+s+'" data-rival-slot="'+i+'" aria-label="'+name+'の'+R.cards[id].name+'、HP '+g.hp[s][i]+'">'+img(id)+'<span>'+g.hp[s][i]+'/'+g.maxHP[s][i]+'</span></button>':'').join('');
      const move=(event.swapped[s]?'交代・':'')+(action.shift?'地層変更・':'')+stances[action.stance];
      return '<section class="shared-side" aria-label="'+name+'のターン結果"><div><b>'+move+'</b><span>被ダメージ <b class="turn-loss-amount">'+event.damage[s]+'</b></span></div>'+
        '<div><span class="'+(value===g.rules.gaugeMax?'gauge-full':'')+'">地層ゲージ '+value+'/'+g.rules.gaugeMax+'</span></div><div class="shared-fossils" aria-label="'+name+'の登場済みカード">'+cards+'</div></section>';
    }).join('')+'</div>';
  }
  function fighter(g,s,i,own,f,showReason){
    const c=R.cards[g.teams[s][i]],bonus=chip(c.id,f.key,g.rules,showReason);
    const badge=bonus?'<div class="nameplate">'+bonus+'</div>':'';
    return '<div id="fighter-'+s+'" class="fighter '+(own?'player-fighter':'cpu-fighter')+(bonus?' field-fit':'')+'" data-size="'+sizeOf(c).tier+'"><div class="sprite-shadow"></div><div class="fighter-body"><div class="actor">'+img(c.id)+'</div></div>'+badge+'</div>';
  }
  function bench(g,side,slot,locked,key,easy){
    return '<div class="bench">'+g.teams[side].map((id,i)=>{
      const hp=g.hp[side][i],max=g.maxHP[side][i],selected=slot===i,current=g.active[side]===i,c=R.cards[id];
      const label=!hp?'ダウン':current?'出場中':selected?'交代予定':'控え';
      const fit=hp>0&&D.affinity(id,key,g.rules).bonus;
      return '<button class="benchbtn '+(current?'current ':'')+(selected&&!current?'planned ':'')+(fit?'fit-card':'')+'" data-slot="'+i+'" aria-pressed="'+selected+'" '+(!hp||locked?'disabled':'')+'><span class="bench-art" data-size="'+sizeOf(c).tier+'">'+img(id)+(fit?chip(id,key,g.rules):'')+'</span><span class="bench-copy"><strong>'+fossilMarks(c,{iconsOnly:true,rules:g.rules})+c.name+'</strong>'+(easy?'<span class="bench-age">'+cardAge(c)+'</span>':'')+'</span>'+cardHealth(hp,max,c.name,label)+'</button>';
    }).join('')+'</div>';
  }
  function fieldRoute(from,to,applied){
    return '<span class="field-route"><span><small>'+(applied?'変更前':'現在')+'</small> '+from.name+
      '</span><span aria-hidden="true">→</span><span><small>'+(applied?'変更後':'<span class="destination-star" aria-hidden="true">★</span>変更先')+'</small> '+to.name+'</span></span>';
  }
  function board(root,{game:g,beforeImpact=false,side,slot,shift,locked,over,roomCode,label,wonByLeave,submitted,feedback,animating,rematchPending,matchHistory=[],localPlayers=false,shared=false},{pick,change,act,quit,finish,rematch,explain,next}){
    const other=1-side,r=g.last,f=S.field(g.currentField),shown=(animating||shared)&&r?r.contestants:g.active;
    const ids=shown.map((slot,i)=>g.teams[i][slot]);
    const aliveSlot=g.hp[side][slot]>0?slot:shown[side];
    const cost=g.rules.gaugeCost,gauge=D.gaugeFor(g,side),max=g.rules.gaugeMax;
    const chosen=g.teams[side][aliveSlot],target=S.field(D.homeField(chosen,f.key));
    const preview=shift&&target.key!==f.key,key=shift?target.key:f.key;
    const prev=r&&r.fieldBefore!==r.field?S.field(r.fieldBefore):null;
    const end=wonByLeave??g.winner;
    const advance=D.needsSudden(g)&&wonByLeave==null;
    const winText=advance?'サドンデスへ':end==='draw'?'引き分け！':localPlayers?playerName(end)+'の勝利！':end===side?'あなたの勝利！':'相手の勝利';
    const doubleKO=animating&&!beforeImpact&&advance&&g.hp.every(team=>team.every(h=>h===0));
    const netLabel=feedback||(submitted?'行動を決定。相手の選択を待っています。':'');
    const swapping=slot!==g.active[side];
    const swapPreview=swapping?'交代後　通常 '+D.attackPower(g,side,slot,key,'normal')+'・猛攻 '+D.attackPower(g,side,slot,key,'rush'):'';
    const commands=['normal','rush','guard'].map(k=>{
      const guard=k==='guard',base=g.rules.baseAttack+(k==='rush'?g.rules.rushBonus:0);
      const cooldown=guard&&r?.actions[side].stance==='guard';
      const blockedByShift=guard&&shift;
      const gain=Math.min(g.rules.normalGain,max-gauge+(shift?cost:0));
      let hint=k==='rush'?'地層ゲージ±0':gain?'地層ゲージ＋'+gain:'地層ゲージ満タン';
      if(g.suddenRound&&shift)hint=k==='normal'?'地層ゲージ1・変更優先':'地層ゲージ1';
      if(guard){
        if(blockedByShift)hint='変更中は選べない';
        else if(cooldown)hint='次のターンから';
        else hint='<span>ダメージを1に抑える</span><br><span>'+(gauge<max?'地層ゲージ＋1':'地層ゲージ満タン')+'</span>';
      }
      return '<button class="battle-cmd cmd-'+k+'" data-stance="'+k+'" '+(locked||cooldown||blockedByShift?'disabled':'')+'><span class="cmd-label">'+glyph(k)+'<strong>'+stances[k]+'</strong></span>'+
        (guard?'':'<span class="cmd-damage"><b>'+base+'</b>'+chip(chosen,key,g.rules)+'</span>')+'<small>'+hint+'</small></button>';
    }).join('');
    const easy=g.difficulties[side]==='easy';
    const captions=[side,other].map(s=>{
      const card=R.cards[ids[s]];
      const owner=sideName(s,side,localPlayers);
      const age='<span class="identity-age" aria-label="'+owner+'の生息時代 '+timeText(card)+'">'+rangeMarkup(card)+'</span>';
      const habitat='<span class="habitat-tag" aria-label="'+owner+'の環境 '+card.environments.join('・')+'">'+card.environments.join('・')+'</span>';
      return '<div class="identity" role="group" aria-label="'+owner+'の'+card.name+'"><span class="identity-facts">'+age+habitat+'</span>'+fossilMarks(card,{rules:g.rules})+'</div>';
    }).join('');
    const map=timeline(f,prev,target,preview,R.cards[shared||over||animating?ids[side]:chosen],R.cards[ids[other]],!shared&&!over&&!animating&&aliveSlot!==shown[side],g.rules,[sideName(side,side,localPlayers),sideName(other,side,localPlayers)]);
    const roundLabel='<span>TURN</span><strong>'+String(shared||animating?r.turn:g.turn).padStart(2,'0')+'</strong>';
    const round=r&&!animating?'<button class="round round-detail" id="turn-detail" aria-haspopup="dialog" aria-label="'+(shared?'このターンの内訳':'前ターンの内訳')+'">'+roundLabel+'<small>内訳</small></button>':'<div class="round">'+roundLabel+'</div>';
    const cards=shared||over||g.suddenRound?'':bench(g,side,slot,locked,g.currentField,easy);
    const battleTitle=g.suddenRound?suddenTitle(g.suddenRound)+'　'+(shared||animating?r.turn:g.turn)+' / '+D.turnLimit(g):roomCode?'対戦部屋 '+roomCode:label;
    const damageBoard=g.suddenRound?'<div class="damage-score"><b>'+D.damageScore(g,side)+'</b><span>累計ダメージ</span><b>'+D.damageScore(g,other)+'</b></div>':'';
    const previousLog=localPlayers?root.querySelector('.local-log'):null;
    root.innerHTML='<div class="battle-top"><h2>'+battleTitle+'</h2>'+matchTools(animating)+'</div>'+
      '<section class="arena-frame board2"><div class="scoreboard">'+header(g,side,shown[side],localPlayers?playerName(side):'自分',false)+round+header(g,other,shown[other],localPlayers?playerName(other):roomCode?'相手':'CPU',true)+'</div>'+damageBoard+
      (r&&!beforeImpact&&!shared?damageSummary(g,side):'')+(shared?(beforeImpact?'':sharedResults(g)):opponentCards(g,other,shown[other]))+
      (prev?'<div class="field-change-result">'+fieldRoute(prev,f,true)+'</div>':'')+
      '<div class="arena" id="arena" data-period="'+f.period+'" data-environment="'+f.habitat+'">'+scenery(f)+
      (animating&&prev?scenery(prev,true):'')+
      '<div class="field-label"><div class="field-kicker"><i></i><b>'+f.era+'</b></div><h2><span>'+f.name+'</span></h2></div>'+
      fighter(g,side,shown[side],true,f,animating)+fighter(g,other,shown[other],false,f,animating)+(doubleKO?'<div class="sudden-next" role="status">'+winText+'</div>':over&&!animating?'<div class="callout"><strong>'+winText+'</strong></div>':'')+'</div><div class="fighter-identity">'+captions+'</div></section>'+
      '<div class="strata-team'+(cards?'':' finished')+'">'+map.compact+cards+'</div>'+
      (shared&&(!over||advance)?'<div class="local-reveal"><button class="action" id="local-next" '+(animating?'disabled':'')+'>'+'プレイヤー1 · '+(advance?'決勝の1体を選ぶ':'次のターンへ')+'</button></div>':over?'<div class="end-result">'+(wonByLeave!=null?'相手が退出しました。':r?.decision?decisionLabels[r.decision]:r?.turn>=D.turnLimit(g)&&g.hp.every(row=>row.some(Boolean))?'残りの合計HPで判定。':'')+'<div class="result-actions"><button class="action" id="rematch" '+(locked||rematchPending?'disabled':'')+'>'+(rematchPending?'相手の再戦を待っています':'もう一度対戦')+'</button><button class="subbtn" id="finish">ホームに戻る</button></div></div>':
       '<div class="duel-input"><div class="field-order"><div class="field-resource"><span class="gauge-label'+(gauge===max?' gauge-full':'')+'"><span>地層ゲージ</span><span class="gauge-pips" aria-label="'+gauge+'/'+max+'">'+Array.from({length:max},(_,i)=>'<i class="'+(i<gauge?'full':'')+'"></i>').join('')+'</span></span>'+(swapping?'<small class="swap-preview">'+swapPreview+'</small>':'')+'</div>'+
       '<button id="shift" aria-pressed="'+shift+'" '+(locked||!D.canShift(g,side,aliveSlot)?'disabled':'')+'><b>'+glyph('shift')+'地層変更</b>'+(target.key===f.key?'<small>同じ地層</small>':fieldRoute(f,target,false))+'</button></div>'+
       '<div class="command-grid">'+commands+'</div></div>')+
      '<div id="net-status" class="warning" role="status"></div>';
    if(localPlayers)localHistory(root,matchHistory,previousLog);
    let zoomEra=(preview?target:f).eraKey;
    root.querySelectorAll('[data-rival-slot]').forEach(button=>button.onclick=()=>{
      const card=R.cards[g.teams[Number(button.dataset.cardSide??other)][Number(button.dataset.rivalSlot)]];
      const detail=window.BrawlCollection.specimenDialog();
      root.append(detail.element);
      detail.element.addEventListener('close',()=>detail.element.remove(),{once:true});
      detail.show(card,g.rules);
    });
    function showMap(boundary,era){
      const panel=explain(map.detail);
      const track=panel.querySelector('.map-scroll'),pins=panel.querySelectorAll('[data-boundary]');
      const field=preview?target:f;
      const zoom=key=>{
        zoomEra=key;
        track.dataset.era=key;
        for(const region of [...root.querySelectorAll('.time-map .overview-era'),...panel.querySelectorAll('.overview-era')]){
          region.classList.toggle('zoom-source',region.dataset.era===key);
        }
        panel.querySelectorAll('.age-band').forEach(b=>b.hidden=!b.classList.contains('age-'+key));
        panel.querySelectorAll('[data-zoom-era]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.zoomEra===key)));
        positionTimeline(panel,field,key);
      };
      const showEdge=code=>{
        pins.forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.boundary===code)));
        const line=panel.querySelector('.boundary-detail');
        if(!code){line.textContent='';zoom(era||zoomEra);return;}
        const [phase,edge]=[...edgeByPhase].find(([,e])=>e.boundary===code);
        zoom(phases.find(p=>p.phase===phase).eraKey);
        const interval=code==='FF'?'デボン紀　フラニアン期 → ファメニアン期':edge.older+' → '+edge.younger;
        line.innerHTML='<b>'+boundaryNames[code]+'境界絶滅</b><span>'+interval+'</span>';
        const pin=track.querySelector('[data-boundary="'+code+'"]');
        track.scrollLeft+=pin.getBoundingClientRect().left-track.getBoundingClientRect().left-track.clientWidth/2;
      };
      showEdge(boundary||'');
      pins.forEach(b=>b.onclick=()=>showEdge(b.dataset.boundary));
      panel.querySelectorAll('[data-zoom-era]').forEach(b=>b.onclick=()=>{era=b.dataset.zoomEra;showEdge('');});
    }
    root.querySelector('.time-map').onclick=e=>showMap(e.target.closest('[data-boundary]')?.dataset.boundary,e.target.closest('[data-era]')?.dataset.era);
    if(r&&!animating)root.querySelector('#turn-detail').onclick=()=>explain('<h2>ターン '+r.turn+' の内訳</h2>'+turnResult(g,r,localPlayers?0:side,localPlayers));
    root.querySelector('#battle-history').onclick=()=>explain(matchHistoryPanel(matchHistory,side,localPlayers));
    root.querySelector('#net-status').textContent=netLabel;
    root.querySelector('#quit').onclick=quit;
    if(shared&&(!over||advance)){root.querySelector('#local-next').onclick=next;}
    else if(over){
      const n=(r?.turn||0)*11+g.teams.flat().reduce((v,id)=>v+(id?id.charCodeAt(0):0),0);
      const tip=window.BrawlLearning.noteCard(window.BrawlLearning.fact(n));
      const tag=document.createElement('strong');tag.className='tip-label';tag.textContent='TIPS';tip.prepend(tag);
      root.querySelector('.result-actions').before(tip);
      root.querySelector('#rematch').onclick=rematch;
      root.querySelector('#finish').onclick=finish;
    }else{
      root.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>pick(Number(b.dataset.slot)));
      root.querySelectorAll('[data-stance]').forEach(b=>b.onclick=()=>act(b.dataset.stance));
      root.querySelector('#shift').onclick=change;
    }
  }
  window.BrawlFront={actionReadout,selectionPrompts,draft,chooseFossil,board,localHistory,timeText,sizes,briefEra,boundaryNames,fossilMarks,shockSummary};
})();

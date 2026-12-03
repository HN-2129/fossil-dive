(()=>{
  'use strict';
  const D=window.BrawlDuel,R=window.BrawlRoster,S=window.BrawlSetup;
  const $=id=>document.getElementById(id), main=$('main'), dialog=$('dialog');
  const paths={easy:'M3 19c12 1 16-11 18-16C8 2 3 8 5 15m-2 6L16 8',hard:'M12 2c2 6 9 8 9 14a9 9 0 0 1-18 0c0-3 2-5 5-9 0 3 1 4 2 5 3-3 4-6 2-10z',net:'M8 9V5h8v4M4 10h6v6H4zM14 10h6v6h-6zM7 17v3m10-3v3',guide:'M3 4q5-2 9 2 4-4 9-2v15q-5-2-9 1-4-3-9-1zM12 6v14',sword:'m4 3 5 1 11 12-4 4L5 8zM12 18l7-7M16 17l5 5',guard:'M12 2 3 6v6c0 5 6 9 9 10 3-1 9-5 9-10V6z',shift:'M3 8h16l-4-4m6 12H5l4 4',team:'M5 17v-4h4v4zm6 0v-7h4v7zm6 0V5h4v12',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6'};
  const icon=k=>'<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg></span>';
  const img=(id,cls='')=>'<img class="'+cls+'" data-portrait="'+id+'" src="'+S.asset('fighter-'+id)+'" alt="" draggable="false">';
  const bg=name=>'background-image:url('+S.asset(name)+')';
  const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
  const pagesEdition=document.documentElement.hasAttribute('data-pages-edition');
  const sessionKey=pagesEdition?'brawl-duel-pages:'+location.pathname:'brawl-duel-finish-1', F=window.BrawlFront;
  function read(storage,key,defaultValue){try{return JSON.parse(window[storage].getItem(key))??defaultValue;}catch{return defaultValue;}}
  function write(storage,key,value){try{window[storage].setItem(key,JSON.stringify(value));}catch{}}
  const validTeam=(t,n)=>Array.isArray(t)&&t.length===n&&new Set(t).size===n&&t.every(id=>Object.hasOwn(R.cards,id));
  let draft=null,sudden=null,opener=null,leadSelection=[],selected=[],pastRounds=[],slot=0,shift=false,cpuOrder=null,plannedGame=null;
  let mode='',game=null,room=null,side=0,page='',busy=false,animating=false,notice='',pollTimer=null,generation=0,sound=read('localStorage','fossil-brawl-sound',false),audio;
  let local=null;
  const mem=read('sessionStorage',sessionKey,null);
  if(mem&&['easy','hard','online'].includes(mem.mode)){
    if(!pagesEdition&&mem.mode==='online'&&/^\d{4}$/.test(mem.room?.code)&&/^[a-f0-9]{48}$/.test(mem.room.token)){
      room=mem.room;mode='online';side=room.side??0;
    }else if(mem.mode!=='online'&&validTeam(mem.opener?.pool,3)&&validTeam(mem.opener?.enemy,3)&&mem.opener.enemy.includes(mem.opener.cpuPick)&&typeof mem.opener.field==='string'&&Object.hasOwn(R.periods,mem.opener.field.split(':')[0].replace('devonian-post','devonian'))&&R.environments.includes(mem.opener.field.split(':')[1])){
      opener=mem.opener;mode=mem.mode;
    }else if(mem.mode!=='online'&&mem.game?.version===5&&mem.game.teams?.length===2&&mem.game.teams.every(t=>validTeam(t,mem.game.suddenRound?1:3))&&Object.hasOwn(R.periods,mem.game.currentField?.split(':')[0]?.replace('devonian-post','devonian'))){
      game=mem.game;mode=mem.mode;pastRounds=Array.isArray(mem.pastRounds)?mem.pastRounds:[];
      game.log=S.historyRound(game).events;
      if(game.suddenRound)game.gauge=[0,1].map(side=>D.gaugeFor(game,side));
    }
  }
  if(pagesEdition&&mem?.mode==='local'&&mem.local?.phase){
    local=mem.local;mode='local';game=mem.game;pastRounds=mem.pastRounds||[];
    // Older sessions drafted both teams before choosing either lead.
    if(local.phase==='draft'||local.phase==='lead'){
      local.side=local.leads[0]?1:0;
      local.phase=local.teams[local.side]?'lead':'draft';
    }
    if(local.phase==='order'){
      if(!local.orders[0])local.orders=[];
      local.side=local.orders[0]?1:0;
    }
  }
  if(local&&game?.suddenRound&&game.winner!==null){local.phase='result';local.side=0;}
  function matchHistory(){return game?[...pastRounds,S.historyRound(game)]:pastRounds;}
  function persist(){write('sessionStorage',sessionKey,{mode,local,game:room?null:game,opener:room?null:opener,pastRounds:room?[]:pastRounds,room,side});}
  function ann(s){$('live').textContent=s;}
  function change(p){if(dialog.open&&dialog.querySelector('.match-history'))dialog.close();page=p;generation++;busy=false;animating=false;clearTimeout(pollTimer);pollTimer=null;notice='';main.dataset.page=p;
    $('home-nav').classList.toggle('active',p==='home');$('book-nav').classList.toggle('active',p==='book');window.scrollTo(0,0);}
  function openDialog(html){$('dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();return $('dialog-content');}
  dialog.querySelector('.dlg-x').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  function note(freqs){if(!sound)return;try{
    audio||=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
    freqs.forEach((f,i)=>{let t=audio.currentTime+i*.065,o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.15);});
  }catch{}}
  function soundUI(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').setAttribute('aria-pressed',String(sound));}
  $('sound').onclick=()=>{sound=!sound;write('localStorage','fossil-brawl-sound',sound);soundUI();note([420]);};soundUI();
  function home(){
    change('home');
    const modes=[['easy','ふつう','CPUと対戦'],['hard','ハード','先を読むCPU']];
    if(pagesEdition)modes.push(['team','1台で対戦','交代で対戦']);
    else modes.push(['net','対戦','部屋番号で合流']);
    main.innerHTML='<section class="landing"><div class="title-stage"><div class="title-bg" style="'+bg('arena-meso-land')+'"></div><div class="title-bg cold" style="'+bg('arena-paleo-sea')+'"></div><div class="seam"></div>'+img('trilobite','title-actor t1')+img('dino','title-actor t2')+'<h2 class="arcade-title">化石<span>大乱闘</span><small class="prototype-bubble">試作版！</small></h2></div>'+
      '<button type="button" id="tutorial" class="home-tutorial">'+icon('guide')+'チュートリアル</button>'+
      '<div class="menu-block"><h2 class="menu-heading">'+icon('team')+'モードを選ぶ</h2><div class="mode-grid">'+
      modes.map(([k,n,h])=>'<button class="mode-btn m-'+k+'" data-mode="'+k+'">'+icon(k)+'<span><strong>'+n+'</strong><small>'+h+'</small></span></button>').join('')+
      '</div></div>'+(local||room||game||opener?'<div class="home-foot"><button class="subbtn resume" id="resume">'+(game&&game.winner!==null&&!D.needsSudden(game)?'結果を見る':'対戦に戻る')+'</button></div>':'')+'</section>';
    main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>begin(b.dataset.mode==='net'?'online':b.dataset.mode));
    $('tutorial').onclick=startPractice;if($('resume'))$('resume').onclick=resume;
  }
  function startPractice(){
    change('practice');
    const field='neogene:陸',enemy=['trilobite','dino','ammonite'];
    const shuffled=S.draft(seed(),{count:Object.keys(R.cards).length}).pool;
    const pool=shuffled.filter(id=>id!=='nummulite'&&
      D.affinity(id,D.homeField(id,field)).bonus>D.affinity(id,field).bonus).slice(0,5);
    pool.splice(seed()%6,0,'nummulite');
    main.innerHTML='<section class="practice"><header class="practice-head"><span id="practice-step"></span><button class="text-btn" id="leave-practice">練習を終了</button></header>'+
      '<p class="practice-prompt" id="practice-prompt" tabindex="-1"></p><div id="practice-stage"></div></section>';
    const stage=$('practice-stage');
    $('leave-practice').onclick=home;
    function prompt(step,text){
      $('practice-step').textContent='模擬戦　'+step+' / 5';
      const line=$('practice-prompt');line.textContent=text;line.focus({preventScroll:true});
    }
    prompt(1,'6枚から好きな3体を選び、「チームを確定」を押そう。本戦は相手の3体を先に倒せば勝ち。');
    F.draft(stage,{pool},[],{cancel:home,confirm:team=>{
      prompt(2,'最初の地層を見て、先発を1体選ぼう。カードの「＋」は今の地層で増える攻撃力。');
      F.draft(stage,{pool:team,field},[],{cancel:home,choose:id=>{
        const duel=D.create({teams:[S.withLead(team,id),enemy],field,seed:1});
        practiceTurn(duel,false);
      }});
    }});

    function practiceTurn(duel,changing){
      const first=duel.turn===1,done=duel.turn>2;
      const move=first?'normal':'rush';
      const lead=duel.teams[0][0],destination=S.field(D.homeField(lead,field)).name;
      if(done){
        const hit=duel.last;
        const base=duel.rules.baseAttack+duel.rules.rushBonus;
        prompt(5,R.cards[lead].name+'は'+destination+'で、猛攻'+base+'＋地層ボーナス'+(hit.power[0]-base)+'＝'+hit.attackDamage[1]+'ダメージ！');
      }else if(first)prompt(3,'「通常」で攻撃しよう。地層ゲージが1つたまる。');
      else prompt(4,changing?'次は「猛攻」！　得意な地層で攻撃しよう。':'地層ゲージが満タン！　金色の「地層変更」で、★の'+destination+'を選ぼう。');
      F.board(stage,{game:duel,side:0,slot:0,shift:changing,locked:done,animating:done,label:'模擬戦',
        matchHistory:[S.historyRound(duel)]},{
        change:()=>practiceTurn(duel,!changing),act:stance=>{
          const player={slot:0,stance,shift:changing};
          const cpu={slot:0,stance:'normal',shift:false};
          const updated=D.resolve(duel,[player,cpu]);
          practiceTurn(updated,false);
          if(changing)$('arena').classList.add('changing-field');
          showHits(updated.last,updated,0);
          note(changing?[330,494,660]:[180,96]);
        },explain:openDialog,quit:home
      });
      if(done){
        stage.querySelector('.duel-input').innerHTML='<p class="practice-summary">自分の化石の「得意な時代」に変えて、相手のウラをかけ！</p>'+
          '<button class="action" id="practice-finish">ホームに戻る</button>';
        $('practice-finish').onclick=home;
      }else{
        stage.querySelectorAll('[data-stance]').forEach(button=>{
          button.disabled=button.dataset.stance!==move||(!first&&!changing);
        });
        stage.querySelector(first||changing?'[data-stance="'+move+'"]':'#shift').classList.add('practice-target');
      }
    }
  }
  function tutorial(step){
    const steps=[
      ['チームを組む',
        '<p>ランダムな6枚から好きな3体を選ぼう。相手の3体を先に倒せば勝ち。</p>'+
        '<p class="guide-example"><span>3 / 3</span> → <strong>チームを確定</strong></p>'],
      ['先発を選ぶ',
        '<p>最初の地層を見て、最初に戦う1体を選ぼう。カード名の横の「＋2」は、この地層で攻撃力が2上がる印。</p>'+
        '<p class="guide-example"><span>カンブリア紀の海</span><span>三葉虫 <b>＋2</b></span> → <strong>先発を確定</strong></p>'],
      ['行動を選ぶ',
        '<p>毎ターン、どちらも1つ選ぶ。お互いが決めたら同時に結果が出る。</p>'+
        '<dl class="guide-actions"><dt>通常</dt><dd>基本1ダメージ。地層ゲージ＋1</dd>'+
        '<dt>猛攻</dt><dd>基本2ダメージ。地層ゲージ±0</dd>'+
        '<dt>守る</dt><dd>被ダメージを1回につき1に抑える。地層ゲージ＋1</dd></dl>'],
      ['得意な地層で攻める',
        '<p>地層ゲージが2になったら、金色の「地層変更」を押そう。★が変更先。そのあと「通常」か「猛攻」を選ぶ。</p>'+
        '<p class="guide-example"><strong class="guide-shift">地層変更</strong> → <strong>猛攻</strong></p>'+
        '<p>カヘイ石なら、古第三紀の海で<br><b>猛攻2＋地層ボーナス3＝攻撃力5</b>。</p>'],
      ['まとめ',
        '<p><strong>自分の化石の「得意な時代」に変えて、相手のウラをかけ！</strong></p>']
    ];
    const [head,content]=steps[step];
    const colors=step===0?'<details class="color-help"><summary>色の見方</summary><ul><li class="key-own">自分</li><li class="key-rival">相手</li><li class="key-field">地層ゲージ・地層ボーナス</li><li class="key-shock">絶滅境界の通過</li><li class="key-study">地学の用語・地質時代の名前</li></ul></details>':'';
    const marks=step===1?'<details class="color-help"><summary>カードの印</summary><div class="mark-key">'+
      F.fossilMarks(R.cards.crinoid,{full:true})+'<span>地層ができた時代の手がかり</span>'+
      F.fossilMarks(R.cards.reefcoral,{full:true})+'<span>当時の環境の手がかり</span>'+
      F.fossilMarks(R.cards.human,{full:true})+'<span>金色の時代なら攻撃に＋3</span></div></details>':'';
    const swapping=step===2?'<details class="color-help"><summary>交代と「守る」</summary><p>交代は、控えのカードを押してから行動を選ぶ。そのターンの攻撃は半分。「守る」は2ターン続けて使えない。</p></details>':'';
    const shifts=step===3?'<details class="color-help"><summary>同時に地層を変えたら？</summary><p>本戦では元の地層で攻撃し、お互いのゲージが1残る。</p></details>'+
      '<details class="color-help"><summary>絶滅の境界を越えたら？</summary><p>本戦では半分の確率で絶滅ショック。地層を変えた側に1、相手に2ダメージ。「守る」なら1に抑えられる。</p></details>':'';
    openDialog('<div class="step-top">'+(step+1)+' / '+steps.length+'</div><h2>'+head+'</h2>'+content+colors+marks+swapping+shifts+'<div class="guide-controls">'+(step?'<button class="subbtn" id="prev-step">戻る</button>':'<span></span>')+'<button class="action" id="next-step">'+(step===steps.length-1?'わかった':'次へ')+'</button></div>');
    if($('prev-step'))$('prev-step').onclick=()=>tutorial(step-1);$('next-step').onclick=()=>step===steps.length-1?dialog.close():tutorial(step+1);
  }
  $('help').onclick=()=>page==='home'?startPractice():tutorial(0);
  $('home-nav').onclick=()=>{if(busy)return;home();};
  $('book-nav').onclick=()=>{if(busy)return;const previous=page;change('book');window.BrawlCollection.open(main,{mode:'book',onCancel:()=>['battle','waiting','opener','sudden'].includes(previous)?resume():home()});};
  function resume(){if(local){localGate();}else if(room){change('waiting');waiting();poll();}else if(opener){showSelection(true);}else if(D.needsSudden(game)){showSudden();}else if(game){change('battle');resetOrders();battle();}else home();}
  function begin(selectedMode){
    if(room){
      openDialog('<h2>対戦部屋に参加中</h2><p>部屋 '+room.code+' の対戦を続けられます。</p><button class="action" id="keep-room">部屋に戻る</button><button class="again" id="leave-room">退出して編成する</button>');
      $('keep-room').onclick=()=>{dialog.close();resume();};$('leave-room').onclick=async()=>{dialog.close();if(await leave())pick(selectedMode);};return;
    }
    pick(selectedMode);
  }
  function pick(selectedMode){
    if(selectedMode==='online'){roomForm();return;}
    if(selectedMode==='team'||selectedMode==='local'){
      const offer=S.draft(seed());
      mode='local';game=null;opener=null;sudden=null;pastRounds=[];
      local={phase:'draft',side:0,field:offer.field,pools:[offer.pool,S.draft(seed()).pool],teams:[],leads:[],orders:[],round:0};
      persist();localPrivate();return;
    }
    const n=seed();
    draft=S.draft(n);selected=[];change('team');
    const enemy=S.autoPick(S.draft(seed()),'random',seed());
    F.draft(main,draft,selected,{cancel:home,confirm:team=>{
      local=null;mode=selectedMode;side=0;room=null;sudden=null;pastRounds=[];
      game=null;
      const field=draft.field;
      const cpuPick=enemy.reduce((best,id)=>D.affinity(id,field).bonus>D.affinity(best,field).bonus?id:best);
      opener={pool:[...team],enemy,cpuPick,field};
      persist();showSelection(true);
    }});
  }
  const playerName=s=>'プレイヤー'+(s+1);
  function localGate(){
    side=local.side;
    if(local.phase==='result'){side=0;change('battle');resetOrders();battle();return;}
    change('handoff');ann('');
    const reveal=local.phase==='reveal';
    const task={draft:'3体を選ぶ',lead:'先発を選ぶ',order:'行動を選ぶ',sudden:'決勝の1体を選ぶ'};
    const title=reveal?'ターン'+game.turn+' 結果':playerName(side)+'の番';
    main.innerHTML='<section class="panel local-handoff"><h2>'+title+'</h2><button class="action" id="local-ready">'+(reveal?'結果を見る':task[local.phase])+'</button></section>';
    if(game&&game.last)F.localHistory(main,matchHistory());
    $('local-ready').focus();
    $('local-ready').onclick=()=>{
      if(reveal){
        game=D.resolve(game,local.orders);
        local.orders=[];local.phase='result';local.side=side=0;
        persist();change('battle');resetOrders();impact();return;
      }
      localPrivate();
    };
  }
  function localPrivate(){
    side=local.side;
    const phase=local.phase;
    if(phase==='order'){change('battle');resetOrders();battle();return;}
    change(phase==='draft'?'team':phase==='lead'?'opener':'sudden');
    const done=value=>localSelection(phase,value);
    if(phase==='draft')F.draft(main,{pool:local.pools[side]},[],{confirm:done,cancel:confirmExit});
    else F.chooseFossil(main,{round:local.round,field:local.field,localPlayers:true,pool:phase==='lead'?local.teams[side]:local.pools[side],side,matchHistory:matchHistory()},{choose:done,quit:confirmExit,explain:openDialog});
    main.querySelector('h2').prepend(playerName(side)+' · ');
  }
  function localSelection(phase,value){
    if(phase==='draft'){
      local.teams[side]=value;
      local.phase='lead';
      persist();localPrivate();return;
    }
    local.leads[side]=value;
    if(side===0){
      local.side=1;
      // A resumed game may already have player 2's team.
      if(phase==='lead'&&!local.teams[1])local.phase='draft';
    }else{
      const teams=local.leads.map((id,s)=>phase==='lead'?S.withLead(local.teams[s],id):[id]);
      game=D.create({teams,field:local.field,difficulties:['easy','easy'],seed:seed(),suddenRound:local.round});
      local.phase='order';local.side=0;
    }
    persist();localGate();
  }
  function localNext(){
    if(!local||local.phase!=='result'||busy)return;
    if(D.needsSudden(game)){
      pastRounds=matchHistory();
      const {field,pools}=S.suddenDraft(seed());
      Object.assign(local,{phase:'sudden',side:0,round:local.round+1,field,pools,leads:[]});
      game=null;
    }else{
      local.phase='order';local.side=0;
    }
    persist();localPrivate();
  }
  function roomForm(initialCode=''){
    change('join');
    if(location.protocol==='file:'){
      main.innerHTML='<section class="panel"><h2>番号対戦</h2><p>番号対戦は、二人が同じ対戦サーバーのURLを開くと遊べます。</p><div class="actions"><a class="subbtn" href="http://127.0.0.1:8794/">このMacの対戦サーバーを開く</a><button class="subbtn" id="cancel">ホーム</button></div></section>';$('cancel').onclick=home;return;
    }
    main.innerHTML='<section class="panel"><h2>対戦部屋</h2><p>二人で決めた4桁の番号を入力。</p><form id="room-form"><label class="inputlabel" for="code">部屋番号</label><input id="code" class="field-input" placeholder="0000" autocomplete="off" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required><p id="room-error" class="warning" role="status"></p><div class="actions"><button class="action" id="join-btn">入室する</button><button type="button" id="cancel" class="subbtn">戻る</button></div></form></section>';
    $('code').value=initialCode;
    $('cancel').onclick=home;
    $('room-form').onsubmit=async e=>{
      e.preventDefault();if(busy)return;const gen=generation,code=$('code').value.trim();if(!/^\d{4}$/.test(code))return;
      // Save the joining token before the request so a lost response is retryable.
      const existing=read('sessionStorage','brawl-duel-finish-1-ticket',null);
      const token=existing?.code===code?existing.token:Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
      write('sessionStorage','brawl-duel-finish-1-ticket',{code,token});busy=true;$('join-btn').disabled=true;
      try{
        const r=await api({code,token},'join',{difficulty:'easy'});if(gen!==generation)return;
        room={code,token,side:r.side,submitted:r.submitted,revision:-1};draft=null;sudden=null;opener=null;selected=[];mode='online';game=null;side=r.side;persist();
        change('waiting');applyView(r);schedule();
      }catch(err){if(gen===generation){busy=false;$('join-btn').disabled=false;$('room-error').textContent=err.message;}}
    };
  }
  async function api(session,op,data={}){
    let response,result;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
    try{
      response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code:session.code,token:session.token,match:session.match,...data}),cache:'no-store',signal:controller.signal});
      if(!response.headers.get('content-type')?.includes('application/json'))throw Error('unavailable');
      result=await response.json();
    }catch{throw Error('対戦サーバーに接続できません。接続を確認してください。');}finally{clearTimeout(timer);}
    if(!response.ok){const e=Error(result.error||'部屋を更新できませんでした。');e.status=response.status;throw e;}
    return result;
  }
  function waiting(){
    main.innerHTML='<section class="panel"><h2>対戦相手を待っています</h2><div class="room-code">'+room.code+'</div><p><span class="waiting-dot"></span>相手の入室とチーム確定を待っています。</p><p id="net-status" role="status" class="warning"></p><button id="quit" class="subbtn">退出する</button></section>';
    $('quit').onclick=()=>confirmExit();
  }
  const roomPages=['waiting','team','opener','battle','sudden'];
  function schedule(ms=1050){clearTimeout(pollTimer);if(room&&roomPages.includes(page)&&(room.phase!=='finished'||room.rematchPending))pollTimer=setTimeout(poll,ms);}
  async function poll(){
    if(!room||!roomPages.includes(page))return;
    const gen=generation,session=room;
    try{
      const r=await api(session,'poll');if(gen!==generation||session!==room)return;
      if(!busy){
        const recovered=Boolean(notice);notice='';applyView(r);
        if(recovered&&page==='battle'&&!animating)battle();
        if(recovered&&page!=='battle'&&$('net-status'))$('net-status').textContent='';
      }
    }catch(e){if(gen===generation){if(e.status===404){disconnected(e.message);return;}notice=e.message;if($('net-status'))$('net-status').textContent=notice;}}
    if(session===room)schedule();
  }
  function applyView(r){
    if(!room||r.revision<(room.revision??-1))return;
    const previous=game,unchanged=room.revision===r.revision,newMatch=(room.match??1)!==(r.match??1);
    Object.assign(room,{revision:r.revision,match:r.match??1,rematchPending:r.rematchPending,submitted:r.submitted,phase:r.phase,wonByLeave:r.wonByLeave,side:r.side,difficulty:r.difficulty});
    side=r.side;game=r.game;sudden=r.sudden??null;opener=r.opener??null;pastRounds=r.pastRounds??[];persist();
    if(r.phase==='draft'){
      if(r.ownTeam){
        if(page!=='waiting'||!$('quit')){change('waiting');waiting();}
      }else if(page!=='team'||!draft||newMatch){
        draft=r.draft;selected=[];change('team');
        F.draft(main,draft,selected,{cancel:confirmExit,confirm:async team=>{
          if(busy)return;busy=true;const gen=generation;$('confirm-team').disabled=true;
          try{const v=await api(room,'draft',{team});if(gen!==generation)return;busy=false;applyView(v);schedule();}
          catch(err){if(gen===generation){busy=false;$('confirm-team').disabled=false;$('net-status').textContent=err.message;schedule();}}
        }});
      }
      return;
    }
    if(r.phase==='opener'){
      if(page!=='opener'||!unchanged)showSelection(true);
      return;
    }
    const sameRound=previous&&!newMatch&&(previous.suddenRound||0)===(game?.suddenRound||0);
    const resolved=page==='battle'&&sameRound&&game?.last&&game.last.turn>(previous.last?.turn||0);
    if(resolved){resetOrders();impact();return;}
    if(r.phase==='sudden'){
      if(page!=='sudden'||!unchanged)showSudden();
    }else if(page!=='battle'||!sameRound){change('battle');resetOrders();battle();}
    else if(!unchanged)battle();
  }
  function disconnected(message){room=null;game=null;sudden=null;opener=null;mode='';persist();home();openDialog('<h2>対戦部屋</h2><p id="disconnected"></p>');$('disconnected').textContent=message;}
  async function leave(){
    if(room){try{await api(room,'leave');}catch(e){if(e.status!==404){openDialog('<h2>退出できませんでした</h2><p id="exit-error"></p>');$('exit-error').textContent=e.message;return false;}}}
    write('sessionStorage','brawl-duel-finish-1-ticket',null);local=null;room=null;game=null;sudden=null;opener=null;mode='';persist();return true;
  }
  function confirmExit(){
    openDialog('<h2>対戦を終了しますか？</h2><p>'+(room&&['battle','sudden'].includes(room.phase)?'退出すると相手の勝ちになります。':'ホームに戻ります。')+'</p><button class="action" id="stay">続ける</button><button class="again" id="exit">終了する</button>');
    $('stay').onclick=()=>dialog.close();$('exit').onclick=async()=>{dialog.close();if(await leave())home();};
  }
  function resetOrders(){
    slot=game.active[side];shift=false;
    if(plannedGame!==game){
      plannedGame=game;
      cpuOrder=local||room||game.winner!==null?null:D.cpu(game,1,mode);
    }
  }
  function showSudden(){
    if(!room&&!sudden){
      const round=(game.suddenRound||0)+1;
      // The saved tied battle reproduces the same offers after a reload.
      const {pools,field}=S.suddenDraft((game.rng^Math.imul(round,0x9e3779b1))>>>0);
      const cpuPool=pools[1];
      const cpuPick=mode==='hard'?cpuPool.reduce((best,id)=>D.affinity(id,field).bonus>D.affinity(best,field).bonus?id:best):cpuPool[0];
      sudden={round,field,pool:pools[0],cpuPick,selected:null};
    }
    showSelection(false);
  }
  function showSelection(first){
    const pick=first?opener:sudden,screen=first?'opener':'sudden';
    if(page!==screen){if(first)leadSelection=[];change(screen);ann(first?'初期地層を見て、先発を選ぼう。':'サドンデス。決勝の地層を見て1体を選ぼう。');}
    F.chooseFossil(main,{...pick,side,leadSelection,matchHistory:matchHistory(),waiting:busy||pick.selected!=null,message:notice},{choose:chooseFighter,quit:confirmExit,explain:openDialog});
    if(room)schedule();
  }
  async function chooseFighter(id){
    const first=page==='opener',pick=first?opener:sudden;
    if((!first&&page!=='sudden')||busy||!pick||pick.selected!=null||!pick.pool.includes(id))return;
    note([330,494]);
    if(!room){
      if(first){
        game=D.create({teams:[S.withLead(pick.pool,id),S.withLead(pick.enemy,pick.cpuPick)],field:pick.field,difficulties:[mode,mode],seed:seed()});
        opener=null;
      }else{
        pastRounds=matchHistory();
        game=D.create({teams:[[id],[pick.cpuPick]],field:pick.field,difficulties:game.difficulties,seed:seed(),suddenRound:pick.round});
        sudden=null;
      }
      resetOrders();persist();change('battle');battle();return;
    }
    const gen=generation,session=room;
    busy=true;notice='';showSelection(first);
    try{
      const r=await api(session,first?'chooseLead':'suddenPick',first?{id}:{id,round:pick.round});
      if(gen!==generation||session!==room)return;
      busy=false;applyView(r);schedule();
    }catch(e){
      if(gen!==generation||session!==room)return;
      busy=false;if(e.status===404){disconnected(e.message);return;}
      notice=e.message;showSelection(first);schedule(200);
    }
  }
  async function rematch(){
    if(busy||room?.rematchPending)return;
    if(!room){pick(mode);return;}
    const gen=generation,session=room;
    busy=true;notice='再戦を申し込み中…';battle();
    try{
      const r=await api(session,'rematch');
      if(gen!==generation||session!==room)return;
      busy=false;notice='';applyView(r);schedule();
    }catch(e){
      if(gen!==generation||session!==room)return;
      busy=false;
      if(e.status===404){
        const code=room.code;room=null;game=null;mode='';persist();roomForm(code);return;
      }
      notice=e.message;battle();schedule(200);
    }
  }
  function battle(display=game){
    if(!game)return;
    const over=!animating&&(game.winner!==null||room?.phase==='finished');
    if(!over&&!game.hp[side][slot])slot=game.active[side];
    if(over||!D.canShift(game,side,slot))shift=false;
    F.board(main,{game:display,side,localPlayers:!!local,shared:local?.phase==='result',matchHistory:matchHistory(),slot:animating?game.last.contestants[side]:slot,shift,locked:busy||!!room?.submitted,over,roomCode:room?.code,
      label:local?(local.phase==='result'?'ターン'+game.last.turn+' 結果':'1台で対戦'):mode==='hard'?'ハード':'ふつう',wonByLeave:room?.wonByLeave,submitted:room?.submitted,rematchPending:room?.rematchPending,feedback:notice,animating},{
      pick:i=>{if(!busy&&game.hp[side][i]){slot=slot===i?game.active[side]:i;note([320]);battle();}},
      next:localNext,change:()=>{shift=!shift;note([264,396]);battle();},act,explain:openDialog,quit:confirmExit,rematch,finish:async()=>{if(await leave())home();}
    });
  }
  function battleSideName(s){return local?playerName(s):s===side?'自分':'相手';}
  function showHits(e,battleGame,playerSide){
    for(const s of [0,1]){
      const node=$('fighter-'+s),guard=e.actions[s].stance==='guard';
      node.classList.add(guard?'bracing':'striking');
      if(!guard&&D.affinity(battleGame.teams[s][e.contestants[s]],e.field,battleGame.rules).bonus)node.classList.add('charged-hit');
      if(e.damage[s]){
        const hit=document.createElement('span');
        hit.className='hit-number'+(s===playerSide?' enemy':'');hit.textContent='−'+e.damage[s];node.append(hit);
        node.classList.add('takes-hit');
      }
    }
  }
  function strike(e){
    showHits(e,game,side);
    const change=e.collision?'両者が地層変更。地層はそのまま。':e.prioritySide!=null?battleSideName(e.prioritySide)+'の「通常」で地層変更が通った。':'';
    ann(change+'ターン'+e.turn+'。'+battleSideName(side)+'に'+e.damage[side]+'、'+battleSideName(1-side)+'に'+e.damage[1-side]+'ダメージ。');
  }
  function eventBanner(arena,title,subtitle=''){
    const tag=document.createElement('b');
    tag.className='battle-pop';tag.setAttribute('aria-hidden','true');tag.textContent=title;
    if(subtitle){
      const detail=document.createElement('small');detail.className='event-subtitle';
      detail.textContent=subtitle;tag.append(detail);
    }
    arena.append(tag);
  }
  const boundaryTiming={approach:1650,impact:1750};
  const collisionHoldMs=2600;
  function impact(){
    const e=game.last,gen=generation;
    if(dialog.open&&dialog.querySelector('.timeline-popup,.turn-result,.match-history'))dialog.close();
    busy=true;animating=true;
    const finish=()=>{if(gen!==generation)return;busy=false;animating=false;if(local){battle();return;}if(D.needsSudden(game)&&(!room||room.phase==='sudden'))showSudden();else battle();};
    const crossing=e.boundaries.length>0;
    const priority=e.prioritySide!=null?battleSideName(e.prioritySide)+'の「通常」で地層変更！':'';
    if(crossing){
      const boundaryNames=e.boundaries.map(b=>F.boundaryNames[b]).join('・')+'境界絶滅';
      // Keep both contestants and their pre-hit HP on screen until the reveal.
      const hp=game.hp.map((row,s)=>row.map((h,i)=>i===e.contestants[s]?h+e.damage[s]:h));
      battle({...game,hp,active:e.contestants});
      const arena=$('arena');
      arena.classList.add('changing-field','boundary-event','boundary-approach');
      eventBanner(arena,priority||'境界を通過',boundaryNames);
      ann((priority?priority+'。':'')+e.boundaries.map(b=>F.boundaryNames[b]+'境界絶滅').join('、')+'を通過。');
      note([196,174,147]);
      setTimeout(()=>{
        if(gen!==generation)return;
        battle({...game,active:e.contestants});
        const arena=$('arena');
        arena.classList.add('boundary-event','boundary-impact');
        if(e.extinction)arena.classList.add('mass-extinction');
        const subtitle=e.extinction?F.shockSummary(e,side,!!local):boundaryNames;
        eventBanner(arena,e.extinction?'絶滅ショック！':'地層変更！',subtitle);
        strike(e);
        if(e.extinction)ann('絶滅ショック！　'+subtitle+'。'+$('live').textContent);
        note(e.extinction?[180,128,80]:[196,294,392]);
        setTimeout(finish,boundaryTiming.impact);
      },boundaryTiming.approach);
      return;
    }
    battle();
    const arena=$('arena');
    if(e.field!==e.fieldBefore)arena.classList.add('changing-field');
    if(e.collision){
      arena.classList.add('field-collision');
      const rift=document.createElement('div');rift.className='collision-rift';rift.setAttribute('aria-hidden','true');
      rift.innerHTML='<i></i><i></i><b></b>';arena.append(rift);
      eventBanner(arena,'両者が地層変更！',S.field(e.field).name+'のまま');
    }else if(e.shifts.length)eventBanner(arena,priority||'地層変更！');
    strike(e);
    note(game.winner===side?[392,494,587,784]:e.collision?[196,311,130,523]:e.shifts.length?[196,294,392]:[180,96]);
    const reduced=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    setTimeout(finish,e.collision?collisionHoldMs:priority||game.winner==='draw'?1500:reduced?120:820);
  }
  async function act(stance){
    const action={slot,stance,shift};
    if(busy||!game||room?.submitted||!D.isLegal(game,side,action))return;
    const gen=generation;
    if(room){
      busy=true;notice='行動を送信中…';battle();
      try{const r=await api(room,'act',{turn:game.turn,suddenRound:game.suddenRound||0,action});if(gen!==generation)return;
        busy=false;notice='';applyView(r);schedule();
      }catch(e){if(gen!==generation)return;busy=false;if(e.status===404){disconnected(e.message);return;}notice=e.message;battle();schedule(200);}
      return;
    }
    if(local){
      if(local.phase!=='order')return;
      local.orders[side]=action;
      if(side===1)local.phase='reveal';
      else local.side=1;
      persist();localGate();return;
    }
    game=D.resolve(game,[action,cpuOrder]);resetOrders();persist();impact();
  }
  home();
})();

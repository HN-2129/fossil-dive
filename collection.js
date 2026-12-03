(() => {
  'use strict';

  const slotNames = ['1枠目', '2枠目', '3枠目'];
  const eraNames = { precambrian: '先カンブリア時代', paleozoic: '古生代', mesozoic: '中生代', cenozoic: '新生代' };

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function button(className, value, listener) {
    const b = element('button', className, value);
    b.type = 'button';
    b.addEventListener('click', listener);
    return b;
  }
  function norm(text) {
    return String(text).normalize('NFKC').toLowerCase()
      .replace(/[ぁ-ゖ]/g, char => String.fromCharCode(char.charCodeAt(0) + 96)).replace(/[・\s]/g, '');
  }
  function eraName(key) {
    return window.BrawlRoster.eras?.[key]?.name || eraNames[key] || key;
  }
  function affinities(card) {
    const eras = card.livedEras.map(eraName);
    return eras.length ? eras.join('・') : '年代未特定';
  }
  function fossilAge(card) {
    return card.group === 'エディアカラ生物群' ? '原生代末のエディアカラ紀' : window.BrawlFront.timeText(card);
  }
  function image(id, lazy = false) {
    const img = element('img', 'bc-sprite');
    img.dataset.portrait = id;
    img.alt = '';
    img.decoding = 'async';
    if (lazy) img.loading = 'lazy';
    img.src = window.BrawlSetup.asset('fighter-' + id);
    return img;
  }

  function specimenDialog() {
    const roster = window.BrawlRoster;
    const detail = element('dialog', 'bc-detail');
    const detailBody = element('div', 'bc-detail-body');
    detail.append(detailBody);
    detail.addEventListener('click', event => { if (event.target === detail) detail.close(); });

    function show(card,rules=window.BrawlRules.DEFAULTS) {
      const close = button('bc-close', '×', () => detail.close());
      close.setAttribute('aria-label', '閉じる');
      const art = element('div', 'bc-detail-art');
      art.dataset.era = card.eraKey || 'environment';
      art.append(image(card.id));
      const name = element('h3', '', card.name);
      const tags = element('div', 'bc-detail-tags');
      tags.innerHTML = window.BrawlFront.fossilMarks(card, {full:true,rules});
      const resin = card.kind === '樹脂の化石';
      const metadata = element('div', 'bc-detail-meta');
      const more = element('details','bc-more');
      more.append(element('summary','','詳しい記録'));
      function row(label, val, parent=metadata) {
        if (!val) return;
        const r = element('div', 'bc-data-row');
        const heading=element('b');
        heading.append(label);
        r.append(heading, element('span', '', val));
        parent.append(r);
      }
      row('分類',card.group);
      if (card.kind === '生きている化石') row('特徴',card.kind);
      if (resin) row('標本の年代',window.BrawlFront.timeText(card));
      else if (card.periods.length) row('生息の記録',fossilAge(card));
      else row('時代','年代未特定');
      row('環境',card.environments.join('・'));
      if (!resin) row(['ginkgo','angiosperm'].includes(card.id)?'枝の大きさ':'大きさ',
        card.displaySize.label+(card.displaySize.detail?'　'+card.displaySize.detail:''));
      if (card.periods.length && card.eraLabel!==fossilAge(card)) row('代表的な時代',card.eraLabel,more);
      if(card.peakPeriods?.length)row('繁栄した年代',card.peakPeriods.map(k=>roster.periods[k].name).join('・'),more);
      if(card.peakEras?.length)row('繁栄した時代',card.peakEras.map(eraName).join('・'),more);
      if(card.shiftTarget){
        const t=card.shiftTarget;
        const label=document.createDocumentFragment();
        const star=element('span','destination-star','★');
        star.setAttribute('aria-hidden','true');
        label.append(star,' 地層変更先');
        row(label,t.periodKey?window.BrawlSetup.field(t.periodKey+':'+t.habitat).name:'現在の年代・'+t.habitat,more);
      }
      const aliases = (card.aliases || []).filter(a => a !== card.name && a !== card.group);
      if (aliases.length) row('関連する名前', aliases.join('・'),more);
      const note = element('p', 'bc-detail-note', card.note || '');
      detailBody.replaceChildren(close, art, name, tags, metadata, note, more);
      detail.setAttribute('aria-label', card.name + 'の図鑑');
      detail.showModal();
      close.focus({preventScroll: true});
    }

    return {element: detail, show};
  }

  function open(root, {mode, team = [], onConfirm, onCancel}) {
    const choosing = mode === 'team';
    const roster = window.BrawlRoster;
    const cards = Object.values(roster.cards);
    const selected = [...new Set([...team, 'trilobite', 'dino', 'vicarya', ...cards.map(c => c.id)])]
      .filter(id => Object.hasOwn(roster.cards, id)).slice(0, 3);
    let slot = 0;
    const shell = element('section', 'bc-shell ' + (choosing ? 'bc-team' : 'bc-book'));
    const heading = element('header', 'bc-heading');
    const title = element('h2', '', choosing ? 'チーム編成' : '化石図鑑');
    heading.append(title, button('bc-back', '戻る', () => onCancel()));
    shell.append(heading);
    const party = element('div', 'bc-party');
    const slots = element('div', 'bc-slots');
    const command = element('div', 'bc-command');
    const helper = element('p', 'bc-helper');
    helper.setAttribute('aria-live', 'polite');
    if (choosing) {
      command.append(helper, button('bc-confirm', 'この3枚で決定', () => onConfirm([...selected])));
      party.append(slots, command);
      shell.append(party);
    }

    const filters = element('div', 'bc-filters');
    const input = element('input', 'bc-search');
    input.type = 'search';
    input.placeholder = '名前・分類・紀で検索';
    input.setAttribute('aria-label', input.placeholder);
    function select(label, options) {
      const sel = element('select', 'bc-select');
      sel.setAttribute('aria-label', label);
      for (const [value, text] of options) {
        const option = element('option', '', text);
        option.value = value;
        sel.append(option);
      }
      return sel;
    }
    const era = select('時代で絞り込む', [
      ['', 'すべての時代'], ...Object.keys(eraNames).map(key => [key, eraName(key)]), ['environment', '年代を特定しない']
    ]);
    const habitat = select('環境で絞り込む', [
      ['', 'すべての環境'], ['海', '海'], ['陸', '陸'], ['水辺', '水辺']
    ]);
    filters.append(input, era, habitat);
    const rosterHead = element('div','bc-roster-head');
    const count = element('span', 'bc-count');
    const rosterTitle = element('h3', '', choosing ? '入れ替え候補' : '地質時代年表');
    rosterHead.append(rosterTitle,count);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !motion.matches;
    const play = button('bc-back bc-play','',()=>{
      playing = !playing;
      updatePlayback();
    });
    const allEras = button('bc-back bc-all-eras','全時代に戻る',()=>{
      const from = era.value;
      era.value = '';
      refilter();
      const row = grid.querySelector('[data-interval="'+from+'"] .bc-zoom');
      (row || era).focus({preventScroll:true});
    });
    if (!choosing) rosterHead.append(play,allEras);
    const grid = element('div', choosing ? 'bc-grid' : 'bc-atlas');
    const empty = element('div', 'bc-empty');
    empty.append(element('p', '', '該当するカードはありません。'),
      button('bc-back', '絞り込みを解除', () => {
        input.value = ''; era.value = ''; habitat.value = ''; refilter(); input.focus();
      }));
    shell.append(filters, rosterHead, grid, empty);
    const detail = specimenDialog();
    shell.append(detail.element);

    function showParty() {
      slots.replaceChildren();
      selected.forEach((id, index) => {
        const card = roster.cards[id];
        const b = button('bc-slot', undefined, () => {
          slot = index; showParty(); renderGrid();
          slots.children[index].focus({preventScroll: true});
        });
        b.setAttribute('aria-pressed', String(slot === index));
        b.setAttribute('aria-label', slotNames[index] + '・' + card.name + 'を入れ替える');
        b.append(element('span', 'bc-slot-label', slotNames[index]), image(id),
          element('strong', 'bc-slot-name', card.name));
        slots.append(b);
      });
      helper.replaceChildren(element('b', '', slotNames[slot]), document.createTextNode('に入れるカードを選択'));
    }

    function pick(card) {
      if (!choosing) { detail.show(card); return; }
      const existing = selected.indexOf(card.id);
      if (existing !== -1 && existing !== slot) selected[existing] = selected[slot];
      selected[slot] = card.id;
      showParty();
      renderGrid();
      grid.querySelector('[data-id="' + card.id + '"]')?.focus({preventScroll: true});
    }

    function cardButton(card) {
      const item = button('bc-card', undefined, () => pick(card));
      item.dataset.id = card.id;
      item.dataset.era = card.eraKey || 'environment';
      const pos = selected.indexOf(card.id);
      const figure = element('span', 'bc-figure');
      figure.dataset.size = card.displaySize.tier;
      figure.append(image(card.id, true));
      const marks = window.BrawlFront.fossilMarks(card);
      if (marks) {
        const badges = element('span', 'bc-card-marks');
        badges.innerHTML = marks;
        figure.append(badges);
      }
      const traits = Array.from(figure.querySelectorAll('.fossil-mark'), mark => mark.getAttribute('aria-label'));
      item.setAttribute('aria-label', [card.name, ...traits, affinities(card), card.environments.join('・'),
        choosing ? slotNames[slot] + 'に選択' : '図鑑を開く'].join('、'));
      if (choosing && pos !== -1) figure.append(element('span', 'bc-equipped', slotNames[pos]));
      const body = element('span', 'bc-card-body');
      body.append(element('strong', '', card.name));
      if(choosing)body.append(element('small','',[affinities(card),card.environments.join('・')].join(' ／ ')));
      item.append(figure, body);
      return item;
    }

    const pixelsPerSecond = 12;
    const initialPauseMs = 500;
    const edgePauseMs = 4500;
    let lanes = [], frame = 0, lastTick = 0, remainder = 0;

    function updatePlayback() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTick = 0;
      remainder = 0;
      for (const lane of lanes) {
        lane.end = Math.max(0,lane.strip.scrollWidth - lane.strip.clientWidth);
        lane.strip.dataset.overflow = String(lane.end > 1);
      }
      play.hidden = !lanes.some(lane=>lane.end > 1);
      play.textContent = playing ? 'Ⅱ 停止' : '▶ 自動送り';
      play.setAttribute('aria-label',playing ? '自動送りを一時停止' : '自動送りを再開');
      if (playing && !play.hidden && !document.hidden && !detail.element.open && shell.isConnected)
        frame = requestAnimationFrame(advance);
    }

    function advance(now) {
      if (!shell.isConnected || document.hidden || detail.element.open) { frame = 0; return; }
      // Accumulate whole pixels so slow motion works on browsers rounding scrollLeft.
      remainder += Math.min(now - (lastTick || now), 80) * pixelsPerSecond / 1000;
      lastTick = now;
      const pixels = Math.floor(remainder);
      remainder -= pixels;
      if (pixels) for (const lane of lanes) {
        const {strip, end, hover, pressed, touching, resumeAt, edgeUntil} = lane;
        if (end <= 1 || hover || pressed || touching || now < resumeAt || now < edgeUntil || strip.matches(':focus-within')) continue;
        const next = strip.scrollLeft + lane.direction * pixels;
        if (next <= 0 || next >= end) {
          // Stop with the whole end card visible before travelling back in the same strip.
          strip.scrollLeft = next <= 0 ? 0 : end;
          lane.direction = next <= 0 ? 1 : -1;
          lane.edgeUntil = now + edgePauseMs;
        } else {
          strip.scrollLeft = next;
        }
      }
      frame = requestAnimationFrame(advance);
    }

    function atlasRow(id, label, color, fossils, zoomable, dates) {
      const row = element('section', 'bc-atlas-row');
      row.dataset.era = color;
      row.dataset.interval = id;
      row.setAttribute('aria-label', label);
      const heading = element('h4', 'bc-interval');
      if (zoomable) {
        const zoom = button('bc-zoom', label, () => {
          era.value = id;
          refilter();
          era.focus({preventScroll:true});
        });
        zoom.setAttribute('aria-label',label+'を拡大');
        heading.append(zoom);
      } else {
        heading.append(element('span','bc-interval-label',label));
      }
      if (dates) heading.append(element('small','bc-dates',dates));
      const illustrations = element('div','bc-gallery-strip');
      illustrations.append(...fossils.map(cardButton));
      if (!fossils.length) illustrations.append(element('span','bc-no-record','—'));
      const lane = {strip:illustrations, end:0, direction:1, edgeUntil:performance.now()+initialPauseMs,
        hover:false, pressed:false, touching:false, resumeAt:0};
      lanes.push(lane);
      illustrations.addEventListener('pointerenter',e=>{lane.hover=e.pointerType==='mouse'||e.pointerType==='pen';});
      illustrations.addEventListener('pointerleave',()=>{lane.hover=false;lane.pressed=false;});
      illustrations.addEventListener('pointerdown',()=>{lane.pressed=true;});
      const release=()=>{lane.pressed=false;lane.resumeAt=performance.now()+1800;};
      illustrations.addEventListener('pointerup',release);
      illustrations.addEventListener('pointercancel',release);
      illustrations.addEventListener('wheel',release,{passive:true});
      illustrations.addEventListener('touchstart',()=>{lane.touching=true;},{passive:true});
      const endTouch=e=>{lane.touching=e.touches.length>0;release();};
      illustrations.addEventListener('touchend',endTouch,{passive:true});
      illustrations.addEventListener('touchcancel',endTouch,{passive:true});
      illustrations.addEventListener('scroll',()=>{
        // Inertial swiping can continue after the finger lifts.
        const now=performance.now();
        if (lane.pressed || lane.touching || now<lane.resumeAt) {
          lane.resumeAt=now+1800;
          const atStart=illustrations.scrollLeft<=0,atEnd=illustrations.scrollLeft>=lane.end-1;
          lane.edgeUntil=atStart||atEnd?now+edgePauseMs:0;
          if (atStart || atEnd) lane.direction=atStart?1:-1;
        }
      },{passive:true});
      illustrations.addEventListener('keydown',e=>{
        const card = e.target.closest('.bc-card');
        if (!card || (e.key!=='ArrowLeft' && e.key!=='ArrowRight')) return;
        const next = e.key==='ArrowRight' ? card.nextElementSibling || illustrations.firstElementChild :
          card.previousElementSibling || illustrations.lastElementChild;
        e.preventDefault();
        next.focus();
      });
      row.append(heading,illustrations);
      return row;
    }

    function renderAtlas(shown, searchedPeriod) {
      const rows = [];
      lanes = [];
      const selectedEra = era.value;
      allEras.hidden = !selectedEra;
      if (searchedPeriod) {
        if (shown.length) rows.push(atlasRow(searchedPeriod.id,searchedPeriod.name,searchedPeriod.eraKey,shown,false));
      } else if (!selectedEra) {
        for (const [key, interval] of Object.entries(roster.eras)) {
          const fossils = shown.filter(c => c.livedEras.includes(key));
          if (!fossils.length) continue;
          // Start with the examples used for this era in the notes.
          fossils.sort((a,b) => Number(b.eraKey===key) - Number(a.eraKey===key));
          rows.push(atlasRow(key,interval.name,key,fossils,true,interval.dates));
        }
      } else if (selectedEra !== 'environment') {
        for (const period of roster.timeline.filter(p => p.eraKey === selectedEra)) {
          const fossils = shown.filter(c => c.periods.includes(period.id));
          if (!fossils.length && (input.value.trim() || habitat.value)) continue;
          fossils.sort((a,b) => a.periods.length - b.periods.length);
          rows.push(atlasRow(period.id,period.name,selectedEra,fossils,false));
        }
      }
      const undated = shown.filter(c => !c.periods.length);
      if (undated.length) rows.push(atlasRow('environment','年代未特定','environment',undated,false));
      grid.replaceChildren(...rows);
      updatePlayback();
    }

    function renderGrid() {
      const term = norm(input.value.trim());
      const searchedPeriod = roster.timeline.find(p => norm(p.name) === term);
      const shown = cards.filter(card => {
        if (era.value === 'environment' && card.livedEras.length) return false;
        if (era.value && era.value !== 'environment' && !card.livedEras.includes(era.value)) return false;
        if (habitat.value && !card.environments.includes(habitat.value)) return false;
        if (searchedPeriod) return card.periods.includes(searchedPeriod.id);
        return !term || [card.name, ...(card.aliases || []), affinities(card), card.kind, card.eraLabel,
          ...card.environments,...card.periods.map(k=>roster.periods[k].name),fossilAge(card),card.displaySize.label].some(word => norm(word).includes(term));
      });
      if (choosing) grid.replaceChildren(...shown.map(cardButton));
      else renderAtlas(shown,searchedPeriod);
      grid.hidden = !shown.length;
      empty.hidden = shown.length > 0;
      count.textContent = shown.length === cards.length ? cards.length + '枚' : shown.length + ' / ' + cards.length + '枚';
    }

    const refilter=renderGrid;
    input.addEventListener('input', refilter);
    era.addEventListener('change', refilter);
    habitat.addEventListener('change', refilter);
    if (choosing) showParty();
    renderGrid();
    root.replaceChildren(shell);
    if (!choosing) {
      const resize = new ResizeObserver(updatePlayback);
      const preference = ()=>{playing = !motion.matches; updatePlayback();};
      motion.addEventListener('change',preference);
      detail.element.addEventListener('close',updatePlayback);
      document.addEventListener('visibilitychange',updatePlayback);
      resize.observe(shell);
      const removal = new MutationObserver(()=>{
        if (shell.isConnected) return;
        cancelAnimationFrame(frame);
        resize.disconnect();
        removal.disconnect();
        motion.removeEventListener('change',preference);
        document.removeEventListener('visibilitychange',updatePlayback);
      });
      removal.observe(root,{childList:true});
      updatePlayback();
    }
  }
  window.BrawlCollection = Object.freeze({open, specimenDialog});
})();

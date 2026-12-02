(() => {
  'use strict';
  const study = window.BrawlStudy;
  const roster = window.BrawlRoster;
  const eras = new Set(['顕生代','エディアカラ紀', ...roster.timeline.map(p => p.name), ...Object.values(roster.eras).map(e => e.name)]);
  const skip = 'script,style,textarea,input,svg,.study-word,.tip-text,.sr-only';
  const adjoining = /[\p{Script=Han}\p{Script=Katakana}々〆ヶーA-Za-z0-9]/u;

  function buildPattern(terms) {
    const escaped = [...new Set([...eras, ...terms])].sort((a,b) => b.length - a.length)
      .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(escaped.join('|'), 'gu');
  }

  const generalPattern = buildPattern(study.terms);

  function mark(term) {
    const el = document.createElement('span');
    el.className = 'study-word';
    el.textContent = term;
    return el;
  }

  function decorate(text) {
    const parent = text.parentElement;
    if (!parent || parent.closest(skip)) return;
    const raw = text.data;
    if (parent.tagName === 'OPTION') {
      // A native option cannot style part of its label. Only a complete age name gets this colour.
      parent.classList.toggle('study-option', eras.has(raw.trim()));
      return;
    }
    const fragment = markedText(raw, generalPattern);
    if (fragment) text.replaceWith(fragment);
  }

  function markedText(raw, pattern) {
    let last = 0;
    const result = document.createDocumentFragment();
    for (const match of raw.matchAll(pattern)) {
      const term = match[0], start = match.index, end = start + term.length;
      if (!eras.has(term)) {
        // Keep whole terms intact when a shorter term occurs inside a compound.
        if (adjoining.test(raw[start-1] || '') || adjoining.test(raw[end] || '')) continue;
      }
      if (last < start) result.append(raw.slice(last,start));
      result.append(mark(term));
      last = end;
    }
    if (last === 0) return null;
    if (last < raw.length) result.append(raw.slice(last));
    return result;
  }

  function paint(node) {
    if (node.nodeType === Node.TEXT_NODE) { decorate(node); return; }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches(skip)) return;
    const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT), list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    for (const text of list) decorate(text);
  }

  const observer = new MutationObserver(records => {
    observer.disconnect();
    const roots = new Set();
    for (const record of records) {
      if (record.type === 'characterData') roots.add(record.target);
      else for (const n of record.addedNodes) roots.add(n);
    }
    for (const n of roots) if (n.isConnected) paint(n);
    watch();
  });
  function watch() { observer.observe(document.body,{childList:true,subtree:true,characterData:true}); }
  function fact(index) { return study.facts[(index>>>0)%study.facts.length]; }
  function factText(f) {
    const span = document.createElement('span');
    span.className = 'tip-text';
    span.append(markedText(f.text, buildPattern(f.terms)) || f.text);
    return span;
  }
  function noteCard(f) {
    const p = document.createElement('p'); p.className = 'field-note';
    const b = document.createElement('b'); b.textContent = f.topic;
    p.append(b, factText(f));
    return p;
  }
  paint(document.body); watch(); window.BrawlLearning={fact,noteCard};
})();

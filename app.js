/* app.js — bookmarklets.js を読み、カテゴリ別カードを生成・検索・フィルタする */
(() => {
  'use strict';

  const DATA = (window.BOOKMARKLETS || []).slice();
  const CATEGORIES = ['テキスト・編集', 'ブラウジング効率化', 'リサーチ', 'ユーティリティ'];

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* run関数 → javascript: URL（ドラッグ登録・コピー両用） */
  const toCode = (b) => 'javascript:(' + b.run.toString() + ')();';

  /* ---- state ---- */
  let activeCat = 'すべて';
  let extOnly = false;
  let query = '';

  /* ---- build one card ---- */
  function buildCard(b, index) {
    const card = el('div', 'card');
    card.style.setProperty('--i', index);
    card.dataset.id = b.id;

    const top = el('div', 'card__top');
    top.appendChild(el('span', 'card__id', b.id));
    const badges = el('div', 'card__badges');
    if (b.difficulty) badges.appendChild(el('span', 'badge badge--diff', b.difficulty));
    if (b.apiDependent) badges.appendChild(el('span', 'badge badge--ext', '外部依存'));
    top.appendChild(badges);
    card.appendChild(top);

    card.appendChild(el('h3', 'card__name', b.name));
    card.appendChild(el('p', 'card__desc', b.description));

    if (b.tags && b.tags.length) {
      const tags = el('div', 'card__tags');
      b.tags.forEach(t => tags.appendChild(el('span', 'tag', t)));
      card.appendChild(tags);
    }

    const code = toCode(b);
    const actions = el('div', 'card__actions');

    // drag anchor — href holds the javascript: URL so it registers as a bookmarklet
    const drag = el('a', 'drag');
    drag.href = code;
    drag.draggable = true;
    drag.title = 'このボタンをブックマークバーへドラッグして登録';
    drag.appendChild(el('span', 'drag__arrow', '⇢'));
    drag.appendChild(el('span', null, 'ドラッグで追加'));
    // clicking a javascript: link would execute it here — prevent that, guide instead
    drag.addEventListener('click', (e) => {
      e.preventDefault();
      toast('クリックではなく、ブックマークバーへ「ドラッグ」して登録してください');
    });
    actions.appendChild(drag);

    // copy button — copies the full javascript: source (also the mobile install path)
    const copy = el('button', 'copy', 'コピー');
    copy.type = 'button';
    copy.addEventListener('click', () => copyCode(code, b.name));
    actions.appendChild(copy);

    card.appendChild(actions);
    return card;
  }

  /* ---- copy with clipboard + fallback ---- */
  function copyCode(code, name) {
    const ok = () => toast('「' + name + '」のコードをコピーしました');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(ok, () => fallbackCopy(code, ok));
    } else {
      fallbackCopy(code, ok);
    }
  }
  function fallbackCopy(code, ok) {
    const ta = el('textarea');
    ta.value = code;
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    try { document.execCommand('copy'); ok(); }
    catch (e) { window.prompt('コピーしてください', code); }
    document.body.removeChild(ta);
  }

  /* ---- toast ---- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---- filtering ---- */
  function matches(b) {
    if (extOnly && !b.apiDependent) return false;
    if (activeCat !== 'すべて' && b.category !== activeCat) return false;
    if (query) {
      const hay = (b.id + ' ' + b.name + ' ' + b.description + ' ' + (b.tags || []).join(' ')).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }

  /* ---- render (full) ---- */
  const gallery = $('#gallery');
  function render() {
    gallery.textContent = '';
    let shown = 0;
    let cardIndex = 0;

    CATEGORIES.forEach((cat, ci) => {
      const items = DATA.filter(b => b.category === cat && matches(b));
      if (!items.length) return;
      shown += items.length;

      const sec = el('section', 'catsec');
      const head = el('div', 'catsec__head');
      head.appendChild(el('span', 'catsec__no', String(ci + 1).padStart(2, '0')));
      head.appendChild(el('h2', 'catsec__name', cat));
      head.appendChild(el('span', 'catsec__count', items.length + ' 件'));
      sec.appendChild(head);

      const cards = el('div', 'cards');
      items.forEach(b => cards.appendChild(buildCard(b, cardIndex++)));
      sec.appendChild(cards);
      gallery.appendChild(sec);
    });

    $('#empty').hidden = shown > 0;
    const total = DATA.filter(matches).length;
    $('#filterCount').textContent = total === DATA.length
      ? DATA.length + ' / ' + DATA.length
      : total + ' / ' + DATA.length + ' 表示';
  }

  /* ---- filter chips ---- */
  function buildFilters() {
    const wrap = $('#filters');
    const chips = ['すべて', ...CATEGORIES];
    chips.forEach(c => {
      const btn = el('button', 'fchip', c);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', c === activeCat ? 'true' : 'false');
      btn.addEventListener('click', () => {
        activeCat = c;
        wrap.querySelectorAll('.fchip:not(.fchip--ext)').forEach(x =>
          x.setAttribute('aria-selected', x.textContent === c ? 'true' : 'false'));
        render();
      });
      wrap.appendChild(btn);
    });

    // external-dependency toggle
    const ext = el('button', 'fchip fchip--ext', '外部依存のみ');
    ext.type = 'button';
    ext.setAttribute('aria-selected', 'false');
    ext.addEventListener('click', () => {
      extOnly = !extOnly;
      ext.setAttribute('aria-selected', extOnly ? 'true' : 'false');
      render();
    });
    wrap.appendChild(ext);
  }

  /* ---- search ---- */
  $('#search').addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    render();
  });

  /* ---- init ---- */
  $('#totalCount').textContent = DATA.length;
  buildFilters();
  render();
})();

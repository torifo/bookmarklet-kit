/* app.js — bookmarklets.js を読み、カテゴリ別カードを生成・検索・フィルタする */
(() => {
  'use strict';

  /* 折ってよいのは、助詞・句読点のあとと、括弧の前だけ。そこに幅の無い空白を置く（styles.css の keep-all と組）。
     「この・その・どの」のあとと、英数字と助詞の間（「URL に」）では折らない */
  const phrase = (t) => t
    .replace(/(\S) (?=[ぁ-ん])/g, '$1\u00A0')
    .replace(/[こそどあ]の|[をにへがでとのてはもなたるくすつ、。・」）](?![ぁ-んー、。・」）])|.(?=[（「])/g, (m) => m.length > 1 ? m : m + '\u200B');
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) texts.currentNode.data = phrase(texts.currentNode.data);

  const DATA = window.BOOKMARKLETS || [];
  if (!DATA.length) return;   // 一覧が読めないときは、index.html に書いてある案内をそのまま残す

  const ALL = 'すべて';
  const EXT = '外部サービス';
  const CATEGORIES = ['テキスト・編集', 'ブラウジング効率化', 'リサーチ', 'ユーティリティ'];
  const LEVEL = { '易': 'やさしい', '中': 'ふつう', '難': 'むずかしい' };

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* run関数 → javascript: URL（ドラッグ登録・コピー両用） */
  const toCode = (b) => 'javascript:(' + b.run.toString() + ')();';

  /* ---- state（検索の言葉は、入力欄の中身をそのまま使う） ---- */
  let activeCat = ALL;
  let extOnly = false;
  let words = [];

  /* ---- build one card ---- */
  function buildCard(b, index) {
    const card = el('div', 'card');
    card.style.setProperty('--i', index);
    card.dataset.id = b.id;

    const top = el('div', 'card__top');
    top.appendChild(el('span', 'card__id', b.id));
    if (b.apiDependent) top.appendChild(el('span', 'badge', EXT));
    card.appendChild(top);

    card.appendChild(el('h3', 'card__name', phrase(b.name)));
    card.appendChild(el('p', 'card__desc', phrase(b.description)));

    const meta = el('div', 'card__meta');
    (b.tags || []).forEach(t => meta.appendChild(el('span', 'tag', t)));
    if (b.difficulty) meta.appendChild(el('span', 'card__level', 'コードの難しさ：' + LEVEL[b.difficulty]));
    card.appendChild(meta);

    const code = toCode(b);
    const actions = el('div', 'card__actions');

    // drag anchor — href holds the javascript: URL so it registers as a bookmarklet
    // ブックマークの名前は、つかんだリンクの中の文字になる。だから中の文字はツールの名前だけにし、「ドラッグで追加」は CSS で描く
    const drag = el('a', 'btn drag');
    drag.href = code;
    drag.draggable = true;
    drag.title = 'ブックマークバーへドラッグして登録';
    drag.append(el('span', 'icon icon--lift'), el('span', 'sr-only', b.name));
    // clicking a javascript: link would execute it here — prevent that, guide instead
    drag.addEventListener('click', (e) => {
      e.preventDefault();
      toast('ここでは押しても動きません。ブックマークバーへドラッグするか、「コードをコピー」で登録してください。');
    });
    actions.appendChild(drag);

    // copy button — copies the full javascript: source (also the mobile install path)
    const copy = el('button', 'btn copy');
    copy.type = 'button';
    copy.setAttribute('aria-label', '「' + b.name + '」のコードをコピー');
    const icons = el('span', 'copy__icon');
    icons.append(el('span', 'icon icon--sheets'), el('span', 'icon icon--ribbon'));
    const labels = el('span', 'copy__label');
    labels.append(el('span', null, 'コードをコピー'), el('span', null, 'コピーしました'));
    labels.lastChild.setAttribute('aria-hidden', 'true');   // 押したあとにだけ見える文字
    copy.append(icons, labels);
    let timer;
    copy.addEventListener('click', () => copyCode(code, () => {
      copy.dataset.done = '';
      clearTimeout(timer);
      timer = setTimeout(() => delete copy.dataset.done, 2400);
      toast('「' + b.name + '」のコードをコピーしました。ブックマークの URL に貼り付けると使えます。');
    }));
    actions.appendChild(copy);

    card.appendChild(actions);
    return card;
  }

  /* ---- copy with clipboard + fallback ---- */
  function copyCode(code, ok) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(ok, () => fallbackCopy(code, ok));
    } else {
      fallbackCopy(code, ok);
    }
  }
  function fallbackCopy(code, ok) {
    const back = document.activeElement;
    const ta = el('textarea');
    ta.value = code;
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (e) { /* 下の窓で、手で写してもらう */ }
    ta.remove();
    back.focus({ preventScroll: true });
    if (copied) ok();
    else window.prompt('自動ではコピーできませんでした。下の文字を全部選んで、コピーしてください。', code);
  }

  /* ---- toast ---- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = phrase(msg);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 5000);
  }

  /* ---- filtering ---- */
  function found(b) {
    const hay = [b.id, b.name, b.description, b.category, b.apiDependent ? EXT : '', ...(b.tags || [])].join(' ').normalize('NFKC').toLowerCase();
    return words.every(w => hay.includes(w));
  }
  const matches = (b) =>
    found(b) && (activeCat === ALL || b.category === activeCat) && (!extOnly || b.apiDependent);

  /* ---- build the list once（絞り込みは、出す・隠すだけ。打つたびに全部が現れ直すのを防ぐ） ---- */
  const gallery = $('#gallery');
  gallery.textContent = '';
  let cardIndex = 0;
  const sections = CATEGORIES.map((cat, ci) => {
    const sec = el('section', 'catsec');
    const head = el('div', 'catsec__head');
    const count = el('span', 'catsec__count');
    head.append(el('span', 'catsec__no', String(ci + 1).padStart(2, '0')), el('h2', 'catsec__name', cat), count);
    const cards = el('div', 'cards');
    const items = DATA.filter(b => b.category === cat).map(b => ({ b, card: buildCard(b, cardIndex++) }));
    cards.append(...items.map(i => i.card));
    sec.append(head, cards);
    gallery.appendChild(sec);
    return { sec, count, items };
  });

  const chips = [];
  function refresh() {
    gallery.classList.remove('gallery--in');
    words = $('#search').value.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);

    let shown = 0;
    sections.forEach(({ sec, count, items }) => {
      let n = 0;
      items.forEach(({ b, card }) => {
        card.hidden = !matches(b);
        if (!card.hidden) n++;
      });
      sec.hidden = !n;
      count.textContent = n + '件';
      shown += n;
    });
    chips.forEach(({ btn, isOn }) => btn.setAttribute('aria-pressed', isOn()));
    $('#filterCount').textContent = shown === DATA.length ? '全' + shown + '件' : DATA.length + '件中' + shown + '件';

    $('#empty').hidden = shown > 0;
    if (!shown) explainEmpty();

    // 下まで流してから絞り込むと、短くなった一覧の途中に取り残される。一覧の頭へ戻す
    if (gallery.getBoundingClientRect().top < $('#toolbar').offsetHeight - 2) gallery.scrollIntoView({ behavior: 'instant' });
  }

  /* 0 件のとき：何と何が重なって 0 件なのかと、次に押す所を出す */
  function explainEmpty() {
    const q = $('#search').value.trim();
    const place = [activeCat !== ALL && activeCat, extOnly && EXT].filter(Boolean).map(s => '「' + s + '」').join('と');
    const rest = DATA.filter(found).length;
    $('#emptyText').textContent = phrase(
      !rest ? '「' + q + '」に合うツールは見つかりませんでした。短い言葉や、別の言い方で探してみてください。'
      : q ? '「' + q + '」に合うツールは、' + place + 'の中にはありません。'
      : place + 'の両方に当てはまるツールはありません。');
    $('#emptyBtn').textContent = rest ? '絞り込みをやめる（' + rest + '件）' : '検索をやめて、全部見る';
  }
  $('#emptyBtn').addEventListener('click', () => {
    if (!DATA.some(found)) $('#search').value = '';
    activeCat = ALL;
    extOnly = false;
    refresh();
    chips[0].btn.focus({ preventScroll: true });   // 押したボタンは消えるので、「すべて」へ移る
  });

  /* ---- filter chips ---- */
  function addChip(label, isOn, press) {
    const row = $('#filters');
    const btn = el('button', 'btn fchip', label);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      press();
      refresh();
      row.scrollTo({ left: btn.offsetLeft - (row.clientWidth - btn.offsetWidth) / 2 });   // 横に流れる幅では、押した札を真ん中へ
    });
    row.appendChild(btn);
    chips.push({ btn, isOn });
  }
  [ALL, ...CATEGORIES].forEach(c => addChip(c, () => activeCat === c, () => { activeCat = c; }));
  addChip(EXT, () => extOnly, () => { extOnly = !extOnly; });

  /* ---- search ---- */
  $('#search').addEventListener('input', refresh);
  // スマホ：打っている間も結果が見えるように帯を上へ寄せ、確定したらキーボードを閉じる
  $('#search').addEventListener('focus', () => {
    if (matchMedia('(hover: none)').matches) $('#toolbar').scrollIntoView();
  });
  $('#search').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) e.target.blur();
  });

  /* ---- init ---- */
  refresh();
  gallery.classList.add('gallery--in');   // カードが順に現れるのは、最初の 1 回だけ
  $('#totalCount').textContent = DATA.length;
  $('#tally').hidden = $('#toolbar').hidden = false;
})();

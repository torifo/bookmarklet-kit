/*
 * bookmarklets.js — ブックマークレット・ギャラリーの単一データソース
 *
 * 各エントリの `run` は「実際に動く関数」として書く。
 * app.js が `javascript:(${run.toString()})();` を生成して
 *   - <a> の href（ドラッグ登録用）
 *   - 「コードをコピー」ボタン
 * の両方に流し込む。
 *
 * この方式なら正規表現やクォートを文字列エスケープせずに書けるため、
 * \s などが壊れる事故が起きない。新規追加はこの配列に1オブジェクト足すだけ。
 *
 * フィールド: id / category / name / description / tags / apiDependent / difficulty / status / run
 */
window.BOOKMARKLETS = [
  /* ───────── テキスト・編集 ───────── */
  {
    id: 'markdown-link-copy',
    category: 'テキスト・編集',
    name: 'Markdownリンクコピー',
    description: '閲覧中ページの「タイトル」と「URL」を [タイトル](URL) の形でコピー。',
    tags: ['copy', 'share', 'markdown'],
    difficulty: '易',
    status: 'stable',
    run: () => { const s = '[' + document.title + '](' + location.href + ')'; if (navigator.clipboard) { navigator.clipboard.writeText(s).then(() => alert('コピーしました:\n' + s)); } else { prompt('コピーしてください', s); } }
  },
  {
    id: 'char-count',
    category: 'テキスト・編集',
    name: 'ページの文字数カウント',
    description: 'ページ内の純粋な文字数（空白を除く）をポップアップ表示。',
    tags: ['text'],
    difficulty: '易',
    status: 'stable',
    run: () => { const t = (document.body.innerText || '').replace(/\s/g, ''); alert('文字数(空白除く): ' + t.length); }
  },
  {
    id: 'design-mode-toggle',
    category: 'テキスト・編集',
    name: 'デザインモード ON/OFF',
    description: '閲覧中のWebサイトの文字を直接書き換え・編集できるようにする（再実行でOFF）。',
    tags: ['edit'],
    difficulty: '易',
    status: 'stable',
    run: () => { document.designMode = document.designMode === 'on' ? 'off' : 'on'; alert('デザインモード: ' + document.designMode); }
  },
  {
    id: 'reading-time',
    category: 'テキスト・編集',
    name: '読了時間・単語数',
    description: '本文の文字数・英単語数から読了時間を概算して表示。',
    tags: ['text', 'reading'],
    difficulty: '中',
    status: 'stable',
    run: () => { const t = (document.body.innerText || '').trim(); const cjk = (t.match(/[　-鿿぀-ヿ]/g) || []).length; const w = (t.match(/[A-Za-z0-9]+/g) || []).length; const chars = t.replace(/\s/g, '').length; const min = Math.max(1, Math.round(cjk / 500 + w / 250)); alert('文字数: ' + chars + '  / 英単語: ' + w + '\n読了目安: 約' + min + '分'); }
  },
  {
    id: 'copy-as-quote',
    category: 'テキスト・編集',
    name: '引用Markdownコピー',
    description: '選択したテキストを各行 "> " 付きの引用Markdownとしてコピー。',
    tags: ['copy', 'markdown'],
    difficulty: '易',
    status: 'stable',
    run: () => { const s = ('' + (window.getSelection ? getSelection() : '')).trim(); if (!s) { alert('テキストを選択してください'); return; } const q = s.split('\n').map(l => '> ' + l).join('\n'); if (navigator.clipboard) { navigator.clipboard.writeText(q).then(() => alert('引用形式でコピーしました')); } else { prompt('コピー', q); } }
  },

  /* ───────── ブラウジング効率化 ───────── */
  {
    id: 'playback-speed',
    category: 'ブラウジング効率化',
    name: '動画の再生速度チェンジャー',
    description: 'YouTube等の動画速度を任意の倍率（1.25倍・3倍など）に変更。',
    tags: ['video'],
    difficulty: '易',
    status: 'stable',
    run: () => { const v = document.querySelector('video'); if (!v) { alert('動画が見つかりません'); return; } const r = prompt('再生速度（倍率）を入力', v.playbackRate); if (r) { v.playbackRate = parseFloat(r); } }
  },
  {
    id: 'reveal-password',
    category: 'ブラウジング効率化',
    name: 'パスワード覗き見',
    description: 'ログイン画面などの ●●● で隠れたパスワードを一時的に可視化。',
    tags: ['form'],
    difficulty: '易',
    status: 'stable',
    run: () => { let n = 0; document.querySelectorAll('input[type=password]').forEach(i => { i.type = 'text'; n++; }); alert(n + '件のパスワードを表示しました'); }
  },
  {
    id: 'dark-mode-force',
    category: 'ブラウジング効率化',
    name: 'ダークモード強制',
    description: '任意のサイトを強制的にダーク化（再実行で解除）。',
    tags: ['reading', 'theme'],
    difficulty: '易',
    status: 'stable',
    run: () => { const id = '__bm_dark__'; const e = document.getElementById(id); if (e) { e.remove(); return; } const s = document.createElement('style'); s.id = id; s.textContent = 'html{filter:invert(1) hue-rotate(180deg)!important;background:#fafafa!important}img,video,iframe,canvas,svg,[style*="background-image"]{filter:invert(1) hue-rotate(180deg)!important}'; document.documentElement.appendChild(s); }
  },
  {
    id: 'reader-mode',
    category: 'ブラウジング効率化',
    name: 'リーダーモード',
    description: '広告・装飾を隠し、本文だけを読みやすいレイアウトで表示。',
    tags: ['reading'],
    difficulty: '中',
    status: 'stable',
    run: () => { const cand = document.querySelector('article') || document.querySelector('main') || Array.from(document.querySelectorAll('div,section')).sort((a, b) => b.innerText.length - a.innerText.length)[0]; if (!cand) { alert('本文が見つかりません'); return; } const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;background:#fbf8f1;color:#222;overflow:auto;z-index:2147483647;padding:6vh 0'; const c = document.createElement('div'); c.style.cssText = 'max-width:40em;margin:0 auto;padding:0 1.4em;font:19px/1.9 Georgia,"Times New Roman",serif'; c.innerHTML = cand.innerHTML; const x = document.createElement('button'); x.textContent = '✕ 閉じる'; x.style.cssText = 'position:fixed;top:1.2em;right:1.2em;padding:.5em 1em;cursor:pointer'; x.onclick = () => o.remove(); o.appendChild(x); o.appendChild(c); document.body.appendChild(o); }
  },
  {
    id: 'unlock-copy',
    category: 'ブラウジング効率化',
    name: 'コピー＆右クリック解除',
    description: 'サイトの選択禁止・右クリック禁止・コピー禁止を解除。',
    tags: ['copy'],
    difficulty: '中',
    status: 'stable',
    run: () => { const d = document;['copy', 'contextmenu', 'selectstart', 'mousedown', 'mouseup', 'dragstart', 'cut'].forEach(e => { d['on' + e] = null; if (d.body) d.body['on' + e] = null; d.addEventListener(e, ev => ev.stopPropagation(), true); }); const s = d.createElement('style'); s.textContent = '*{user-select:auto!important;-webkit-user-select:auto!important;-webkit-touch-callout:default!important}'; d.documentElement.appendChild(s); alert('コピー・右クリック・選択の制限を解除しました'); }
  },
  {
    id: 'focus-reading',
    category: 'ブラウジング効率化',
    name: '集中リーディング',
    description: 'ビューポート中央以外を薄暗くして読書に集中（再実行で解除）。',
    tags: ['reading'],
    difficulty: '易',
    status: 'stable',
    run: () => { const id = '__bm_focus__'; const e = document.getElementById(id); if (e) { e.remove(); return; } const o = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,0) 38%,rgba(0,0,0,0) 62%,rgba(0,0,0,.72))'; document.body.appendChild(o); }
  },

  /* ───────── リサーチ ───────── */
  {
    id: 'deepl-translate',
    category: 'リサーチ',
    name: '選択テキストをDeepLで翻訳',
    description: '選択したテキストを保持したまま、別タブでDeepL翻訳を開く。',
    tags: ['translate'],
    apiDependent: true,
    difficulty: '易',
    status: 'stable',
    run: () => { const s = ('' + (window.getSelection ? getSelection() : '')).trim() || prompt('翻訳するテキスト'); if (s) { window.open('https://www.deepl.com/translator#auto/ja/' + encodeURIComponent(s), '_blank'); } }
  },
  {
    id: 'extract-links',
    category: 'リサーチ',
    name: '全リンク抽出',
    description: 'ページ内の全 href（重複除去）を一覧テキストとして別タブに表示。',
    tags: ['links', 'dev'],
    difficulty: '易',
    status: 'stable',
    run: () => { const u = Array.from(new Set(Array.from(document.querySelectorAll('a[href]')).map(a => a.href))); const w = window.open('', '_blank'); w.document.write('<title>Links (' + u.length + ')</title><body style="font:13px monospace;padding:1em"><h3>' + u.length + ' links</h3><pre>' + u.map(x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('\n') + '</pre>'); w.document.close(); }
  },
  {
    id: 'wayback',
    category: 'リサーチ',
    name: 'Wayback Machineで開く',
    description: '現在URLの過去版を archive.org（Wayback Machine）で開く。',
    tags: ['archive'],
    apiDependent: true,
    difficulty: '易',
    status: 'stable',
    run: () => { window.open('https://web.archive.org/web/*/' + location.href, '_blank'); }
  },
  {
    id: 'read-aloud',
    category: 'リサーチ',
    name: '選択テキスト読み上げ',
    description: '選択した文章をブラウザ内蔵の音声で読み上げる（外部サービスは使わない）。',
    tags: ['tts', 'a11y'],
    difficulty: '中',
    status: 'stable',
    run: () => { const s = ('' + (window.getSelection ? getSelection() : '')).trim(); if (!s) { alert('読み上げるテキストを選択してください'); return; } if (!window.speechSynthesis) { alert('このブラウザは読み上げ非対応です'); return; } speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = document.documentElement.lang || 'ja-JP'; speechSynthesis.speak(u); }
  },
  {
    id: 'ogp-preview',
    category: 'リサーチ',
    name: 'OGPプレビュー',
    description: 'og:* メタを読み取り、SNSシェアカード風のプレビューを表示。',
    tags: ['seo', 'dev'],
    difficulty: '中',
    status: 'stable',
    run: () => { const e = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';'); const g = p => { const m = document.querySelector('meta[property="' + p + '"]') || document.querySelector('meta[name="' + p + '"]'); return m ? m.content : ''; }; const t = e(g('og:title') || document.title), d = e(g('og:description')), i = e(g('og:image')), u = e(g('og:url') || location.href); const w = window.open('', '_blank', 'width=440,height=560'); w.document.write('<title>OGP Preview</title><body style="font:14px sans-serif;margin:0;background:#eee"><div style="max-width:400px;margin:16px auto;background:#fff;border:1px solid #ddd;border-radius:10px;overflow:hidden">' + (i ? '<img src="' + i + '" style="width:100%;display:block">' : '') + '<div style="padding:14px"><div style="color:#888;font-size:12px">' + u + '</div><div style="font-weight:700;margin:4px 0">' + t + '</div><div style="color:#555">' + d + '</div></div></div>'); w.document.close(); }
  },
  {
    id: 'regex-highlight',
    category: 'リサーチ',
    name: '正規表現ハイライト',
    description: '入力した正規表現にマッチする箇所をページ内で黄色く強調。',
    tags: ['search', 'dev'],
    difficulty: '中',
    status: 'stable',
    run: () => { const p = prompt('ハイライトする正規表現'); if (!p) return; let re; try { re = new RegExp(p, 'gi'); } catch (err) { alert('不正な正規表現です'); return; } const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); const ns = []; while (w.nextNode()) ns.push(w.currentNode); let c = 0; ns.forEach(n => { const pn = n.parentNode; if (!pn || !n.nodeValue.trim() || ['SCRIPT', 'STYLE', 'TEXTAREA'].indexOf(pn.nodeName) >= 0) return; const esc = n.nodeValue.replace(/[&<]/g, m => m === '&' ? '&amp;' : '&lt;'); re.lastIndex = 0; if (!re.test(esc)) return; re.lastIndex = 0; const span = document.createElement('span'); span.innerHTML = esc.replace(re, m => { c++; return '<mark style="background:#ffe14d;color:#000">' + m + '</mark>'; }); pn.replaceChild(span, n); }); alert(c + '件ハイライトしました'); }
  },

  /* ───────── ユーティリティ ───────── */
  {
    id: 'open-on-mobile-qr',
    category: 'ユーティリティ',
    name: '今見ているページをスマホで開く（QR）',
    description: '現在URLのQRコードを別ウィンドウで生成し、スマホへ送る。URLは、QRを作る外部サイト（qrserver.com）に渡る。',
    tags: ['qr', 'mobile'],
    apiDependent: true,
    difficulty: '易',
    status: 'stable',
    run: () => { window.open('https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=' + encodeURIComponent(location.href), '_blank', 'width=320,height=360'); }
  },
  {
    id: 'kill-fixed-bars',
    category: 'ユーティリティ',
    name: '邪魔な固定バーを消す',
    description: 'スクロール追従する固定/stickyヘッダー・フッター等を非表示（再実行で復元）。',
    tags: ['reading'],
    difficulty: '易',
    status: 'stable',
    run: () => { const k = '__bm_killfixed__'; if (window[k]) { window[k].forEach(o => { o.el.style.display = o.d; }); window[k] = null; return; } const arr = []; document.querySelectorAll('body *').forEach(el => { const p = getComputedStyle(el).position; if (p === 'fixed' || p === 'sticky') { arr.push({ el: el, d: el.style.display }); el.style.display = 'none'; } }); window[k] = arr; alert(arr.length + '件の固定要素を非表示にしました（再実行で復元）'); }
  },
  {
    id: 'xray-outline',
    category: 'ユーティリティ',
    name: '全要素レイアウト崩れチェック（X線モード）',
    description: '全要素に深さ別の色枠を付け、重なり・はみ出しを可視化（再実行で解除）。',
    tags: ['dev', 'css'],
    difficulty: '易',
    status: 'stable',
    run: () => { const id = '__bm_xray__'; const e = document.getElementById(id); if (e) { e.remove(); return; } const s = document.createElement('style'); s.id = id; const c = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6']; let sel = 'body', css = ''; for (let i = 0; i < c.length; i++) { sel += ' *'; css += sel + '{outline:1px solid ' + c[i] + '!important}'; } s.textContent = css; document.documentElement.appendChild(s); }
  },
  {
    id: 'list-images',
    category: 'ユーティリティ',
    name: '全画像を一覧表示',
    description: 'ページ内の全画像をグリッド表示。クリックで原寸を別タブで開く。',
    tags: ['images'],
    difficulty: '中',
    status: 'stable',
    run: () => { const imgs = Array.from(document.images).filter(i => i.currentSrc || i.src); if (!imgs.length) { alert('画像が見つかりません'); return; } const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(20,18,16,.94);overflow:auto;z-index:2147483647;padding:54px 12px 12px;display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start'; const x = document.createElement('button'); x.textContent = '✕ 閉じる'; x.style.cssText = 'position:fixed;top:12px;right:12px;padding:.4em .9em;cursor:pointer'; x.onclick = () => o.remove(); o.appendChild(x); imgs.forEach(i => { const a = document.createElement('a'); a.href = i.currentSrc || i.src; a.target = '_blank'; a.title = a.href; const m = new Image(); m.src = a.href; m.style.cssText = 'max-width:170px;max-height:170px;background:#fff;border-radius:4px'; a.appendChild(m); o.appendChild(a); }); document.body.appendChild(o); }
  },
  {
    id: 'toggle-css',
    category: 'ユーティリティ',
    name: 'CSS全無効化',
    description: 'すべてのスタイルシートを無効化し、無装飾HTMLを確認（再実行で復帰）。',
    tags: ['dev', 'css'],
    difficulty: '易',
    status: 'stable',
    run: () => { const ss = document.styleSheets; let on = false; for (let i = 0; i < ss.length; i++) { if (!ss[i].disabled) { on = true; break; } } for (let i = 0; i < ss.length; i++) { try { ss[i].disabled = on; } catch (e) { } } }
  },
  {
    id: 'heading-outline',
    category: 'ユーティリティ',
    name: '見出しアウトライン',
    description: 'h1〜h6 のツリーをサイドパネル表示。クリックでその見出しへスクロール。',
    tags: ['seo', 'a11y', 'dev'],
    difficulty: '中',
    status: 'stable',
    run: () => { const id = '__bm_outline__'; const ex = document.getElementById(id); if (ex) { ex.remove(); return; } const hs = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')); if (!hs.length) { alert('見出しが見つかりません'); return; } const o = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;top:0;right:0;bottom:0;width:330px;background:#fff;color:#222;border-left:3px solid #e0452a;overflow:auto;z-index:2147483647;padding:44px 14px 14px;font:13px/1.5 sans-serif;box-shadow:-8px 0 24px rgba(0,0,0,.2)'; const x = document.createElement('button'); x.textContent = '✕'; x.style.cssText = 'position:absolute;top:8px;right:10px;cursor:pointer'; x.onclick = () => o.remove(); o.appendChild(x); hs.forEach(h => { const lv = +h.tagName[1]; const d = document.createElement('div'); d.textContent = 'H' + lv + '  ' + (h.innerText || '').trim().slice(0, 46); d.style.cssText = 'padding:4px 4px 4px ' + ((lv - 1) * 14 + 4) + 'px;cursor:pointer;border-bottom:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'; d.onclick = () => h.scrollIntoView({ behavior: 'smooth', block: 'center' }); o.appendChild(d); }); document.body.appendChild(o); }
  },
  {
    id: 'flag-no-alt',
    category: 'ユーティリティ',
    name: 'alt無し画像を赤枠',
    description: 'alt属性が欠落した画像を赤枠で、alt有りを緑枠で表示（a11yチェック）。',
    tags: ['a11y', 'dev'],
    difficulty: '易',
    status: 'stable',
    run: () => { let bad = 0, ok = 0; document.querySelectorAll('img').forEach(i => { if (!i.alt || !i.alt.trim()) { i.style.outline = '3px solid #e0452a'; i.style.outlineOffset = '-3px'; bad++; } else { i.style.outline = '3px solid #2ecc71'; i.style.outlineOffset = '-3px'; ok++; } }); alert('alt無し: ' + bad + '件（赤枠）\nalt有り: ' + ok + '件（緑枠）'); }
  },
  {
    id: 'contrast-check',
    category: 'ユーティリティ',
    name: 'コントラスト比チェッカ',
    description: 'クリックした要素の文字色/背景色のWCAGコントラスト比とAA判定を表示。',
    tags: ['a11y', 'dev', 'color'],
    difficulty: '中',
    status: 'stable',
    run: () => { alert('コントラストを調べたい要素をクリックしてください'); const lum = rgb => { const a = rgb.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }; const parse = c => (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); const h = ev => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener('click', h, true); let el = ev.target, bg = [255, 255, 255]; while (el) { const b = parse(getComputedStyle(el).backgroundColor); if (b.length >= 3 && b[3] !== 0) { bg = b; break; } el = el.parentElement; } const fg = parse(getComputedStyle(ev.target).color); const L1 = lum(fg), L2 = lum(bg); const r = ((Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05)).toFixed(2); alert('コントラスト比: ' + r + ':1\n通常テキストAA(4.5:1) ' + (r >= 4.5 ? '✓ OK' : '✗ NG') + '\n大きい文字AA(3:1) ' + (r >= 3 ? '✓ OK' : '✗ NG')); }; document.addEventListener('click', h, true); }
  },
  {
    id: 'fill-dummy',
    category: 'ユーティリティ',
    name: 'フォーム自動入力',
    description: 'name/email/tel等の入力欄にダミー値を一括投入（フォーム検証用）。',
    tags: ['form', 'dev'],
    difficulty: '中',
    status: 'stable',
    run: () => { const r = Math.floor(Math.random() * 9000 + 1000); document.querySelectorAll('input,textarea,select').forEach(i => { const t = (i.type || '').toLowerCase(); if (['hidden', 'submit', 'button', 'file', 'image', 'reset'].indexOf(t) >= 0) return; if (i.tagName === 'SELECT') { if (i.options.length > 1) i.selectedIndex = 1; } else if (t === 'checkbox' || t === 'radio') { i.checked = true; } else if (t === 'email') { i.value = 'test' + r + '@example.com'; } else if (t === 'tel') { i.value = '090-1234-' + r; } else if (t === 'number' || t === 'range') { i.value = r; } else if (t === 'url') { i.value = 'https://example.com'; } else if (t === 'date') { i.value = '2026-01-01'; } else if (t === 'password') { i.value = 'Passw0rd!' + r; } else { i.value = 'テスト' + r; } i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); alert('フォームにダミー値を入力しました'); }
  },
  {
    id: 'share-scroll',
    category: 'ユーティリティ',
    name: 'スクロール位置を共有',
    description: '選んだ文（選んでいないときは、いま見ている所の見出し）が開くURLをコピー。送った相手も、そこから読める。',
    tags: ['share'],
    difficulty: '中',
    status: 'stable',
    // 語の途中から始まる文は、開いた側のブラウザが見つけられない。語の切れ目まで広げ、ページの中で最初に出てくる文かを確かめてから使う。
    // '%2D' とつなげて書くと、ブックマークから動かすときに '-' へ戻るので、2 つに分けてある
    run: () => { const S = getSelection(), picked = String(S).trim(), y = e => e.getBoundingClientRect().top; const no = why => alert('この場所を指すURLは作れませんでした。\n' + why + '選んでから、もう一度押してください。'); const r = picked ? S.getRangeAt(0).cloneRange() : document.createRange(); let id = '', name, tries; if (picked) { const word = (n, i) => n.data && new Intl.Segmenter(undefined, { granularity: 'word' }).segment(n.data).containing(i); const a = word(r.startContainer, r.startOffset), z = word(r.endContainer, r.endOffset - 1); if (a) r.setStart(r.startContainer, a.index); if (z) r.setEnd(r.endContainer, z.index + z.segment.length); S.removeAllRanges(); S.addRange(r); const t = String(S).trim().split(/\s*[\n\t]\s*/)[0]; name = (/^.{15,}?([。！？]|[.!?](?= ))/.exec(t) || [t])[0]; tries = [name]; } else { const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => { if (!h.getClientRects().length || !h.innerText.trim() || y(h) > innerHeight) return false; for (let e = h; e; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return false; return true; }).sort((a, b) => y(a) - y(b)); const h = hs.filter(h => y(h) < innerHeight / 3).pop() || hs[0]; if (!h) { no('近くに、目印にできる見出しがありません。伝えたい文を'); return; } r.selectNodeContents(h); name = h.innerText.replace(/\s+/g, ' ').trim(); const w = document.createTreeWalker(h, 4), ts = []; while (w.nextNode()) ts.push(w.currentNode.data.trim()); tries = [name, ts.sort((a, b) => b.length - a.length)[0]]; const e = !/^#[!/]/.test(location.hash) && [h.closest('[id]'), h.querySelector('[id]')].find(e => e && document.getElementById(e.id) === e && Math.abs(y(e) - y(h)) < 200); if (e) id = e.id; } let hit; if (!id) { const back = []; for (let e = r.startContainer; e; e = e.parentNode) if (e.scrollTo) back.push([e, e.scrollTop]); hit = tries.find(t => { S.collapse(document.body, 0); return window.find(t) && r.comparePoint(S.anchorNode, S.anchorOffset) === 0; }); S.removeAllRanges(); if (picked) S.addRange(r); back.forEach(([e, top]) => e.scrollTo({ top, behavior: 'instant' })); if (!hit) { no('同じ言葉が、ページの前のほうにもあるときなどに起きます。別の文を'); return; } } const u = location.href.split('#')[0] + (id ? '#' + encodeURIComponent(id) : (location.hash || '#') + ':~:text=' + encodeURIComponent(hit).replace(/-/g, '%' + '2D')); const q = (picked ? '選んだ文' : '見出し') + '「' + name.slice(0, 30) + (name.length > 30 ? '…' : '') + '」の所が開くURL'; const ask = () => prompt(q + 'です。コピーしてください。', u); if (navigator.clipboard) { navigator.clipboard.writeText(u).then(() => alert(q + 'をコピーしました。' + (id ? '' : '\nページの作りによっては、先頭が開くことがあります。送る前に、新しいタブで開いて確かめてください。') + (picked ? '' : '\nもっと細かく伝えたいときは、文を選んでから押してください。')), ask); } else { ask(); } }
  },
  {
    id: 'page-weight',
    category: 'ユーティリティ',
    name: 'ページ重量・DOM数',
    description: 'リソース数・転送量・DOMノード数・読み込み時間を表示。',
    tags: ['perf', 'dev'],
    difficulty: '中',
    status: 'stable',
    run: () => { const res = performance.getEntriesByType('resource'); let bytes = 0; res.forEach(r => { bytes += r.transferSize || 0; }); const dom = document.getElementsByTagName('*').length; const mb = (bytes / 1048576).toFixed(2); const nav = performance.getEntriesByType('navigation')[0]; const load = nav ? Math.round(nav.duration) : 0; alert('リソース数: ' + res.length + '件\n転送量: ' + mb + ' MB\nDOMノード数: ' + dom + '\n読み込み時間: ' + load + 'ms'); }
  }
];

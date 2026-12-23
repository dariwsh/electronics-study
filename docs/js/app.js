(function () {
  const view = document.getElementById('view');
  const COLORS = ['#1c1c1c', '#7a4320', '#d3302f', '#ef7d1a', '#f2c81f', '#2f9447', '#2b62c9', '#7d47b5', '#8b8f94', '#f7f7f4'];
  window.bands = n => {
    const d = String(n).padStart(2, '0');
    return `<span class="res" dir="ltr" aria-hidden="true"><i style="background:${COLORS[d[0]]}"></i><i style="background:${COLORS[d[1]]}"></i></span>`;
  };
  window.partRow = id => {
    const p = PARTS[id];
    return `<li><label><input type="checkbox" data-buy="${id}" ${Store.get('bought', id) ? 'checked' : ''}><span><b>${esc(p.name)}</b> × ${p.qty}<small>${esc(p.why)}</small></span></label></li>`;
  };
  let toastT;
  const toast = t => { const e = document.getElementById('toast'); e.textContent = t; e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { e.className = ''; }, 3500); };

  function connectBox() {
    if (Videos.state === 'ready') return `<p class="conn ok">الفيديوهات متوصلة: ${Videos.count()} من ${PLAYLIST.length}. <button class="link" data-connect>غيّر الفولدر</button></p>`;
    if (Videos.state === 'locked') return '<div class="conn"><button class="btn" data-unlock>افتح الفيديوهات</button><p>دوسة واحدة عشان المتصفح يسمح بالفولدر تاني.</p></div>';
    return `<div class="conn"><button class="btn" data-connect>وصّل فولدر الفيديوهات</button><p>${Videos.canFolder ? 'اختار: snaptube ثم download ثم SnapTube Video، وبعدها "استخدام هذا المجلد".' : 'علّم على كل الفيديوهات في فولدر SnapTube Video.'} الفيديوهات بتفضل على موبايلك.</p></div>`;
  }
  function home() {
    const done = Store.count('done'), next = PLAYLIST.find(p => !Store.get('done', p.n)) || PLAYLIST[0];
    view.innerHTML = `<section class="hero"><h1>${done ? `خلصت ${done} من ${PLAYLIST.length}` : '75 فيديو، واحدة واحدة'}</h1>
      <progress max="${PLAYLIST.length}" value="${done}" aria-label="تقدمك"></progress>
      <p>اسمع الفيديو، اقرا الشرح، طبّق بإيدك، وحل الكويز.</p><a class="btn" href="#/l/${next.n}">${done ? 'كمّل' : 'ابدأ'}: ${esc(next.title)}</a></section>
      ${connectBox()}
      <ol class="cards">${PLAYLIST.map(p => {
        const q = Store.get('quiz', p.n);
        const st = Store.get('done', p.n) ? '<em class="d">خلصته ✓</em>' : LESSONS[p.n] ? '<em>شرح وكويز</em>' : '<em class="s">فيديو بس</em>';
        return `<li><a href="#/l/${p.n}">${bands(p.n)}<b class="n">${p.n}</b><span class="t">${esc(p.title)}</span><span class="m">${Math.round(p.sec / 60)} د ${st}${q !== undefined ? ` <em>كويز ${q}%</em>` : ''}</span></a></li>`;
      }).join('')}</ol><p class="hint foot">الخطين الملونين على كل كارت هم رقمه بكود ألوان المقاومات. هتحفظ الألوان من غير ما تحس.</p>`;
  }
  function shop() {
    const used = {};
    Object.keys(LESSONS).forEach(n => LESSONS[n].lab.buy.forEach(id => (used[id] = used[id] || []).push(n)));
    const ids = Object.keys(PARTS).filter(id => used[id]);
    view.innerHTML = `<section><h1>المشتريات</h1><p>كل اللي محتاجه للدروس المكتوبة لحد دلوقتي. اشتري مرة واحدة وعلّم على اللي جبته.</p>
      <ul class="buy">${ids.map(id => partRow(id).replace('</small>', ` · درس ${used[id].join('، ')}</small>`)).join('')}</ul>
      <p class="hint">أي محل إلكترونيات هيعرفها بالاسم ده. لو هتأجل حاجة، خلي الملتيميتر آخر حاجة تأجلها.</p></section>`;
  }
  function route() {
    releaseVideo();
    const m = location.hash.match(/^#\/l\/(\d+)$/), n = m && +m[1];
    if (n >= 1 && n <= PLAYLIST.length) { renderLesson(view, n); document.title = `${n} - ${PLAYLIST[n - 1].title}`; }
    else if (location.hash === '#/shop') { shop(); document.title = 'المشتريات'; }
    else { home(); document.title = 'كورس الإلكترونيات'; }
    scrollTo(0, 0);
  }
  const afterVideos = () => { const m = location.hash.match(/^#\/l\/(\d+)$/); if (m) refreshVideo(+m[1]); else if (location.hash !== '#/shop') home(); };

  document.addEventListener('change', e => { const id = e.target.dataset && e.target.dataset.buy; if (id) Store.set('bought', id, e.target.checked); });
  document.addEventListener('click', async e => {
    try {
      if (e.target.closest('[data-unlock]')) { if (await Videos.unlock()) afterVideos(); else toast('محتاج تسمح بالفولدر عشان الفيديو يشتغل.'); }
      else if (e.target.closest('[data-connect]')) {
        if (Videos.canFolder) { const c = await Videos.pickFolder(); toast(c ? `اتوصل ${c} فيديو.` : 'ملقيتش فيديوهات الكورس في الفولدر ده.'); afterVideos(); }
        else {
          const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'video/*';
          i.onchange = () => { const c = Videos.useFiles(i.files); toast(c ? `اتوصل ${c} فيديو.` : 'ملقيتش فيديوهات الكورس.'); afterVideos(); };
          i.click();
        }
      }
    } catch (err) { if (err.name !== 'AbortError') toast('حصلت مشكلة في فتح الفولدر. جرب تاني.'); }
  });
  addEventListener('hashchange', route);
  Videos.restore().then(route, route);

  if ('serviceWorker' in navigator && isSecureContext) {
    const first = !navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (first) toast('الصفحة اتحفظت. تقدر تفتحها من غير نت.'); }).catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  }
})();

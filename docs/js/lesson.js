// رسم صفحة الدرس: فيديو، شرح، تطبيق، كويز.
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sup = s => s.replace(/\^([-−]?\d+)/g, '<sup>$1</sup>');
  const fmt = window.fmt = s => esc(s)
    .replace(/\{\{(.+?)\}\}/g, (_, x) => `<bdi class="f" dir="${/[\u0600-\u06FF]/.test(x) ? 'rtl' : 'ltr'}">${sup(x)}</bdi>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const cell = s => sup(fmt(s));
  const table = t => `<div class="tbl"><table><tr>${t[0].map(c => `<th>${cell(c)}</th>`).join('')}</tr>${t.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td><bdi>${cell(c)}</bdi></td>` : `<th scope="row">${cell(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
  const list = (a, tag = 'ul', cls = '') => `<${tag} class="${cls}">${a.map(x => `<li>${fmt(x)}</li>`).join('')}</${tag}>`;
  const paras = a => (a || []).map(x => `<p>${fmt(x)}</p>`).join('');
  let url = null;

  window.releaseVideo = () => { if (url) URL.revokeObjectURL(url); url = null; };

  async function video(box, p) {
    const yt = `<a class="link" href="https://www.youtube.com/watch?v=${p.id}" target="_blank" rel="noopener">افتحه من يوتيوب (محتاج نت)</a>`;
    if (Videos.state === 'ready' && Videos.has(p.n)) {
      let f;
      try { f = await Videos.file(p.n); } catch (e) { f = null; }
      if (!box.isConnected) return;
      if (f) {
        releaseVideo(); url = URL.createObjectURL(f);
        box.innerHTML = `<video controls playsinline preload="metadata"></video><div class="speeds" role="group" aria-label="سرعة الفيديو">${[1, 1.25, 1.5, 2].map(s => `<button data-s="${s}">${s}×</button>`).join('')}</div>`;
        const v = box.querySelector('video');
        const speed = s => { Store.speed = s; v.playbackRate = s; box.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s)); };
        v.src = url;
        v.onloadedmetadata = () => {
          speed(Store.speed); const t = Store.get('pos', p.n); if (t && t < v.duration - 20) v.currentTime = t;
          if (v.duration < p.sec * 0.9) box.insertAdjacentHTML('beforeend', '<p class="warn">الملف ده شكله نازل ناقص. نزّله تاني.</p>');
        };
        let last = 0;
        v.ontimeupdate = () => { if (Math.abs(v.currentTime - last) > 5) { last = v.currentTime; Store.set('pos', p.n, Math.floor(last)); } };
        v.onerror = () => { box.innerHTML = `<p class="warn">الملف ده مش راضي يشتغل، غالبًا نازل ناقص. نزّله تاني.</p>${yt}`; };
        box.querySelector('.speeds').onclick = e => { if (e.target.dataset.s) speed(+e.target.dataset.s); };
        return;
      }
    }
    const name = `<p>رقمه على موبايلك: <b>${String(p.n).padStart(2, '0')}</b></p>`;
    if (Videos.state === 'locked') box.innerHTML = `<button class="btn" data-unlock>شغّل الفيديو من الموبايل</button>${name}`;
    else if (Videos.state === 'ready') box.innerHTML = `<p class="warn">الفيديو ده مش موجود في الفولدر.</p>${name}${yt}`;
    else box.innerHTML = `<button class="btn" data-connect>وصّل فولدر الفيديوهات</button>${name}${yt}`;
  }


  // فيديو التطبيق العملي: مش بيتحمل غير لما تدوس، علشان النت.
  function practical(box, v) {
    const url = `https://www.youtube.com/watch?v=${v.id}`;
    const min = Math.max(1, Math.round(v.sec / 60));
    box.querySelector('.pv').innerHTML = `<button class="pthumb" aria-label="شغّل فيديو التجربة"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span>▶ شغّل التجربة (محتاج نت)</span></button>`;
    box.querySelector('.pthumb').onclick = () => {
      box.querySelector('.pv').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    };
    box.querySelector('.pmeta').innerHTML = `${esc(v.title)}${v.sec ? ` · ${min} دقيقة` : ''} · قناة ${esc(v.by)}${v.lang ? ` · ${esc(v.lang)}` : ''} · <a class="link" href="${url}" target="_blank" rel="noopener">افتحه من يوتيوب</a>`;
  }

  function quiz(box, n, qs, key = 'quiz') {
    let right = 0, left = qs.length;
    box.innerHTML = qs.map((q, i) => {
      const o = q.o.map((t, k) => [t, k]).sort(() => Math.random() - 0.5);
      return `<fieldset data-q="${i}"><legend><span>${i + 1}</span> ${fmt(q.q)}</legend>${o.map(([t, k]) => `<button class="opt" data-k="${k}"><bdi>${fmt(t)}</bdi></button>`).join('')}<p class="why" hidden></p></fieldset>`;
    }).join('') + '<div class="score" role="status"></div>';
    box.onclick = e => {
      if (e.target.closest('[data-again]')) { quiz(box, n, qs, key); box.scrollIntoView(); return; }
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const fs = b.closest('fieldset'), q = qs[fs.dataset.q], ok = +b.dataset.k === q.a;
      fs.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      const w = fs.querySelector('.why'); w.hidden = false; w.innerHTML = `<b>${ok ? 'صح.' : 'لأ.'}</b> ${fmt(q.why)}`;
      right += ok; left--;
      if (!left) {
        const pc = Math.round(right / qs.length * 100);
        Store.set(key, n, Math.max(pc, Store.get(key, n) || 0));
        box.querySelector('.score').innerHTML = `<b>${right} من ${qs.length}</b> ${pc >= 80 ? 'تمام، ادخل على اللي بعده.' : 'راجع الشرح وحل تاني.'} <button class="btn alt" data-again>حل تاني</button>`;
      }
    };
  }

  window.renderLesson = function (view, n) {
    const p = PLAYLIST[n - 1], L = LESSONS[n];
    const nav = `<nav class="pn">${n > 1 ? `<a href="#/l/${n - 1}">السابق</a>` : '<span></span>'}${n < PLAYLIST.length ? `<a href="#/l/${n + 1}">التالي</a>` : ''}</nav>`;
    let h = `<article class="lesson"><div class="lh">${bands(n)}<div><h1>${esc(p.title)}</h1><p class="hint">فيديو ${n} · ${Math.round(p.sec / 60)} دقيقة · رقمه عند المدرس ${p.orig}</p></div></div><section class="vid" id="vid"></section>`;
    if (L && (L.practical || L.labQuiz)) h += `<section class="prac" id="s-prac"><h2>شوف التجربة عمليًا</h2>` +
      (L.practical ? `<p class="hint">بعد ما تخلص فيديو الدكتور. فيديو قصير عربي فيه التجربة بس، من غير شرح نظري.</p><div class="pv"></div><p class="pmeta hint"></p><p>${fmt(L.practical.note)}</p>` : '<p>ملقيناش فيديو عربي قصير فيه التجربة دي بالظبط. التجربة مكتوبة خطوة خطوة تحت في «طبّق بإيدك».</p>') +
      `${L.labQuiz ? '<h3>أسئلة سريعة على التجربة</h3><div id="labquiz"></div>' : ''}</section>`;
    if (!L) h += '<section><p>الشرح والكويز بتوع الفيديو ده لسه ما اتكتبوش. الفيديو شغال عادي.</p></section>';
    else {
      h += `<nav class="jump">${L.practical || L.labQuiz ? '<a data-to="s-prac">التجربة</a>' : ''}<a data-to="s-exp">الشرح</a><a data-to="s-key">المهم</a><a data-to="s-lab">طبّق بإيدك</a><a data-to="s-quiz">الكويز</a></nav>
      <section class="idea"><p>${fmt(L.idea)}</p></section><section id="s-exp"><h2>الشرح</h2>` +
        L.sections.map(s => `<h3>${fmt(s.h)}</h3>${paras(s.p)}${s.table ? table(s.table) : ''}${s.figure ? Figures[s.figure]() : ''}${s.after ? (Array.isArray(s.after) ? paras(s.after) : `<p>${fmt(s.after)}</p>`) : ''}`).join('') + '</section>';
      if (L.widget) h += '<section class="widget" id="widget"></section>';
      if (L.fix) h += `<section class="fix"><h2>خد بالك: معلومة محتاجة تصحيح</h2>${L.fix.map(f => `<p class="say">${fmt(f.say)}</p><p>${fmt(f.truth)}</p>`).join('')}</section>`;
      h += `<section id="s-key"><h2>المهم تحفظه</h2>${list(L.key, 'ul', 'key')}</section>`;
      const b = L.lab;
      h += `<section class="lab" id="s-lab"><h2>طبّق بإيدك</h2><h3>${fmt(b.title)}</h3><p>${fmt(b.goal)}</p>` +
        (b.video === 'practical' ? '<p class="hint">اتفرج الأول على فيديو «شوف التجربة عمليًا» اللي فوق، وبعدين اعملها خطوة خطوة.</p>' : b.video ? `<h4>اتفرج على حد بيعملها الأول</h4><div class="labv"><div class="pv"></div><p class="pmeta hint"></p>${b.video.note ? `<p>${fmt(b.video.note)}</p>` : ''}</div>` : '') +
        `<h4>تشتري إيه</h4>` +
        (b.buy.length ? `<ul class="buy">${b.buy.map(partRow).join('')}</ul>` : '<p>ولا حاجة. الدرس ده ببلاش.</p>') +
        `<h4>من البيت</h4><p>${b.home.map(fmt).join('، ')}.</p><h4>الخطوات</h4>${list(b.steps, 'ol')}<h4>المفروض تشوف إيه</h4><p>${fmt(b.expect)}</p><p class="safe"><b>السلامة:</b> ${fmt(b.safety)}</p></section>
        <section id="s-quiz"><h2>الكويز</h2><div id="quiz"></div></section>`;
    }
    h += `<button class="btn wide" id="done"></button>${nav}</article>`;
    view.innerHTML = h;
    video(view.querySelector('#vid'), p);
    if (L) {
      if (L.widget) Widgets[L.widget](view.querySelector('#widget'));
      quiz(view.querySelector('#quiz'), n, L.quiz);
      if (L.practical) practical(view.querySelector('#s-prac'), L.practical);
      if (L.lab && L.lab.video && L.lab.video.id) practical(view.querySelector('.labv'), L.lab.video);
      if (L.labQuiz) quiz(view.querySelector('#labquiz'), n, L.labQuiz, 'labq');
      view.querySelector('.jump').onclick = e => { const t = e.target.dataset.to; if (t) view.querySelector('#' + t).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
      view.querySelectorAll('.jump a').forEach(a => { a.tabIndex = 0; a.setAttribute('role', 'button'); a.onkeydown = e => { if (e.key === 'Enter') a.click(); }; });
    }
    const d = view.querySelector('#done');
    const paint = () => { const y = !!Store.get('done', n); d.textContent = y ? 'خلصته ✓ (اضغط للإلغاء)' : 'خلصت الدرس'; d.classList.toggle('alt', y); };
    d.onclick = () => { Store.set('done', n, !Store.get('done', n)); paint(); };
    paint();
  };
  window.refreshVideo = n => video(document.querySelector('#vid'), PLAYLIST[n - 1]);
  window.esc = esc;
})();

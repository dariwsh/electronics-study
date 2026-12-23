// معامل صغيرة تفاعلية جوه الدروس.
(function () {
  const W = 640, H = 240, M = H / 2;
  const r = (x, d = 2) => String(+x.toFixed(d));
  function path(fn) {
    let d = '';
    for (let x = 0; x <= W; x += 4) d += (x ? 'L' : 'M') + x + ' ' + (M - fn(x / W)).toFixed(1);
    return d;
  }
  const svg = inner => `<svg class="scope" viewBox="0 0 ${W} ${H}" role="img" aria-label="رسم الموجة"><path class="grid" d="M0 ${M}H${W}M160 0V${H}M320 0V${H}M480 0V${H}"/>${inner}</svg>`;
  const slider = (id, label, min, max, step, val) =>
    `<label class="slide"><span>${label} <b data-v="${id}"></b></span><input type="range" data-i="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const out = rows => `<dl class="reads">${rows.map(([k, id]) => `<div><dt>${k}</dt><dd data-o="${id}" dir="ltr"></dd></div>`).join('')}</dl>`;
  function wire(el, draw) {
    const val = id => +el.querySelector(`[data-i="${id}"]`).value;
    const put = (id, t) => { el.querySelector(`[data-o="${id}"]`).textContent = t; };
    const lab = (id, t) => { el.querySelector(`[data-v="${id}"]`).textContent = t; };
    const go = () => draw(val, put, lab);
    el.addEventListener('input', go); go();
  }

  window.Widgets = {
    wave(el) {
      el.innerHTML = '<h3>معمل الموجة</h3><p class="hint">الشاشة عرضها 40 ملي ثانية. حرّك وشوف الأرقام.</p>' +
        svg('<path class="rms" data-rms/><path class="w1" data-w/>') +
        slider('vp', 'القمة', 5, 340, 1, 311) + slider('f', 'التردد', 25, 200, 5, 50) +
        out([['الزمن T', 't'], ['Vpp', 'pp'], ['Vrms', 'rms'], ['المتوسط', 'avg']]) +
        '<p class="hint">الخط المتقطع هو الـ RMS: الجهد المستمر اللي يعمل نفس السخونة.</p>';
      wire(el, (v, put, lab) => {
        const vp = v('vp'), f = v('f'), k = 105 / 340;
        lab('vp', vp + ' فولت'); lab('f', f + ' هرتز');
        el.querySelector('[data-w]').setAttribute('d', path(x => vp * k * Math.sin(2 * Math.PI * f * 0.04 * x)));
        const y = M - vp * k / Math.SQRT2;
        el.querySelector('[data-rms]').setAttribute('d', `M0 ${y}H${W}`);
        put('t', r(1000 / f) + ' ms'); put('pp', 2 * vp + ' V'); put('rms', r(vp / Math.SQRT2, 1) + ' V'); put('avg', '0 V');
      });
    },
    phase(el) {
      el.innerHTML = '<h3>معمل زاوية الطور</h3><p class="hint">الزرقا هي الجهد وثابتة. حرّك الحمرا (التيار).</p>' +
        svg('<path class="w1" data-a/><path class="w2" data-b/>') +
        slider('p', 'الزاوية', -180, 180, 5, -30) + out([['التأخير على 50Hz', 'ms'], ['الحالة', 'st'], ['المعادلة', 'eq']]);
      wire(el, (v, put, lab) => {
        const p = v('p'), a = Math.abs(p);
        lab('p', (p > 0 ? '+' : p < 0 ? '−' : '') + a + '°');
        el.querySelector('[data-a]').setAttribute('d', path(x => 95 * Math.sin(4 * Math.PI * x)));
        el.querySelector('[data-b]').setAttribute('d', path(x => 70 * Math.sin(4 * Math.PI * x + p * Math.PI / 180)));
        put('ms', r(a / 360 * 20) + ' ms');
        put('st', p === 0 ? 'مع بعض' : a === 180 ? 'عكس بعض' : p < 0 ? 'الحمرا متأخرة' : 'الحمرا سابقة');
        put('eq', 'sin(ωt' + (p === 0 ? '' : (p < 0 ? ' − ' : ' + ') + a + '°') + ')');
      });
    },
    convert(el) {
      const units = [['A', 'أمبير', 0], ['mA', 'ملي أمبير', 3], ['µA', 'ميكرو أمبير', 6]];
      el.innerHTML = '<h3>محوّل الأمبير</h3><p class="hint">اكتب في أي خانة والباقي يتحول لوحده.</p><div class="conv">' +
        units.map(u => `<label>${u[1]}<input inputmode="decimal" dir="ltr" data-u="${u[2]}" aria-label="${u[1]}"></label>`).join('') + '</div>';
      const ins = [...el.querySelectorAll('input')];
      const sync = src => {
        const t = src.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,٫]/g, '.');
        const x = parseFloat(t);
        ins.forEach(i => { if (i !== src) i.value = isNaN(x) ? '' : String(+(x * 10 ** (i.dataset.u - src.dataset.u)).toPrecision(10)); });
      };
      el.addEventListener('input', e => sync(e.target));
      ins[1].value = '65'; sync(ins[1]);
    }
  };
  window.Figures = {
    acdc() {
      const c = [['DC ثابت', 'M4 20H116'], ['DC متغير', 'M4 34L30 12L56 30L84 10L116 26'], ['DC مربعة', 'M4 40V14H30V40H58V14H84V40H116'],
        ['AC جيبية', 'M4 40Q18 -12 32 40T60 40T88 40T116 40'], ['AC مربعة', 'M4 40V14H32V66H60V14H88V66H116V40'], ['AC مثلثة', 'M4 40L18 14L46 66L74 14L102 66L116 40']];
      return '<div class="figs">' + c.map(([n, d]) => `<figure><svg viewBox="0 0 120 80" aria-hidden="true"><path class="grid" d="M0 40H120"/><path class="${n[0] === 'D' ? 'w1' : 'w2'}" d="${d}"/></svg><figcaption>${n}</figcaption></figure>`).join('') + '</div>';
    }
  };
})();

/* تقوية 404 — النسخة 2: تعليمات أذكى + فحص أسرع وأدق + إصلاح تلقائي على جولتين + أزرار تطوير */
(() => {
  if (window.webBoost) return;
  /* ما يشتغل إلا إذا التطبيق الأصلي محمّل، عشان ما يكسر الصفحة */
  if (typeof withStyle !== 'function' || typeof send !== 'function') {
    console.warn('[webBoost] التطبيق الأصلي مو محمّل، ما تم التفعيل');
    return;
  }
  window.webBoost = 2;

  const SITE = /موقع|متجر|صفحة هبوط|صفحه هبوط|بورتفوليو|معرض أعمال|لوحة تحكم|landing|website|portfolio|dashboard/i;
  const GAME_ASK = /لعبة|لعبه|ألعاب|العاب|game/i;
  const EDIT = /عدل|عدّل|غير|غيّر|ضيف|أضف|اضف|طور|طوّر|حسن|حسّن|صلح|صلّح|كبر|صغر|لون|قسم|زر|قائمة|أسرع|اسرع|أبطأ|مرحلة|يشتغل|احذف|شيل|بدّل|بدل|رتب/;
  const FRESH = /(سو|سوي|سوّ|صمم|صمّم|ابني|ابنِ|اعمل|أنشئ|انشئ|اصنع|برمج|ابي|أبي|ابغى|أبغى).{0,20}(لعبة|لعبه|موقع|متجر|صفحة|صفحه)/;

  const SITE_RULES = [
    'أنت مصمم ومطور مواقع محترف. سلّم ملف HTML واحد كامل داخل ```html.',
    'قبل الكتابة حدد: الزائر مين، وأهم شي يسويه، ثم رتب الأقسام على هذا.',
    'التصميم: 3 ألوان ولون محايد كمتغيرات CSS، مقاسات خطوط متدرجة بـ clamp، مسافات من مضاعفات 8، وعرض محتوى أقصاه 1100px.',
    'الجوال أولاً: وسم viewport موجود، ما فيه تمرير أفقي، الأزرار 44px على الأقل، والقائمة تفتح وتقفل.',
    'التفاعل: كل زر ورابط يسوي شي فعلاً، النماذج تتحقق وتعرض رسالة، وحالات hover و focus واضحة، وحركات ظهور خفيفة.',
    'المحتوى عربي حقيقي يخص النشاط مع dir="rtl" و lang="ar"، بدون نص تجريبي ولا أرقام وآراء مخترعة.',
    'قسم أول قوي برسالة واضحة وزر رئيسي واحد، ورسومات SVG تخص النشاط، واحترم prefers-reduced-motion.',
    'الخفة: بدون مكتبات ولا خطوط ولا صور خارجية، وتباين النص واضح.',
    'قبل التسليم راجع: كل id تناديه موجود، وما فيه أخطاء جافا سكربت، والملف مكتمل لين </html>.'
  ].join(' ');

  const GAME_RULES = [
    'أنت مطور ألعاب محترف. سلّم ملف HTML واحد كامل داخل ```html بدون ملفات خارجية.',
    'ابنِ الكود على أقسام: حالة اللعبة، التحكم، التحديث، الرسم.',
    'حلقة requestAnimationFrame بفرق وقت له حد أقصى، وتحكم باللمس والكيبورد، وشاشة تتأقلم مع المقاس ودقة الشاشة.',
    'أضف مراحل تتغير فيها الأعداء والعوائق، وعناصر قوة، وصعوبة متدرجة، وجزيئات واهتزاز عند الضربة.',
    'أصوات WebAudio بعد أول لمسة مع زر كتم، وإيقاف مؤقت، وإعادة لعب، وأفضل نتيجة داخل try/catch.',
    'الأداء: لا تنشئ كائنات جديدة داخل الحلقة بدون داعي، واحذف العناصر اللي طلعت من الشاشة.',
    'اكتب كود مختصر وكامل لين </html>، وراجع أن زر البداية يشتغل وكل متغير معرف.'
  ].join(' ');

  const BLOCK = /```html[^\S\n]*\n([\s\S]*?)```/i;
  const lastPage = () => {
    for (let i = history.length - 1; i >= 0; i--) {
      const m = history[i].role === 'assistant' && history[i].content.match(BLOCK);
      if (m) return m[1];
    }
    return '';
  };
  const isGame = code => /<canvas|requestAnimationFrame/i.test(code);

  /* 1) تعليمات أقوى */
  const style = withStyle;
  withStyle = messages => {
    const out = style(messages);
    try {
      const text = String(messages.at(-1)?.content || ''), page = lastPage();
      const edit = page && EDIT.test(text);
      const rules = GAME_ASK.test(text) || (edit && isGame(page)) ? GAME_RULES
        : SITE.test(text) || edit ? SITE_RULES : '';
      if (rules && out.length) {
        const last = out.at(-1);
        if (typeof last.content === 'string') out[out.length - 1] = { ...last, content: `[${rules}]\n${last.content}` };
      }
    } catch (e) { console.warn('[webBoost]', e); }
    return out;
  };

  /* 2) يجرب كل صفحة جديدة داخل إطار معزول ويرجع قائمة الخلل */
  const probe = game => {
    const errors = [];
    const note = e => {
      const s = String(e && e.message || e).slice(0, 200);
      if (s && errors.length < 6 && !errors.includes(s)) errors.push(s);
    };
    addEventListener('error', e => {
      if (e.message) return note(e.message + ' (سطر ' + e.lineno + ')');
      const t = e.target;
      note('ملف ما تحمل: ' + (t && (t.src || t.href) ? String(t.src || t.href).slice(0, 80) : (t && t.tagName) || ''));
    }, true);
    addEventListener('unhandledrejection', e => note(e.reason));
    const logError = console.error;
    console.error = (...a) => { note('console.error: ' + a.map(String).join(' ')); logError.apply(console, a); };
    window.alert = () => {}; window.confirm = () => false; window.prompt = () => null;

    /* عناصر ينادونها وهي مو موجودة */
    const byId = Document.prototype.getElementById;
    Document.prototype.getElementById = function (id) {
      const el = byId.call(this, id);
      if (!el && this === document && document.readyState !== 'loading') note('عنصر #' + id + ' مو موجود');
      return el;
    };
    /* عدّاد إطارات الرسم */
    let frames = 0;
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = cb => raf.call(window, t => { frames++; cb(t); });

    const blank = c => {
      try {
        if (!c.width || !c.height || !c.getContext('2d')) return false;
        const t = document.createElement('canvas'); t.width = t.height = 16;
        const x = t.getContext('2d'); x.drawImage(c, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data;
        for (let i = 4; i < d.length; i++) if (d[i] !== d[i % 4]) return false;
        return true;
      } catch (e) { return false; }
    };

    let sent = false;
    const report = () => {
      if (sent) return; sent = true;
      try {
        const doc = document.documentElement;
        if (doc.scrollWidth > innerWidth + 2) note('فيه تمرير أفقي على الجوال');
        if (!document.querySelector('meta[name=viewport]')) note('وسم viewport ناقص');
        const canvas = document.querySelector('canvas');
        if (game && canvas) {
          if (frames < 3) note('حلقة اللعبة ما تشتغل بعد الضغط على البداية');
          else if (blank(canvas)) note('شاشة اللعبة فاضية وما ينرسم فيها شي');
        } else if (!canvas) {
          if ((document.body?.innerText || '').trim().length < 40) note('الصفحة شبه فاضية');
          const small = [...document.querySelectorAll('button, a.btn, [role=button]')].filter(b => {
            const r = b.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.height < 40;
          }).length;
          if (small) note(small + ' أزرار أصغر من 44px على الجوال');
        }
      } catch (e) { note(e); }
      parent.postMessage({ boost404: errors }, '*');
    };

    const run = () => setTimeout(() => {
      [...document.querySelectorAll('button')].slice(0, 15).forEach(b => { try { b.click(); } catch (e) { note(e); } });
      const canvas = document.querySelector('canvas');
      if (game && canvas) try {
        ['pointerdown', 'mousedown', 'click'].forEach(n => canvas.dispatchEvent(new MouseEvent(n, { bubbles: true, clientX: 195, clientY: 400 })));
        ['keydown', 'keyup'].forEach(n => dispatchEvent(new KeyboardEvent(n, { key: ' ', code: 'Space', bubbles: true })));
      } catch (e) { note(e); }
      setTimeout(report, game ? 900 : 600);
    }, 300);
    if (document.readyState === 'complete') run(); else addEventListener('load', run);
  };

  const cache = new Map();
  const test = code => new Promise(done => {
    if (cache.has(code)) return done(cache.get(code));
    const early = [];
    if (!/<\/html>\s*$/i.test(code.trim())) early.push('الملف مقطوع وما اكتمل لين </html>');
    const frame = document.createElement('iframe');
    frame.sandbox = 'allow-scripts';
    /* داخل الشاشة وشفاف: الإطار اللي برا الشاشة توقف فيه الحركة وما تنفحص اللعبة صح */
    frame.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:800px;border:0;opacity:0;pointer-events:none;z-index:-1';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    const finish = result => {
      clearTimeout(timer); removeEventListener('message', hear); frame.remove();
      const all = [...new Set([...early, ...result])].slice(0, 6);
      if (cache.size > 8) cache.delete(cache.keys().next().value);
      cache.set(code, all);
      done(all);
    };
    const hear = e => { if (e.source === frame.contentWindow && Array.isArray(e.data?.boost404)) finish(e.data.boost404.map(String)); };
    const timer = setTimeout(() => finish(['الصفحة علقت أو ما خلصت تحميل خلال 6 ثواني']), 6000);
    addEventListener('message', hear);
    const doctype = code.match(/^\s*<!doctype[^>]*>/i)?.[0] || '';
    frame.srcdoc = doctype + '<script>(' + probe + ')(' + isGame(code) + ')<\/script>' + code.slice(doctype.length);
    document.body.append(frame);
  });

  let running = false;
  const check = async code => {
    msg('أجرب الكود...');
    try { return await test(code); } finally { msg(''); }
  };

  const inner = send;
  send = async () => {
    if (busy || running) return inner();
    const old = lastPage(), id = chatId;
    const fresh = !old || FRESH.test($('text').value);
    current = null;
    await inner();
    const page = lastPage();
    if (!page || page === old || id !== chatId || current?.byUser) return;
    running = true;
    try {
      const ready = () => !busy && !current?.byUser && id === chatId && !$('text').value.trim() && !pending.length;
      const ask = async request => { $('text').value = request; current = null; await inner(); };
      let latest = page, found = await check(latest);
      if (!ready()) return;
      /* النسخة الجديدة تاخذ جولة تطوير، والتعديل ينصلح بس إذا فيه خلل */
      if (fresh) {
        const goals = isGame(latest)
          ? 'اللعب ممتع من أول عشر ثواني، التحكم سلس، فيه هدف وتقدم واضح، والرسم أجمل من مربعات ودوائر سادة.'
          : 'الشكل مو قالب عام، القسم الأول يلفت، المسافات والخطوط متناسقة، والمحتوى يخص النشاط.';
        await ask('طور النسخة هذي: انقدها كأنك لاعب أو زائر صعب ترضيه، وحدد أضعف ثلاث نقاط وعالجها. المطلوب: ' + goals + (found.length ? ' وعالج بعد: ' + found.join(' | ') + '.' : '') + ' حافظ على الشغال وأعطني الملف كامل.');
        const next = lastPage();
        if (next === latest || !ready()) return;
        latest = next;
        found = await check(latest);
      }
      /* إصلاح على جولتين كحد أقصى، ويوقف إذا ما فيه تقدم */
      for (let round = 0; round < 2 && found.length && ready(); round++) {
        await ask('بعد التجربة طلع: ' + found.join(' | ') + '. عالج السبب نفسه مو العرَض، لا تغيّر شي ثاني، وأعطني الملف كامل.');
        const next = lastPage();
        if (next === latest || !ready()) break;
        latest = next;
        const again = await check(latest);
        const stuck = again.length >= found.length;
        found = again;
        if (stuck) break;
      }
    } catch (e) {
      console.warn('[webBoost]', e);
    } finally { running = false; }
  };

  /* 3) أزرار تطوير تحت الكود */
  const ACTIONS = {
    game: [
      ['طوّر اللعبة', 'طور اللعبة: أضف مرحلة جديدة وعناصر قوة وأعداء مختلفين.'],
      ['حسّن التحكم', 'عدل اللعبة: خل التحكم باللمس أسلس.'],
      ['مؤثرات أقوى', 'حسن اللعبة: أضف جزيئات واهتزاز وأصوات أوضح عند الضربة والفوز.']
    ],
    site: [
      ['حسّن التصميم', 'حسن تصميم الموقع: المسافات والخطوط والألوان.'],
      ['ضبط الجوال', 'عدل الموقع عشان يطلع مضبوط على الجوال.'],
      ['خلّه أسرع', 'خفف الموقع: شيل أي شي خارجي أو مكرر وبسّط الحركات بدون ما يتغير الشكل.']
    ]
  };
  const decorate = () => $('list').querySelectorAll('.code:not([data-boost])').forEach(box => {
    const ready = [...box.querySelectorAll('button')].some(b => b.textContent.includes('معاينة'));
    const code = box.querySelector('pre')?.textContent || '';
    if (!ready || /^\s*<svg/i.test(code)) return;
    box.dataset.boost = '1';
    const bar = document.createElement('div');
    bar.className = 'bar boost';
    const go = text => { $('text').value = text + ' حافظ على الموجود وأعطني الملف كامل.'; send(); };
    ACTIONS[isGame(code) ? 'game' : 'site'].forEach(([label, ask]) => button(bar, 'edit', label, () => {
      if (!busy && !running) go(ask);
    }));
    button(bar, 'edit', 'افحص وصلّح', async () => {
      if (busy || running) return;
      running = true;
      let found = [];
      try { found = await check(code); } finally { running = false; }
      if (!found.length) { msg('ما لقيت خلل ✓'); setTimeout(() => msg(''), 2000); return; }
      go('بعد التجربة طلع: ' + found.join(' | ') + '. عالجها.');
    });
    box.append(bar);
  });
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; try { decorate(); } catch (e) { console.warn('[webBoost]', e); } });
  }).observe($('list'), { childList: true, subtree: true });
  decorate();
})();

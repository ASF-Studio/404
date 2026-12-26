/* الموزّع: يقرأ كلامك ويقرر متى يستخدم أدوات البناء ومتى يرد خفيف.
   لازم ينحط بعد web-boost.js */
(() => {
  if (window.router404 || typeof withStyle !== 'function') return;
  window.router404 = true;

  const MEMORY = /^(تذكر|تذكّر|احفظ|انس|انسى|امسح)/;
  const AUTO = /^(بعد التجربة طلع|الكود (فيه|طلع فيه)|راجع آخر كود|باقي مشاكل|ما عجبني في ردك)/;
  const HOW = /(^|\s)(كيف|ليش|ليه|اشرح|وش الفرق|وش يعني|وش هو|وش هذا|أعرف|اعرف|متى|وين|كم)(\s|$|[؟?])/;
  const VERB = /(سو|سوي|سوّ|صمم|صمّم|ابني|اعمل|أنشئ|انشئ|اصنع|برمج|اكتب|ابي|أبي|ابغى|أبغى)/;
  const THING = /لعبة|لعبه|game|موقع|متجر|صفحة|صفحه|تطبيق|كود|سكربت|ملف/i;
  const CODE = /كود|سكربت|html|css|javascript|جافا|sql|error|bug|function/i;
  const TALK = /^(هلا|اهلا|أهلا|مرحبا|السلام|صباح|مساء|شكرا|شكرًا|مشكور|يعطيك|تمام|طيب|اوكي|أوكي|ممتاز|حلو|كفو|هههه)/;

  function kind(text, hasCode) {
    if (MEMORY.test(text) || AUTO.test(text)) return 'work';
    if (TALK.test(text) && text.length < 40 && !VERB.test(text)) return 'chat';
    if (HOW.test(text)) return 'ask';
    if (VERB.test(text) && THING.test(text)) return 'work';
    if (CODE.test(text) || (THING.test(text) && text.length < 40 && !/[؟?]/.test(text))) return 'work';
    if (hasCode && !/[؟?]\s*$/.test(text)) return 'work';
    return 'ask';
  }

  const full = withStyle;
  withStyle = messages => {
    const text = String(messages.at(-1)?.content || '').trim();
    const hasCode = messages.some(m => m.role === 'assistant' && m.content.includes('```'));
    const type = kind(text, hasCode);
    if (type === 'work') {
      const out = full(messages), last = out.at(-1);
      let content = last.content;
      /* ما يذكر اسم الاستديو داخل المشاريع إلا إذا انطلب */
      if (!/asf|اسم الاستديو|حقوق/i.test(text)) {
        content = content.replace(/ASF استديو[\s\S]*?ما عندك\./, '')
          + `\n[مهم: لا تكتب ASF ولا 404 ولا "جميع الحقوق محفوظة" ولا سنة داخل اللعبة أو الموقع، وإذا موجودة في الكود السابق فاحذفها. السنة الحالية ${new Date().getFullYear()}.]`;
      }
      out[out.length - 1] = { ...last, content };
      return out;
    }

    /* رد خفيف: آخر كم رسالة، والكود القديم ينرسل بس إذا السؤال عنه */
    const aboutCode = /الكود|اللعبة|اللعبه|الموقع|هذا|هذي/.test(text) && type === 'ask';
    const recent = messages.slice(-5, -1);
    const keep = aboutCode ? recent.findLastIndex(m => m.role === 'assistant' && m.content.includes('```')) : -1;
    const older = recent.map((m, i) => m.role === 'assistant' && i !== keep
      ? { ...m, content: m.content.replace(/```[\s\S]*?(```|$)/g, '[كود سابق]') } : m);

    const facts = load('404memory:' + uid, []).join(' | ').replace(/[\[\]]/g, '');
    const rules = `اسمك 404. رد بلهجة سعودية وأسلوبك ${TONES[persona.tone]}.`
      + (type === 'chat' ? ' هذي سالفة: رد بسطر أو سطرين.' : ' هذا سؤال: جاوب مباشرة وباختصار، ولا تكتب ملف كامل إلا إذا انطلب منك. إذا ما تعرف قل.')
      + (nickname ? ` اسم المستخدم "${nickname}".` : '') + (facts ? ` تذكر: ${facts}.` : '');
    return [...older, { role: 'user', content: `[تعليمات: ${rules}]\n${text}` }];
  };
})();

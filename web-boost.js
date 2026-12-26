/* تقوية 404 في عمل المواقع */
(() => {
  const ASK = /موقع|متجر|صفحة هبوط|landing|website/i;
  const EDIT = /عدل|غير|غيّر|ضيف|أضف|طور|حسن|صلح|كبر|صغر|لون|قسم|زر|قائمة/;
  const RULES = [
    'أنت مصمم ومطور مواقع محترف. سلّم ملف HTML واحد كامل داخل ```html.',
    'قبل الكتابة حدد: الزائر مين، وأهم شي يسويه، ثم رتب الأقسام على هذا.',
    'التصميم: 3 ألوان ولون محايد كمتغيرات CSS، مقاسات خطوط متدرجة بـ clamp، مسافات من مضاعفات 8، وعرض محتوى أقصاه 1100px.',
    'الجوال أولاً: ما فيه تمرير أفقي، الأزرار 44px على الأقل، والقائمة تفتح وتقفل.',
    'التفاعل: كل زر ورابط يسوي شي فعلاً، النماذج تتحقق وتعرض رسالة، وحالات hover و focus واضحة، وحركات ظهور خفيفة.',
    'المحتوى عربي حقيقي يخص النشاط، بدون نص تجريبي ولا أرقام وآراء مخترعة.',
    'قبل التسليم راجع: كل id تناديه موجود، وما فيه أخطاء جافا سكربت.'
  ].join(' ');

  const before = withStyle;
  withStyle = messages => {
    const text = messages.at(-1).content;
    const made = messages.some(m => m.role === 'assistant' && /<(!doctype|html)/i.test(m.content));
    const out = before(messages);
    if (ASK.test(text) || (made && EDIT.test(text))) {
      const last = out.at(-1);
      out[out.length - 1] = { ...last, content: `[${RULES}]\n${last.content}` };
    }
    return out;
  };
})();

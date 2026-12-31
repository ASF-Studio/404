/* مكالمات 404: اختيار الروبوت، وجه ثلاثي الأبعاد بتعابير، وصوت من السيرفر */
(() => {
  // لإضافة روبوت: سطر هنا + سطر بنفس المفتاح في voice404
  const ROBOTS = [
    { id: 'osama', name: 'أسامة', logo: 'ASF', model: 'man.glb', face: 'man-face.jpg', bg: 'room.hdr', turn: 1.95 },
  ];
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0';

  const css = document.createElement('style');
  css.textContent = `
  .vc{position:fixed;inset:0;z-index:1000;background:#0b100e;color:#fff;display:flex;flex-direction:column;align-items:center}
  .vc[hidden]{display:none}
  #vcPick{justify-content:center;gap:28px;background:#0b100ef2}
  #vcPick .list{display:flex;flex-wrap:wrap;justify-content:center;gap:22px}
  #vcPick .bot{background:none;border:0;color:#fff;font:inherit;display:grid;gap:8px;justify-items:center}
  #vcPick img{width:104px;height:104px;border-radius:50%;object-fit:cover;border:3px solid #2ee59d;background:#24302b}
  .vc button{cursor:pointer;font:inherit}
  .vc .btn{border:0;border-radius:30px;padding:13px 28px;background:#26322d;color:#fff}
  .vc .end{background:#e5484d}
  #vcCall canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
  #vcCall .top,#vcCall .foot{position:relative;width:100%;text-align:center;padding:14px;text-shadow:0 1px 6px #000}
  #vcCall .top{padding-top:max(14px,env(safe-area-inset-top))}
  #vcCall .foot{margin-top:auto;padding-bottom:max(20px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#000b)}
  #vcCall .foot p{min-height:3em;margin:0 auto 12px;max-width:34em}
  #vcCall .row{display:flex;gap:26px;justify-content:center;align-items:center;direction:rtl}
  .vc .round{flex:none;min-width:0;min-height:0;width:58px;height:58px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:#ffffff2e;color:#fff;backdrop-filter:blur(8px)}
  .vc .round svg{width:26px;height:26px}
  .vc .round.end{width:72px;height:72px;aspect-ratio:1;background:#e5484d}
  .vc .round.end svg{width:34px;height:34px}
  .vc .round .slash{display:none}
  .vc .round.off{background:#fff;color:#16201c}
  .vc .round.off .slash{display:inline}
  .vc .round:active{transform:scale(.92)}
  #vcName{display:none}
  #vcCall .foot p:empty{display:none}
  #vcSelf{position:absolute;top:max(76px,env(safe-area-inset-top));left:14px;width:104px;height:140px;object-fit:cover;border-radius:16px;border:2px solid #fff8;transform:scaleX(-1);z-index:1}
  #vcSelf[hidden]{display:none}
  .vc #vcFlip{position:absolute;top:calc(max(76px,env(safe-area-inset-top)) + 150px);left:42px;width:48px;height:48px;z-index:1;background:#000a}
  .vc #vcFlip[hidden]{display:none}
  #vcBtn{margin-inline-start:auto}`;
  document.head.append(css);

  document.body.insertAdjacentHTML('beforeend', `
  <div class="vc" id="vcPick" hidden dir="rtl" role="dialog" aria-label="اختر من تكلم">
    <h2>مين تبي تكلم؟</h2><div class="list"></div><button class="btn" data-x>إلغاء</button>
  </div>
  <div class="vc" id="vcCall" hidden dir="rtl" role="dialog" aria-label="مكالمة">
    <canvas></canvas>
    <video id="vcSelf" autoplay muted playsinline hidden></video>
    <button class="round" id="vcFlip" aria-label="اقلب الكاميرا" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9a8 8 0 0114-3l2 2M20 4v4h-4M20 15a8 8 0 01-14 3l-2-2M4 20v-4h4"/></svg></button>
    <div class="top"><b id="vcName"></b><div id="vcState" role="status"></div></div>
    <div class="foot"><p id="vcText"></p><div class="row">
      <button class="round" id="vcMute" aria-label="المايك" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/><path class="slash" d="M4 4l16 16"/></svg></button>
      <button class="round end" id="vcEnd" aria-label="إنهاء المكالمة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15v-2.5C5.500 10 8.500 9 12 9s6.500 1 9 3.500V15l-4.500 1v-3a12 12 0 00-9 0v3z" fill="currentColor"/></svg></button>
      <button class="round off" id="vcCam" aria-label="الكاميرا" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3"/><path class="slash" d="M4 4l16 16"/></svg></button>
    </div></div>
  </div>`);

  const el = id => document.getElementById(id);
  const pick = el('vcPick'), screen = el('vcCall');
  let canvas = screen.querySelector('canvas');

  // زر الاتصال فوق الدردشة
  const open = document.createElement('button');
  open.id = 'vcBtn'; open.className = 'sq'; open.ariaLabel = open.title = 'مكالمة';
  open.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.7 21 3 13.3 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.2 1z"/></svg>';
  document.querySelector('main header, header').append(open);
  open.onclick = () => { window.hush?.(); pick.hidden = false; ROBOTS.forEach(r => { preload(r); ready(r); }); }; // يبدأ التحميل قبل ما تختار
  pick.querySelector('[data-x]').onclick = () => pick.hidden = true;

  for (const r of ROBOTS) {
    const b = document.createElement('button'), img = new Image(), name = document.createElement('span');
    b.className = 'bot'; img.src = r.face; img.alt = ''; name.textContent = r.name;
    b.append(img, name); b.onclick = () => start(r);
    pick.querySelector('.list').append(b);
  }

  let call = null; // كل ما يخص المكالمة الحالية
  const files = {};
  let modules = null;
  const spare = {}; // مفتاح مكالمة جاهز قبل ما تضغط
  let best = 0; // آخر نموذج اشتغل، نبدأ به المرة الجاية
  try { best = Number(localStorage.getItem('vcModel')) || 0; } catch {}

  function ready(r) {
    if (spare[r.id] && Date.now() - spare[r.id].at < 20 * 60000) return;
    const item = spare[r.id] = { at: Date.now(), model: best };
    item.data = request({ robot: r.id, model: best }, AbortSignal.timeout(15000)).then(res => res.json())
      .catch(() => { if (spare[r.id] === item) delete spare[r.id]; return null; });
  }
  // أول ما يفتح الموقع ويسجل دخوله، نجهز المكالمة بالخلفية
  setTimeout(async () => {
    const { data } = await db.auth.getSession().catch(() => ({ data: {} }));
    if (data?.session) ROBOTS.forEach(r => { ready(r); preload(r); });
  }, 3000);

  // يحمل المكتبة والمجسم والخلفية والترحيب مرة وحدة
  function preload(r) {
    modules ||= Promise.all(['/+esm', '/examples/jsm/loaders/GLTFLoader.js/+esm', '/examples/jsm/geometries/DecalGeometry.js/+esm', '/examples/jsm/loaders/RGBELoader.js/+esm']
      .map(path => import(CDN + path))).catch(e => { modules = null; throw e; });
    modules.catch(() => {});
    const get = url => fetch(url).then(res => res.ok ? res.blob() : null).then(b => b && URL.createObjectURL(b)).catch(() => null);
    files[r.model] ||= get(r.model).then(u => u || get(r.model.replace('.glb', ' (1).glb'))); // يقبل الاسم مع (1)
    files[r.bg] ||= get(r.bg);
  }

  // ما فيه خطوة تعلق للأبد: بعد المهلة يطلع وش اللي وقف
  const within = (promise, ms, what) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(what)), ms);
    Promise.resolve(promise).then(resolve, reject).finally(() => clearTimeout(timer));
  });

  async function request(body, signal) {
    const { data: { session } } = await within(db.auth.getSession(), 6000, 'تسجيل الدخول علق، حدّث الصفحة');
    let res;
    try {
      res = await fetch(`${URL_DB}/functions/v1/voice404`, {
        method: 'POST', signal,
        headers: { apikey: KEY, Authorization: 'Bearer ' + session?.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (e) {
      if (e.name === 'AbortError' || e.name === 'TimeoutError') throw new Error('الرد تأخر، جرب مرة ثانية');
      throw new Error('ما وصلت لدالة voice404، تأكد إنها منشورة بهذا الاسم');
    }
    if (!res.ok) {
      const out = await res.json().catch(() => ({}));
      throw new Error((out.error || out.message || out.msg || 'خطأ') + ' (voice404: ' + res.status + ')');
    }
    return res;
  }

  const sleep = ms => new Promise(done => setTimeout(done, ms));
  // بعض الجوالات توقف الصوت ولا ترد على resume، فما ننتظرها للأبد: نطلب لمسة
  async function wake(c) {
    let asked = false;
    while (c === call && c.audio.state !== 'running') {
      await Promise.race([c.audio.resume().catch(() => {}), sleep(700)]);
      if (c.audio.state === 'running') break;
      asked = true; state('المس الشاشة عشان يشتغل الصوت');
    }
  }
  screen.addEventListener('pointerdown', () => call?.audio.resume().catch(() => {}));

  // نغمات ناعمة: [التردد، متى تبدأ]
  function tune(audio, notes, volume = .14) {
    const out = audio.createGain(); out.connect(audio.destination);
    for (const [freq, at] of notes) {
      for (const [times, strength] of [[1, 1], [2, .25]]) {
        const o = audio.createOscillator(), g = audio.createGain(), start = audio.currentTime + at;
        o.frequency.value = freq * times;
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(volume * strength, start + .015);
        g.gain.exponentialRampToValueAtTime(.001, start + .55);
        o.connect(g); g.connect(out); o.start(start); o.stop(start + .6);
      }
    }
    return out;
  }
  const RING = [[523, 0], [659, .16], [784, .32], [1047, .48], [784, .72], [1047, .88]];
  const HELLO = [[784, 0], [1175, .11]];
  const BYE = [[784, 0], [587, .17], [392, .34]];

  function ring(audio) {
    let out = tune(audio, RING);
    const timer = setInterval(() => { out = tune(audio, RING); }, 2200);
    return () => { clearInterval(timer); out.disconnect(); };
  }

  async function start(robot) {
    pick.hidden = true; screen.hidden = false;
    el('vcName').textContent = robot.name; el('vcText').textContent = '';
    const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; // المكالمة الثانية ما تطلع سوداء
    screen.style.background = `#0b100e url("${robot.face}") center 30% / 220px no-repeat`;
    el('vcMute').classList.remove('off'); el('vcMute').ariaPressed = 'false';
    // لازم ينشأ مع ضغطة المستخدم عشان يشتغل الصوت في آيفون
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const c = call = { robot, audio, mood: 'happy', muted: false, level: 0, at: 0, playing: [], caption: '', abort: new AbortController() };
    preload(robot);
    c.stopRing = ring(audio);
    const rang = sleep(700); // نسمع النغمة على الأقل
    state('يرن…');
    try {
      c.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch { c.stopRing(); if (c === call) state('اسمح بالمايك ثم أعد المكالمة'); return; }
    if (c !== call) return c.stream.getTracks().forEach(t => t.stop());
    audio.resume().catch(() => {});
    const face = avatar(c).catch(e => {
      console.error('avatar', e);
      if (c === call && !el('vcText').textContent) el('vcText').textContent = 'الوجه ما تحمل: ' + e.message;
    });
    try {
      // الاتصال يجهز وقت الرنين، عشان يرد على طول
      await Promise.all([connect(c), Promise.race([face, sleep(2500)]), rang]);
    } catch (e) {
      c.stopRing();
      if (c === call) { state('ما قدرت أتصل'); el('vcText').textContent = e.message; }
      return;
    }
    if (c !== call) return;
    await wake(c);
    if (c !== call) return;
    c.ringing = true;
    listen(c);
    setTimeout(() => answered(c), 12000); // ما نرن للأبد لو ما جا صوت
    send(c, { realtimeInput: { text: 'المستخدم اتصل عليك الحين، رد عليه بترحيب قصير وعرف باسمك.' } });
  }

  function answered(c) {
    if (!c.ringing) return;
    c.ringing = false; c.stopRing?.();
  }

  function end() {
    const c = call; call = null; screen.hidden = true;
    if (!c) return;
    c.stopRing?.();
    c.abort.abort();
    c.ws?.close();
    setTimeout(() => ready(c.robot), 500); // نجهز المكالمة الجاية
    c.stream?.getTracks().forEach(t => t.stop());
    cancelAnimationFrame(c.frame);
    c.dispose?.();
    stopCamera(c);
    hushRobot(c);
    tune(c.audio, BYE);
    setTimeout(() => c.audio.close(), 1100);
  }
  el('vcEnd').onclick = end;
  el('vcMute').onclick = () => {
    if (!call) return;
    call.muted = !call.muted;
    el('vcMute').classList.toggle('off', call.muted); el('vcMute').ariaPressed = String(call.muted);
  };

  /* ---------- الكاميرا: أسامة يشوفك ---------- */
  function stopCamera(c) {
    clearInterval(c.frames);
    c.video?.getTracks().forEach(t => t.stop());
    c.video = null;
    const self = el('vcSelf'); self.srcObject = null; self.hidden = true; el('vcFlip').hidden = true;
    el('vcCam').classList.add('off'); el('vcCam').ariaPressed = 'false';
  }

  // في الجوال يبدل بين الأمامية والخلفية، وإذا ما فيه إلا كاميرا وحدة يعكس الصورة
  el('vcFlip').onclick = async () => {
    const c = call, self = el('vcSelf');
    if (!c?.video || c.opening) return;
    c.opening = true;
    try {
      const old = c.video.getVideoTracks()[0].getSettings();
      const cameras = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
      if (cameras.length < 2) {
        self.style.transform = self.style.transform ? '' : 'scaleX(-1)';
        return;
      }
      const at = cameras.findIndex(d => d.deviceId === old.deviceId);
      const back = old.facingMode !== 'environment';
      const want = matchMedia('(pointer: coarse)').matches
        ? { facingMode: { exact: back ? 'environment' : 'user' } }
        : { deviceId: { exact: cameras[(at + 1) % cameras.length].deviceId } };
      c.video.getTracks().forEach(t => t.stop()); // بعض الجوالات ما تفتح ثنتين مع بعض
      const video = await navigator.mediaDevices.getUserMedia({ video: { ...want, width: { ideal: 640 } } })
        .catch(() => navigator.mediaDevices.getUserMedia({ video: { deviceId: old.deviceId } }));
      if (c !== call || !c.video) return video.getTracks().forEach(t => t.stop());
      c.video = video; self.srcObject = video;
      self.style.transform = video.getVideoTracks()[0].getSettings().facingMode === 'environment' ? '' : 'scaleX(-1)';
      await self.play().catch(() => {});
    } catch (e) {
      console.error(e);
      if (c === call) { stopCamera(c); el('vcText').textContent = 'ما قدرت أقلب الكاميرا، افتحها مرة ثانية'; }
    } finally { c.opening = false; }
  };

  el('vcCam').onclick = async () => {
    const c = call;
    if (!c || c.opening) return;
    if (c.video) return stopCamera(c);
    c.opening = true;
    try {
      const video = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } } });
      if (c !== call) return video.getTracks().forEach(t => t.stop());
      c.video = video;
      const self = el('vcSelf'); self.srcObject = video; self.hidden = false; el('vcFlip').hidden = false;
      self.style.transform = 'scaleX(-1)'; // الأمامية مثل المراية
      el('vcCam').classList.remove('off'); el('vcCam').ariaPressed = 'true';
      await self.play().catch(() => {});
      const shot = document.createElement('canvas');
      let sent = 0;
      const frame = () => {
        if (!self.videoWidth || c.ws?.readyState !== 1) return;
        shot.width = 512; shot.height = Math.round(512 * self.videoHeight / self.videoWidth);
        shot.getContext('2d').drawImage(self, 0, 0, shot.width, shot.height);
        send(c, { realtimeInput: { video: { data: shot.toDataURL('image/jpeg', .6).split(',')[1], mimeType: 'image/jpeg' } } });
        // أول ما يشوفك يعلق من نفسه
        if (++sent === 2) send(c, { realtimeInput: { text: 'فتحت الكاميرا. علق بجملة قصيرة ولطيفة على اللي تشوفه الحين.' } });
      };
      c.frames = setInterval(frame, 1000); // صورة كل ثانية
    } catch (e) {
      console.error(e);
      if (c === call) el('vcText').textContent = 'ما قدرت أفتح الكاميرا، اسمح بها من المتصفح';
    } finally { c.opening = false; }
  };
  // لمس الوجه يقاطع الكلام
  screen.addEventListener('click', e => { if (e.target === canvas && call && isTalking(call)) { call.skip = true; hushRobot(call); } });
  // نعرض التنبيهات المهمة فقط (مايك، اتصال، انقطاع)
  const state = t => el('vcState').textContent = /اسمح|ما قدرت|المس|انتهت/.test(t) ? t : '';

  /* ---------- الاتصال المباشر بـ Gemini Live ---------- */
  const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  const send = (c, message) => { if (c.ws?.readyState === 1) c.ws.send(JSON.stringify(message)); };
  const isTalking = c => c.audio.currentTime < c.at;

  async function connect(c) {
    const problems = [];
    for (const model of [best, ...[0, 1, 2].filter(x => x !== best)]) {
      let data = null;
      if (!c.handle && spare[c.robot.id]?.model === model) {
        const item = spare[c.robot.id]; delete spare[c.robot.id]; // المفتاح يستخدم مرة وحدة
        if (Date.now() - item.at < 20 * 60000) data = await within(item.data, 15000, 'voice404 ما ردت').catch(() => null);
      }
      if (!data?.token) {
        const res = await within(request({ robot: c.robot.id, model, handle: c.handle }, c.abort.signal), 15000, 'دالة voice404 ما ردت خلال 15 ثانية، شيّك على Logs حقتها');
        data = await within(res.json(), 5000, 'رد voice404 ما اكتمل');
      }
      const { token, setup, error } = data;
      if (!token) throw new Error(error || 'حدّث دالة voice404 في Supabase');
      if (c !== call) return;
      try {
        await dial(c, token, setup);
        best = model; try { localStorage.setItem('vcModel', model); } catch {}
        return;
      }
      catch (e) { problems.push(setup.model.replace('models/', '') + ': ' + e.message); console.error(e); }
    }
    throw new Error(problems.join(' | '));
  }

  function dial(c, token, setup) {
    return new Promise((resolve, reject) => {
      const ws = c.ws = new WebSocket(WS + encodeURIComponent(token));
      ws.binaryType = 'arraybuffer';
      let ready = false;
      const timer = setTimeout(() => { reject(new Error('Gemini ما رد خلال 8 ثواني (' + setup.model + ')')); ws.close(); }, 8000);
      ws.onopen = () => ws.send(JSON.stringify({ setup }));
      ws.onmessage = e => {
        const message = JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data));
        if (message.sessionResumptionUpdate?.resumable) c.handle = message.sessionResumptionUpdate.newHandle;
        if (message.setupComplete) { c.openedAt = Date.now(); ready = true; clearTimeout(timer); resolve(); }
        if (c === call && message.serverContent) receive(c, message.serverContent);
      };
      ws.onclose = e => {
        clearTimeout(timer);
        if (!ready) return reject(new Error('Gemini قفل الاتصال ' + e.code + ' ' + e.reason));
        if (c !== call || c.ws !== ws) return;
        const ended = text => { state('انتهت المكالمة'); el('vcText').textContent = text || 'اضغط إنهاء واتصل مرة ثانية'; };
        // انقطع بعد ما كان شغال: نرجع نتصل لحالنا
        if (Date.now() - c.openedAt < 5000) return ended(e.reason);
        state('أعيد الاتصال…');
        connect(c).catch(problem => { if (c === call) ended(problem.message); });
      };
    });
  }

  function receive(c, content) {
    if (content.interrupted) hushRobot(c);
    for (const part of content.modelTurn?.parts || []) {
      if (part.inlineData && !c.skip) enqueue(c, part.inlineData.data);
    }
    const text = content.outputTranscription?.text;
    if (text) {
      if (c.fresh) { c.caption = ''; c.fresh = false; }
      c.caption += text; el('vcText').textContent = '';
      c.mood = /آسف|أسف|للأسف|الله يعين/.test(c.caption) ? 'sad' : /ما شاء الله|معقولة|جد؟|والله؟/.test(c.caption) ? 'surprised' : 'happy';
    }
    if (content.turnComplete || content.interrupted) { c.skip = false; c.fresh = true; }
  }

  // يشغل صوت PCM 24kHz أول ما يوصل
  function enqueue(c, b64) {
    if (!c.meter) {
      c.meter = c.audio.createAnalyser(); c.meter.fftSize = 512; c.meter.connect(c.audio.destination);
    }
    const bytes = Uint8Array.from(atob(b64), x => x.charCodeAt(0));
    const pcm = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
    if (!pcm.length) return;
    const buffer = c.audio.createBuffer(1, pcm.length, 24000), channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 32768;
    answered(c);
    const source = c.audio.createBufferSource();
    source.buffer = buffer; source.connect(c.meter);
    c.at = Math.max(c.at, c.audio.currentTime + .04);
    source.start(c.at); c.at += buffer.duration;
    c.playing.push(source);
    source.onended = () => c.playing.splice(c.playing.indexOf(source), 1);
    const samples = new Float32Array(c.meter.fftSize);
    c.measure = () => {
      if (!isTalking(c)) return 0;
      c.meter.getFloatTimeDomainData(samples);
      return Math.min(1, Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length) * 6);
    };
  }

  function hushRobot(c) {
    [...c.playing].forEach(x => x.stop());
    c.playing = []; c.at = 0;
  }

  /* ---------- المايك: يرسل صوتك أول بأول ---------- */
  function listen(c) {
    const src = c.audio.createMediaStreamSource(c.stream), node = c.audio.createScriptProcessor(1024, 1, 1);
    const ratio = c.audio.sampleRate / 16000;
    let shown = '', heardAt = 0, asked = 0;
    node.onaudioprocess = e => {
      if (c !== call || c.ws?.readyState !== 1) return;
      const data = e.inputBuffer.getChannelData(0), talking = isTalking(c);
      const silent = c.muted || talking || c.ringing; // وهو يتكلم نرسل سكوت، عشان ما يسمع نفسه
      const pcm = new Int16Array(Math.floor(data.length / ratio));
      let energy = 0;
      for (let i = 0; i < pcm.length; i++) {
        const from = Math.floor(i * ratio), to = Math.floor((i + 1) * ratio);
        let sum = 0; for (let j = from; j < to; j++) sum += data[j];
        const v = silent ? 0 : Math.max(-1, Math.min(1, sum / (to - from)));
        energy += v * v; pcm[i] = v * 32767;
      }
      if (Math.sqrt(energy / pcm.length) > .02) heardAt = performance.now();
      send(c, { realtimeInput: { audio: { data: btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))), mimeType: 'audio/pcm;rate=16000' } } });
      const now = talking ? 'يتكلم…' : c.muted ? 'المايك مكتوم' : performance.now() - heardAt < 600 ? 'أسمع صوتك…' : 'أسمعك…';
      if (now !== shown) state(shown = now);
      // تكلمت وسكت 8 ثواني وما جا أي رد: نقولها على الشاشة
      if (talking) asked = 0;
      else if (now === 'أسمع صوتك…') asked = performance.now();
      else if (asked && performance.now() - asked > 8000) { asked = 0; el('vcText').textContent = 'سمعتك بس Gemini ما رد، أنهِ المكالمة واتصل مرة ثانية'; }
    };
    src.connect(node); node.connect(c.audio.destination);
    c.mic = [src, node];
  }

  /* ---------- الوجه والجسم ---------- */
  const MOODS = {
    neutral: { mouthSmileLeft: .12, mouthSmileRight: .12 },
    happy: { mouthSmileLeft: .4, mouthSmileRight: .4, cheekSquintLeft: .25, cheekSquintRight: .25, eyeSquintLeft: .12, eyeSquintRight: .12 },
    sad: { mouthFrownLeft: .4, mouthFrownRight: .4, browInnerUp: .55 },
    surprised: { browInnerUp: .6, browOuterUpLeft: .5, browOuterUpRight: .5, eyeWideLeft: .45, eyeWideRight: .45 },
    serious: { browDownLeft: .35, browDownRight: .35, mouthPressLeft: .2, mouthPressRight: .2 },
  };
  // مكان الكف لكل يد: [لبرا، تحت الرأس، لقدام] بالمتر. null = اليد مرتاحة
  const GESTURES = {
    rest: [null, null],
    right: [null, [.17, -.38, .27]],
    left: [[.17, -.38, .27], null],
    both: [[.2, -.42, .25], [.2, -.42, .25]],
    point: [null, [.13, -.29, .3]],
    chest: [null, [.02, -.34, .17]],
  };

  async function avatar(c) {
    const [THREE, { GLTFLoader }, { DecalGeometry }, { RGBELoader }] = await modules;
    const model = await files[c.robot.model];
    if (!model) { delete files[c.robot.model]; throw new Error('ملف man.glb ما تحمل'); }
    const gltf = await new GLTFLoader().loadAsync(model);
    if (c !== call) return;
    const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    canvas.addEventListener('webglcontextlost', () => {
      if (c === call) el('vcText').textContent = 'الجهاز ما قدر يعرض المجسم ثلاثي الأبعاد';
    });
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .05, 50);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const sun = new THREE.DirectionalLight(0xfff1e0, .9); sun.position.set(1.2, 1.6, 2); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x9ec5ff, .9); rim.position.set(-2, 2, -1); scene.add(rim);
    scene.add(gltf.scene);

    // خلفية غرفة حقيقية مصورة 360 درجة
    let bg = await new RGBELoader().loadAsync(await files[c.robot.bg]).catch(() => null);
    if (bg) {
      bg.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = pmrem.fromEquirectangular(bg).texture;
      scene.environmentIntensity = .45;
      scene.backgroundBlurriness = .025;
      scene.backgroundIntensity = .45;
    } else { bg = new THREE.CanvasTexture(room()); bg.colorSpace = THREE.SRGBColorSpace; }
    scene.background = bg;

    const faces = [], bones = {};
    gltf.scene.traverse(o => {
      if (o.morphTargetDictionary) faces.push(o);
      if (o.isBone) bones[o.name] = o;
      o.frustumCulled = false;
    });

    // يوجه العظمة بحيث ابنها يصير في اتجاه معين
    const aim = (bone, child, direction, amount = 1) => {
      bone.updateWorldMatrix(true, true);
      const from = child.getWorldPosition(v()).sub(bone.getWorldPosition(v())).normalize();
      const world = new THREE.Quaternion().setFromUnitVectors(from, direction.clone().normalize())
        .multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
      const local = bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world);
      bone.quaternion.slerp(local, amount);
    };
    gltf.scene.updateMatrixWorld(true);
    const head = bones.Head.getWorldPosition(v());
    const headRest = bones.Head.rotation.clone();

    const arms = [['Left', 1], ['Right', -1]].map(([name, side]) => {
      const upper = bones[name + 'Arm'], fore = bones[name + 'ForeArm'], hand = bones[name + 'Hand'];
      const s = upper.getWorldPosition(v()), e = fore.getWorldPosition(v()), h = hand.getWorldPosition(v());
      const arm = { upper, fore, hand, side, l1: s.distanceTo(e), l2: e.distanceTo(h) };
      // وضعية الراحة: الذراع نازلة
      aim(upper, fore, v(.2 * side, -1, .02)); aim(fore, hand, v(.1 * side, -1, .12));
      arm.rest = hand.getWorldPosition(v());
      arm.target = arm.rest.clone(); arm.speed = v(); arm.lift = 0;
      arm.handRest = hand.quaternion.clone(); arm.upperRest = upper.quaternion.clone(); arm.foreRest = fore.quaternion.clone();
      return arm;
    });
    // أصابع مرتخية
    for (const name in bones) {
      if (/Hand(Index|Middle|Ring|Pinky)[123]$/.test(name)) bones[name].rotateX(.22);
    }

    // يحسب الكتف والكوع عشان الكف يوصل للمكان المطلوب
    const reach = arm => {
      arm.upper.quaternion.copy(arm.upperRest); arm.fore.quaternion.copy(arm.foreRest); arm.hand.quaternion.copy(arm.handRest);
      if (arm.lift < .01) return;
      arm.upper.updateWorldMatrix(true, true);
      const s = arm.upper.getWorldPosition(v()), to = arm.target.clone().sub(s);
      const d = THREE.MathUtils.clamp(to.length(), Math.abs(arm.l1 - arm.l2) + .01, arm.l1 + arm.l2 - .005);
      to.normalize();
      const along = (arm.l1 ** 2 - arm.l2 ** 2 + d * d) / (2 * d);
      const out = Math.sqrt(Math.max(0, arm.l1 ** 2 - along ** 2));
      const pole = v(arm.side * .8, -1, -.25).projectOnPlane(to).normalize(); // الكوع لتحت ولبرا
      const elbow = s.clone().addScaledVector(to, along).addScaledVector(pole, out);
      aim(arm.upper, arm.fore, elbow.clone().sub(s));
      arm.upper.updateWorldMatrix(true, true);
      aim(arm.fore, arm.hand, s.clone().addScaledVector(to, d).sub(arm.fore.getWorldPosition(v())));
      arm.hand.rotateY(-arm.side * 1.15 * arm.lift); // الكف ينفتح لفوق وهو يشرح
    };

    const shirt = gltf.scene.getObjectByName('outfit_top');
    if (shirt) thobe(THREE, scene, gltf.scene, shirt, head, c.robot.logo);

    const current = {};
    const set = (name, goal, speed) => {
      const value = current[name] = (current[name] || 0) + (goal - (current[name] || 0)) * speed;
      for (const m of faces) { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = value; }
    };
    const names = [...new Set(Object.values(MOODS).flatMap(Object.keys))];
    let t = 0, last = performance.now(), blinkAt = 2, lookAt = 1, lx = 0, ly = 0, w = 0, h = 0;
    let level = 0, slow = 0, nod = 0, gesture = 'rest', gestureAt = 0, wasTalking = false;
    let spectrum;
    const draw = now => {
      if (c !== call) return;
      c.frame = requestAnimationFrame(draw);
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      const ease = speed => 1 - Math.exp(-dt * speed);
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
        w = canvas.clientWidth; h = canvas.clientHeight;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      }

      /* الفم: يحلل الصوت ويختار شكل الحرف */
      const talking = !!c.meter && isTalking(c);
      let loud = 0, low = 0, mid = 0, high = 0;
      if (talking) {
        spectrum ||= new Uint8Array(c.meter.frequencyBinCount);
        c.meter.smoothingTimeConstant = .4;
        c.meter.getByteFrequencyData(spectrum);
        const hz = c.audio.sampleRate / c.meter.fftSize;
        const band = (a, b) => {
          let sum = 0, n = 0;
          for (let i = Math.floor(a / hz); i <= b / hz && i < spectrum.length; i++) { sum += spectrum[i]; n++; }
          return n ? sum / n / 255 : 0;
        };
        low = band(150, 700); mid = band(700, 2500); high = band(3500, 8000);
        loud = Math.min(1, Math.max(0, (Math.max(low, mid) - .2) * 1.9));
      }
      level += (loud - level) * ease(loud > level ? 30 : 16);
      slow += (level - slow) * ease(3);
      const total = low + mid + high + .001;
      const hiss = Math.max(0, high / total - .22) * 3;
      set('jawOpen', level * (.16 + .14 * low / total), ease(28));
      set('viseme_aa', level * Math.min(1, mid / total * 1.4) * .6, ease(24));
      set('viseme_O', level * Math.max(0, low / total - .45) * 2, ease(20));
      set('viseme_E', level * Math.max(0, mid / total - .35) * 1.3, ease(22));
      set('viseme_SS', Math.min(.7, hiss * level * 1.5), ease(30));
      set('viseme_PP', talking && loud < .08 && slow > .2 ? .6 : 0, ease(30)); // الشفايف تنطبق بين الكلمات

      /* التعابير والعيون */
      for (const n of names) set(n, MOODS[c.mood]?.[n] || 0, ease(6));
      const stress = Math.max(0, level - slow); // نبرة قوية: يرفع حواجبه ويهز راسه
      set('browInnerUp', (MOODS[c.mood]?.browInnerUp || 0) + stress * .9, ease(10));
      nod += (stress - nod) * ease(9);
      if (t > blinkAt + .15) blinkAt = t + 1.8 + Math.random() * 3.2;
      const blink = t > blinkAt ? 1 : 0;
      set('eyeBlinkLeft', blink, .65); set('eyeBlinkRight', blink, .65);
      if (t > lookAt) { lookAt = t + .8 + Math.random() * 2.2; lx = Math.random() < .5 ? 0 : (Math.random() - .5) * .35; ly = (Math.random() - .5) * .12; }
      set('eyeLookOutLeft', Math.max(0, lx), ease(18)); set('eyeLookInRight', Math.max(0, lx), ease(18));
      set('eyeLookInLeft', Math.max(0, -lx), ease(18)); set('eyeLookOutRight', Math.max(0, -lx), ease(18));
      set('eyeLookUpLeft', Math.max(0, ly), ease(18)); set('eyeLookUpRight', Math.max(0, ly), ease(18));

      /* اليدين: حركة تتغير مع الكلام */
      if (talking && (!wasTalking || t > gestureAt)) {
        const greeting = /السلام|هلا|حياك|مرحبا|أبشر|ابشر/.test(c.caption);
        const choices = ['right', 'left', 'both', 'point', 'rest'].filter(x => x !== gesture);
        gesture = !wasTalking && greeting ? 'chest' : choices[Math.floor(Math.random() * choices.length)];
        gestureAt = t + 1.4 + Math.random() * 1.6;
      }
      if (!talking && t > gestureAt - .8) gesture = 'rest';
      wasTalking = talking;
      arms.forEach((arm, i) => {
        const goal = GESTURES[gesture][i];
        const to = goal ? v(head.x + arm.side * goal[0], head.y + goal[1] + nod * .08, head.z + goal[2]) : arm.rest;
        // نابض ناعم: يتسارع ويهدى مثل اليد الحقيقية
        arm.speed.addScaledVector(to.clone().sub(arm.target), 38 * dt).multiplyScalar(Math.exp(-10.5 * dt));
        arm.target.addScaledVector(arm.speed, dt);
        arm.lift += ((goal ? 1 : 0) - arm.lift) * ease(4.5);
        reach(arm);
      });

      bones.Head.rotation.x = headRest.x + Math.sin(t * .9) * .012 + nod * .22;
      bones.Head.rotation.y = headRest.y + Math.sin(t * .55) * .035 + Math.sin(t * 2.1) * slow * .05;
      bones.Head.rotation.z = headRest.z + Math.sin(t * .4) * .015 + Math.sin(t * 1.3) * slow * .035;

      const dist = camera.aspect < .8 ? 2.1 : 1.85, angle = Math.sin(t * .23) * .035;
      camera.position.set(head.x + Math.sin(angle) * dist, head.y - .06, head.z + Math.cos(angle) * dist);
      camera.lookAt(head.x, head.y - (camera.aspect < .8 ? .2 : .16), head.z);
      scene.backgroundRotation.y = c.robot.turn || 0;
      renderer.render(scene, camera);
    };
    c.dispose = () => {
      scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { Object.values(m).forEach(x => x?.isTexture && x.dispose()); m.dispose(); }); });
      bg.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss();
    };
    c.frame = requestAnimationFrame(draw);
  }

  // نسيج القماش: خيوط متقاطعة ناعمة
  function weave(size) {
    const k = document.createElement('canvas'); k.width = k.height = size;
    const g = k.getContext('2d');
    g.fillStyle = '#d6d2c8'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 2) {
      g.fillStyle = `rgba(120,112,96,${.05 + Math.random() * .07})`; g.fillRect(i, 0, 1, size);
      g.fillStyle = `rgba(255,255,255,${.08 + Math.random() * .1})`; g.fillRect(0, i, size, 1);
    }
    return k;
  }

  // ثوب أبيض: قماش منسوج، ياقة واقفة، جيزور بأزرار، وشعار مطرز داخل القماش
  function thobe(THREE, scene, root, shirt, head, logo) {
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    const ray = new THREE.Raycaster();
    const front = (x, y, what) => { ray.set(v(x, y, head.z + 1), v(0, 0, -1)); return ray.intersectObjects(what, true)[0]; };
    const texture = canvas => {
      const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 8;
      return map;
    };

    let low = head.y - .08;
    while (low > head.y - .4 && front(head.x, low, [root])?.object !== shirt) low -= .005;
    const top = new THREE.Box3().setFromObject(shirt, true).max.y + .012;
    const chest = logo && front(head.x + .085, head.y - .27, [shirt]);

    const size = 2048, fabric = weave(size), g = fabric.getContext('2d');
    if (chest?.uv) {
      // نعرف اتجاه القماش عند الصدر، عشان التطريز يطلع معدول على الجسم
      const { a, b, c: third } = chest.face, uv = shirt.geometry.attributes.uv;
      const [p0, p1, p2] = [a, b, third].map(i => shirt.localToWorld(shirt.getVertexPosition(i, v(0, 0, 0))));
      const [t0, t1, t2] = [a, b, third].map(i => [uv.getX(i) * size, uv.getY(i) * size]);
      const x1 = p1.x - p0.x, y1 = p0.y - p1.y, x2 = p2.x - p0.x, y2 = p0.y - p2.y, det = x1 * y2 - x2 * y1;
      const m = k => [((t1[k] - t0[k]) * y2 - (t2[k] - t0[k]) * y1) / det, ((t2[k] - t0[k]) * x1 - (t1[k] - t0[k]) * x2) / det];
      const [ux, uy] = m(0), [wx, wy] = m(1);
      const unit = .000135; // حجم الجيب والتطريز
      g.save();
      g.setTransform(ux * unit, wx * unit, uy * unit, wy * unit, chest.uv.x * size, chest.uv.y * size);
      // جيب بخياطة
      g.strokeStyle = 'rgba(110,104,90,.6)'; g.lineWidth = 9; g.setLineDash([28, 18]);
      g.beginPath(); g.moveTo(-390, -270); g.lineTo(-390, 270); g.quadraticCurveTo(0, 420, 390, 270); g.lineTo(390, -270); g.stroke();
      g.setLineDash([]); g.beginPath(); g.moveTo(-390, -270); g.lineTo(390, -270); g.stroke();
      // تطريز: ظل، ثم خيوط مائلة داخل الحروف
      const stitched = document.createElement('canvas'); stitched.width = 640; stitched.height = 280;
      const s = stitched.getContext('2d');
      s.font = '900 230px Arial, sans-serif'; s.textAlign = 'center'; s.textBaseline = 'middle';
      s.fillStyle = '#12704b'; s.fillText(logo, 320, 150);
      s.globalCompositeOperation = 'source-atop';
      for (let x = -300; x < 700; x += 11) {
        s.lineWidth = 4;
        s.strokeStyle = 'rgba(150,235,190,.45)'; s.beginPath(); s.moveTo(x, 280); s.lineTo(x + 150, 0); s.stroke();
        s.strokeStyle = 'rgba(0,30,18,.4)'; s.beginPath(); s.moveTo(x + 5, 280); s.lineTo(x + 155, 0); s.stroke();
      }
      g.shadowColor = 'rgba(40,35,20,.6)'; g.shadowBlur = 5; g.shadowOffsetY = 6;
      g.drawImage(stitched, -320, -140, 640, 280);
      g.restore();
    }
    const cloth = shirt.material = new THREE.MeshStandardMaterial({
      map: texture(fabric), roughness: .92, metalness: 0,
      normalMap: shirt.material.normalMap, normalScale: shirt.material.normalScale,
    });

    // الياقة: تغطي فتحة الرقبة بنفس القماش
    const around = 96, down = 24, cz = head.z - .01, rows = [];
    for (let j = 0; j <= down; j++) {
      const radius = [], heights = [];
      for (let i = 0; i < around; i++) {
        const a = i / around * Math.PI * 2, f = Math.max(0, Math.cos(a)) ** 3;
        const bottom = top - .035 - Math.max(0, top - .035 - (low - .03)) * f;
        const y = top + (bottom - top) * j / down, dir = v(Math.sin(a), 0, Math.cos(a));
        ray.set(v(head.x, y, cz).addScaledVector(dir, .4), dir.clone().negate());
        const hit = ray.intersectObject(root, true).find(x => Math.hypot(x.point.x - head.x, x.point.z - cz) < .13);
        radius.push((hit ? Math.hypot(hit.point.x - head.x, hit.point.z - cz) : .065) + .0065);
        heights.push(y);
      }
      // تنعيم الحواف
      for (let pass = 0; pass < 4; pass++) {
        const before = [...radius];
        for (let i = 0; i < around; i++) radius[i] = Math.max(before[i] - .002, (before[(i + around - 1) % around] + before[i] * 2 + before[(i + 1) % around]) / 4);
      }
      rows.push({ radius, heights });
    }
    const points = [], uvs = [], index = [];
    rows.forEach(({ radius, heights }, j) => {
      for (let i = 0; i <= around; i++) {
        const a = i / around * Math.PI * 2, r = radius[i % around];
        points.push(head.x + Math.sin(a) * r, heights[i % around], cz + Math.cos(a) * r);
        uvs.push(i / around * .5, j / down * .08);
      }
    });
    for (let j = 0; j < down; j++) for (let i = 0; i < around; i++) {
      const a = j * (around + 1) + i, b = a + around + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(index); geometry.computeVertexNormals();
    const plain = new THREE.MeshStandardMaterial({ map: texture(weave(1024)), roughness: .92, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(geometry, plain));

    const ring = offset => new THREE.CatmullRomCurve3(rows[0].radius.map((r, i) => {
      const a = i / around * Math.PI * 2;
      return v(head.x + Math.sin(a) * (r + .0008), top - offset, cz + Math.cos(a) * (r + .0008));
    }), true);
    const seam = new THREE.MeshStandardMaterial({ color: '#c4c0b5', roughness: .8 });
    for (const [offset, thick] of [[0, .0022], [.017, .0009]]) {
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(ring(offset), 160, thick, 8, true), seam));
    }

    // الجيزور: شريط قماش مسطح فيه أزرار
    scene.updateMatrixWorld(true);
    const line = [];
    for (let y = top - .025; y > low - .19; y -= .008) {
      const hit = front(head.x, y, [...scene.children]);
      if (hit) line.push(v(head.x, y, hit.point.z + .0016));
    }
    if (line.length < 3) return;
    const strip = [], stripUv = [], stripIndex = [];
    line.forEach((p, i) => {
      strip.push(p.x - .011, p.y, p.z, p.x + .011, p.y, p.z);
      stripUv.push(0, i / line.length * .2, .02, i / line.length * .2);
      if (i) { const n = i * 2; stripIndex.push(n - 2, n, n - 1, n, n + 1, n - 1); }
    });
    const band = new THREE.BufferGeometry();
    band.setAttribute('position', new THREE.Float32BufferAttribute(strip, 3));
    band.setAttribute('uv', new THREE.Float32BufferAttribute(stripUv, 2));
    band.setIndex(stripIndex); band.computeVertexNormals();
    scene.add(new THREE.Mesh(band, plain));
    for (const side of [-.011, .011]) {
      const edge = new THREE.CatmullRomCurve3(line.map(p => v(p.x + side, p.y, p.z + .0004)));
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(edge, 80, .0007, 6), seam));
    }
    const pearl = new THREE.MeshStandardMaterial({ color: '#e9e6de', roughness: .25, metalness: .15 });
    for (let i = 2; i < line.length; i += 6) {
      const button = new THREE.Mesh(new THREE.CylinderGeometry(.0048, .0048, .0022, 20), pearl);
      button.rotation.x = Math.PI / 2; button.position.copy(line[i]); button.position.z += .0015;
      scene.add(button);
    }
  }

  // خلفية احتياطية: مكتب بإضاءة دافية ومموهة (ضع man-bg.jpg لصورة حقيقية)
  function room() {
    const k = document.createElement('canvas'); k.width = 1024; k.height = 1024;
    const g = k.getContext('2d');
    const wall = g.createLinearGradient(0, 0, 1024, 1024); wall.addColorStop(0, '#4a4038'); wall.addColorStop(1, '#171513');
    g.fillStyle = wall; g.fillRect(0, 0, 1024, 1024);
    g.filter = 'blur(14px)';
    g.fillStyle = '#b8cbe0'; g.fillRect(40, 90, 270, 520);
    g.fillStyle = '#3a3029'; g.fillRect(165, 90, 16, 520); g.fillRect(40, 340, 270, 16);
    for (let y = 230; y < 800; y += 170) {
      g.fillStyle = '#2b1f17'; g.fillRect(690, y, 320, 22);
      for (let x = 705, i = 0; x < 990; x += 34, i++) {
        g.fillStyle = ['#7a3b32', '#2f4f57', '#9a7b4f', '#43523a'][(i + y) % 4];
        const high = 80 + (i * 37 % 50); g.fillRect(x, y - high, 26, high);
      }
    }
    for (const [x, y, r] of [[610, 210, 70], [380, 160, 28], [930, 110, 36]]) {
      const glow = g.createRadialGradient(x, y, 0, x, y, r * 2.5);
      glow.addColorStop(0, '#ffdca0'); glow.addColorStop(1, '#ffdca000');
      g.fillStyle = glow; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    }
    return k;
  }
})();

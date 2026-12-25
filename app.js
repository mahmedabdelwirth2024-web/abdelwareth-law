/* =========================================================
   محمد عبدالوارث للمحاماة والاستشارات القانونية
   Application Logic — Vanilla JS + LocalStorage Persistence
   ========================================================= */

(() => {
  'use strict';

  const STORAGE_KEY = 'abdelwareth_law_state_v1';

  /* ---------- Crisp Inline SVG Icons ---------- */
  const ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    'calendar-check': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M9 16l2 2 4-4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    message: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M8 14h.01M16 14h.01M9 17h6"/>',
    'bot-face': '<rect x="3" y="6" width="18" height="13" rx="4"/><path d="M8.5 11.5h.01M15.5 11.5h.01M8.5 15c1.1 1.1 5.9 1.1 7 0"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
    'folder-plus': '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M12 11v6M9 14h6"/>',
    'check-square': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    'bar-chart': '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    scale: '<path d="M12 3v18M5 7h14M5 7l-2.5 7h5L5 7zM19 7l-2.5 7h5L19 7zM8 21h8"/>',
    'trending-up': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    wallet: '<path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1"/><path d="M16 12h6v4h-6a2 2 0 0 1 0-4z"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>'
  };

  function svgIcon(name, cls = '') {
    const body = ICONS[name] || ICONS.zap;
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function hydrateIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      if (name && ICONS[name]) {
        el.innerHTML = svgIcon(name);
      }
    });
  }

  /* ---------- Utilities ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const offsetISO = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const uid = (p) => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const fmtMoney = (n) => Number(n || 0).toLocaleString('en-US');

  const AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const AR_DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

  const CAT_META = {
    hearing:   { label: 'جلسة', color: '#d89614' },
    procedure: { label: 'إجراء قانوني', color: '#df6b21' },
    reminder:  { label: 'تذكير', color: '#1e88c8' },
    personal:  { label: 'شخصي', color: '#9d2f7a' },
    fee:       { label: 'أتعاب مستحقة', color: '#b58918' },
    other:     { label: 'أخرى', color: '#4a5a75' }
  };

  function formatFullArabicDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return `${AR_DAYS[dt.getDay()]}، ${d} ${AR_MONTHS[m - 1]}، ${y}`;
  }

  /* ---------- Default State (Clean 0-state matching screenshots) ---------- */
  function createEmptyState() {
    return {
      settings: {
        lawyerName: 'محمد عبدالوارث',
        shortName: 'محمد عبدالوارث',
        tagline: 'مكتب المحاماة والاستشارات القانونية',
        phone: '',
        address: 'القاهرة، مصر',
        barNumber: '',
        theme: 'light'
      },
      ui: {
        period: 'month',
        waStripDismissed: false,
        checklistDismissed: false,
        portalInvited: false,
        aiAsked: false,
        calYear: new Date().getFullYear(),
        calMonth: new Date().getMonth(),
        calSelected: todayISO(),
        calCat: 'all',
        caseFilter: 'all'
      },
      clients: [],
      cases: [],
      events: [],
      tasks: [],
      invoices: [],
      expenses: [],
      documents: [],
      aiMessages: [
        {
          role: 'bot',
          text: 'أهلاً بحضرتك يا أستاذ محمد عبدالوارث! أنا المساعد القانوني الذكي لمكتبك. اسألني بالعامية عن أي مسألة قانونية مصرية، دفوع، مدد طعون، أو صياغة إنذار وعقد.'
        }
      ]
    };
  }

  function createDemoData() {
    const c1 = uid('cl'), c2 = uid('cl'), c3 = uid('cl'), c4 = uid('cl');
    const cs1 = uid('cs'), cs2 = uid('cs'), cs3 = uid('cs');
    return {
      clients: [
        { id: c1, name: 'أحمد محمود الشريف', phone: '01012345678', nationalId: '28503121401234', notes: 'قضية تعويض مدني', portalInvited: true },
        { id: c2, name: 'شركة النيل للتوريدات', phone: '01298765432', nationalId: 'س.ت 45812', notes: 'عقد توريد ونزاع تجاري', portalInvited: false },
        { id: c3, name: 'منى حسن إبراهيم', phone: '01155443322', nationalId: '29108151200567', notes: 'أحوال شخصية — نفقة وحضانة', portalInvited: true },
        { id: c4, name: 'خالد عبد الرحمن سالم', phone: '01522334455', nationalId: '27911042100981', notes: 'جنحة شيك بدون رصيد', portalInvited: false }
      ],
      cases: [
        { id: cs1, number: '1428 لسنة 2026', court: 'محكمة شمال القاهرة الابتدائية', degree: 'ابتدائي', type: 'مدني', clientId: c1, opponent: 'شركة الأفق للمقاولات', status: 'active', nextDate: todayISO(), agreedFee: 25000 },
        { id: cs2, number: '892 لسنة 2026', court: 'المحكمة الاقتصادية بالقاهرة', degree: 'استئناف', type: 'تجاري', clientId: c2, opponent: 'مؤسسة الفجر للتجارة', status: 'active', nextDate: offsetISO(1), agreedFee: 45000 },
        { id: cs3, number: '3115 لسنة 2026', court: 'محكمة أسرة مدينة نصر', degree: 'أول درجة', type: 'أسرة', clientId: c3, opponent: 'طارق فتحي علي', status: 'postponed', nextDate: offsetISO(4), agreedFee: 15000 }
      ],
      events: [
        { id: uid('ev'), title: 'جلسة مرافعة — قضية 1428/2026', date: todayISO(), time: '09:30', cat: 'hearing', court: 'شمال القاهرة الابتدائية', caseId: cs1, clientId: c1 },
        { id: uid('ev'), title: 'جلسة استئناف — شركة النيل للتوريدات', date: offsetISO(1), time: '10:00', cat: 'hearing', court: 'المحكمة الاقتصادية بالقاهرة', caseId: cs2, clientId: c2 },
        { id: uid('ev'), title: 'تقديم حافظة مستندات وتصريح الشهر العقاري', date: offsetISO(2), time: '11:30', cat: 'procedure', court: 'مكتب شهر عقاري مدينة نصر', caseId: cs1, clientId: c1 },
        { id: uid('ev'), title: 'موعد استحقاق دفعة أتعاب ثانية', date: offsetISO(3), time: '14:00', cat: 'fee', court: '', caseId: cs2, clientId: c2 },
        { id: uid('ev'), title: 'جلسة نفقة — محكمة الأسرة', date: offsetISO(4), time: '09:00', cat: 'hearing', court: 'أسرة مدينة نصر', caseId: cs3, clientId: c3 },
        { id: uid('ev'), title: 'تذكير: مراجعة صحيفة الدعوى قبل القيد', date: offsetISO(6), time: '16:00', cat: 'reminder', court: '', caseId: cs3, clientId: c3 },
        { id: uid('ev'), title: 'اجتماع مع خالد عبدالرحمن لمراجعة الشيكات', date: offsetISO(8), time: '18:00', cat: 'personal', court: 'مقر المكتب', caseId: '', clientId: c4 }
      ],
      tasks: [
        { id: uid('tk'), title: 'إعداد مذكرة دفاع نهائية لقضية 1428 لسنة 2026', due: offsetISO(-1), priority: 'high', done: false },
        { id: uid('tk'), title: 'استخراج صورة رسمية من حكم أول درجة', due: offsetISO(2), priority: 'medium', done: false },
        { id: uid('tk'), title: 'إرسال إنذار على يد محضر لخصم شركة النيل', due: offsetISO(3), priority: 'high', done: false },
        { id: uid('tk'), title: 'مراجعة عقد التأسيس لشركة جديدة', due: offsetISO(-3), priority: 'low', done: true }
      ],
      invoices: [
        { id: uid('inv'), title: 'دفعة أولى أتعاب قضية تعويض مدني', clientId: c1, category: 'أتعاب قضايا', amount: 15000, date: offsetISO(-12), status: 'paid' },
        { id: uid('inv'), title: 'استشارة وصياغة عقد توريد', clientId: c2, category: 'استشارات وعقود', amount: 22000, date: offsetISO(-5), status: 'paid' },
        { id: uid('inv'), title: 'دفعة أتعاب قضية أسرة', clientId: c3, category: 'أتعاب قضايا', amount: 8000, date: offsetISO(-2), status: 'paid' },
        { id: uid('inv'), title: 'دفعة متأخرة — جنحة شيكات', clientId: c4, category: 'أتعاب قضايا', amount: 6500, date: offsetISO(-15), status: 'overdue' }
      ],
      expenses: [
        { id: uid('exp'), title: 'رسوم قضائية ودمغات', category: 'رسوم محاكم', amount: 3400, date: offsetISO(-10) },
        { id: uid('exp'), title: 'انتقالات ومأموريات محضرين', category: 'انتقالات وإعلانات', amount: 1850, date: offsetISO(-4) },
        { id: uid('exp'), title: 'مصروفات إدارية وتصوير مستندات', category: 'مصروفات مكتبية', amount: 1200, date: offsetISO(-1) }
      ]
    };
  }

  let state = loadState();
  let currentRoute = 'home';
  let carouselIdx = 0;
  let carouselTimer = null;
  let tourStep = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      return {
        ...createEmptyState(),
        ...parsed,
        settings: { ...createEmptyState().settings, ...(parsed.settings || {}) },
        ui: { ...createEmptyState().ui, ...(parsed.ui || {}) }
      };
    } catch {
      return createEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Storage save failed', e);
    }
    if (window.CloudSync && typeof window.CloudSync.schedulePush === 'function') {
      window.CloudSync.schedulePush();
    }
  }

  function toast(msg) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  /* ---------- Period Range Calculation ---------- */
  function getPeriodStart(period) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (period === '7d') d.setDate(d.getDate() - 6);
    else if (period === '30d') d.setDate(d.getDate() - 29);
    else if (period === 'month') d.setDate(1);
    else if (period === '3m') d.setMonth(d.getMonth() - 2, 1);
    else if (period === 'year') d.setMonth(0, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  const PERIOD_LABELS = {
    '7d': '7 أيام',
    '30d': '30 يوم',
    month: 'الشهر',
    '3m': '3 شهور',
    year: 'السنة'
  };

  /* ---------- Theme ---------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'light');
    const ico = document.getElementById('themeIcon');
    if (ico) {
      ico.setAttribute('data-icon', state.settings.theme === 'dark' ? 'sun' : 'moon');
      ico.innerHTML = svgIcon(state.settings.theme === 'dark' ? 'sun' : 'moon');
    }
  }

  /* ---------- Branding & Greeting ---------- */
  function renderBranding() {
    const shortName = state.settings.shortName || 'محمد عبدالوارث';
    const lawyerName = state.settings.lawyerName || 'محمد عبدالوارث';
    document.querySelectorAll('[data-office-short]').forEach((el) => { el.textContent = shortName; });
    document.querySelectorAll('[data-office-lawyer]').forEach((el) => { el.textContent = lawyerName; });
    const tag = document.getElementById('officeTagline');
    if (tag) tag.textContent = state.settings.tagline || 'مكتب المحاماة والاستشارات القانونية';
    const parts = lawyerName.trim().split(/\s+/);
    const initials = parts.length >= 2 ? `${parts[0][0]} ${parts[1][0]}` : lawyerName.slice(0, 2);
    const avatar = document.getElementById('sidebarAvatar');
    if (avatar) avatar.textContent = initials;

    const hr = new Date().getHours();
    const greet = hr < 12 ? 'صباح الخير' : 'مساء الخير';
    document.getElementById('greetingText').textContent = greet;
    document.getElementById('todayDateText').textContent = formatFullArabicDate(todayISO());
  }

  /* ---------- Navigation ---------- */
  function navigate(route) {
    currentRoute = route;
    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.dataset.view === route);
    });
    document.querySelectorAll('[data-route]').forEach((btn) => {
      if (btn.classList.contains('bottom-nav-item') || btn.classList.contains('sidebar-link')) {
        btn.classList.toggle('active', btn.dataset.route === route);
      }
    });
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderAll();
  }

  function openDrawer() {
    document.getElementById('drawerBackdrop').hidden = false;
    const d = document.getElementById('mobileDrawer');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    document.getElementById('drawerBackdrop').hidden = true;
    const d = document.getElementById('mobileDrawer');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
  }

  /* ---------- Carousel ---------- */
  function showSlide(idx) {
    carouselIdx = (idx + 4) % 4;
    document.querySelectorAll('.promo-slide').forEach((s, i) => s.classList.toggle('active', i === carouselIdx));
    document.querySelectorAll('#carouselDots .dot').forEach((d, i) => d.classList.toggle('active', i === carouselIdx));
  }

  function startCarousel() {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = setInterval(() => showSlide(carouselIdx + 1), 6200);
  }

  /* ---------- Render Home ---------- */
  function renderHome() {
    const today = todayISO();
    const period = state.ui.period || 'month';
    const startISO = getPeriodStart(period);

    const waStrip = document.getElementById('waStrip');
    waStrip.hidden = !!state.ui.waStripDismissed;

    const checklistCard = document.getElementById('checklistCard');
    checklistCard.hidden = !!state.ui.checklistDismissed;

    const hasAnyData = state.clients.length + state.cases.length + state.events.length + state.invoices.length > 0;
    document.getElementById('demoHintBar').hidden = hasAnyData;

    // Period financials
    const paidInvoices = state.invoices.filter((i) => i.status === 'paid' && i.date >= startISO);
    const periodExpenses = state.expenses.filter((e) => e.date >= startISO);
    const revenue = paidInvoices.reduce((a, b) => a + Number(b.amount || 0), 0);
    const expenses = periodExpenses.reduce((a, b) => a + Number(b.amount || 0), 0);
    const net = revenue - expenses;

    document.getElementById('heroBalanceLabel').textContent = `اللي فضل معاك • ${PERIOD_LABELS[period]}`;
    document.getElementById('heroNetBalance').textContent = fmtMoney(net);
    document.getElementById('totalRevenueText').textContent = fmtMoney(revenue);
    document.getElementById('totalExpensesText').textContent = fmtMoney(expenses);

    // Your Day cards
    const todayHearings = state.events.filter((e) => e.date === today && e.cat === 'hearing');
    const overdueTasks = state.tasks.filter((t) => !t.done && t.due && t.due < today);
    const overdueFees = state.invoices.filter((i) => i.status === 'overdue');
    const overdueFeesSum = overdueFees.reduce((a, b) => a + Number(b.amount || 0), 0);

    document.getElementById('dayHearingsCount').textContent = todayHearings.length;
    document.getElementById('dayHearingsSub').textContent = todayHearings.length
      ? `${todayHearings[0].title}`
      : 'مفيش جلسات النهارده';
    document.getElementById('dayCardHearings').classList.toggle('has-alert', todayHearings.length > 0);

    document.getElementById('dayTasksCount').textContent = overdueTasks.length;
    document.getElementById('dayTasksSub').textContent = overdueTasks.length
      ? `أهمها: ${overdueTasks[0].title}`
      : 'مفيش حاجة متأخرة';
    document.getElementById('dayCardTasks').classList.toggle('has-alert', overdueTasks.length > 0);

    document.getElementById('dayFeesCount').textContent = overdueFees.length;
    document.getElementById('dayFeesSub').textContent = overdueFees.length
      ? `إجمالي ${fmtMoney(overdueFeesSum)} ج مستحقة`
      : 'مفيش مستحقات متأخرة';
    document.getElementById('dayCardFees').classList.toggle('has-alert', overdueFees.length > 0);

    // Notification dot
    const notifCount = todayHearings.length + overdueTasks.length + overdueFees.length;
    document.getElementById('notifDot').hidden = notifCount === 0;

    // Sidebar badges
    const activeCases = state.cases.filter((c) => c.status === 'active').length;
    const sbCases = document.getElementById('sideBadgeCases');
    sbCases.textContent = activeCases; sbCases.hidden = activeCases === 0;
    const sbClients = document.getElementById('sideBadgeClients');
    sbClients.textContent = state.clients.length; sbClients.hidden = state.clients.length === 0;
    const sbHearings = document.getElementById('sideBadgeHearings');
    sbHearings.textContent = todayHearings.length; sbHearings.hidden = todayHearings.length === 0;

    // KPI Grid
    const openTasks = state.tasks.filter((t) => !t.done);
    document.getElementById('kpiCases').textContent = activeCases;
    document.getElementById('kpiClients').textContent = state.clients.length;
    document.getElementById('kpiHearings').textContent = todayHearings.length;
    document.getElementById('kpiTasks').textContent = openTasks.length;

    // Period active pill
    document.querySelectorAll('#periodTabs .period-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.period === period);
    });

    // Onboarding Checklist
    renderChecklist();

    // Financial Chart
    renderFinanceChart(paidInvoices, periodExpenses, period);

    // Breakdowns
    renderBreakdown('expensesBreakdown', periodExpenses, 'receipt', 'مفيش مصاريف في الفترة دي', 'bar-fill-navy');
    renderBreakdown('incomeBreakdown', paidInvoices, 'banknote', 'مفيش إيرادات في الفترة دي', 'bar-fill-gold');

    // Upcoming Hearings (next 7 days)
    const weekEnd = offsetISO(7);
    const upcoming = state.events
      .filter((e) => e.date >= today && e.date <= weekEnd && (e.cat === 'hearing' || e.cat === 'procedure'))
      .sort((a, b) => a.date.localeCompare(b.date));

    const upBox = document.getElementById('upcomingHearingsList');
    if (!upcoming.length) {
      upBox.innerHTML = `<div class="empty-dashed"><span class="empty-ico">${svgIcon('calendar')}</span><span>مفيش جلسات خلال الأسبوع الجاي</span></div>`;
    } else {
      upBox.innerHTML = upcoming.slice(0, 5).map((ev) => {
        const [, m, d] = ev.date.split('-').map(Number);
        const cl = state.clients.find((c) => c.id === ev.clientId);
        return `
          <div class="item-row">
            <div class="date-chip"><strong>${d}</strong><span>${AR_MONTHS[m - 1]}</span></div>
            <div class="item-body">
              <strong>${esc(ev.title)}</strong>
              <span>${esc(ev.court || 'موعد قضائي')}${ev.time ? ` • ${esc(ev.time)}` : ''}${cl ? ` • ${esc(cl.name)}` : ''}</span>
            </div>
            ${cl ? `<button type="button" class="pill-outline-btn" data-wa-event="${ev.id}" title="تذكير واتساب">${svgIcon('message')}</button>` : ''}
          </div>
        `;
      }).join('');
    }

    // Open Tasks List
    const taskBox = document.getElementById('openTasksList');
    if (!openTasks.length) {
      taskBox.innerHTML = `<div class="empty-dashed"><span class="empty-ico">${svgIcon('check-square')}</span><span>مفيش مهام مفتوحة</span></div>`;
    } else {
      taskBox.innerHTML = openTasks.slice(0, 5).map((t) => {
        const isLate = t.due && t.due < today;
        return `
          <div class="item-row ${t.done ? 'is-done' : ''}">
            <button type="button" class="check-circle ${t.done ? 'checked' : ''}" data-toggle-task="${t.id}" aria-label="إكمال المهمة">
              ${svgIcon('check')}
            </button>
            <div class="item-body">
              <strong>${esc(t.title)}</strong>
              <span style="${isLate ? 'color:var(--danger);font-weight:700;' : ''}">${t.due ? (isLate ? `متأخرة منذ ${t.due}` : `الاستحقاق: ${t.due}`) : 'بدون تاريخ محدد'}</span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderChecklist() {
    const steps = [
      { id: 'client', title: 'ضيف أول موكل', sub: 'الاسم ورقم الموبايل بس', done: state.clients.length > 0, action: 'add-client' },
      { id: 'case', title: 'ضيف أول قضية', sub: 'رقم القضية والمحكمة واختار الموكل', done: state.cases.length > 0, action: 'add-case' },
      { id: 'hearing', title: 'سجّل ميعاد الجلسة الجاية', sub: 'هتنزل في الأجندة ويجيلك تذكير قبلها', done: state.events.some((e) => e.cat === 'hearing'), action: 'add-event-hearing' },
      { id: 'fee', title: 'سجّل الأتعاب المتفق عليها', sub: 'وتابع اللي اتدفع واللي فاضل على الموكل', done: state.invoices.length > 0, action: 'add-invoice' },
      { id: 'portal', title: 'ادعي موكل لبوابة الموكل', sub: 'يتابع قضيته وجلساته من موبايله من غير ما يتصل بيك', done: state.ui.portalInvited || state.clients.some((c) => c.portalInvited), action: 'route-clients' },
      { id: 'ai', title: 'اسأل المساعد القانوني بالذكاء الاصطناعي', sub: 'اكتب أي سؤال قانوني وهيرد عليك بالمواد والأحكام', done: state.ui.aiAsked, action: 'open-ai' }
    ];
    const doneCount = steps.filter((s) => s.done).length;
    const firstPendingIdx = steps.findIndex((s) => !s.done);
    document.getElementById('checklistMeta').textContent = `خلّصت ${doneCount} من ${steps.length} — كل خطوة بتفتحلك الفورم على طول`;
    document.getElementById('checklistProgress').style.width = `${Math.round((doneCount / steps.length) * 100)}%`;

    document.getElementById('onboardingSteps').innerHTML = steps.map((st, idx) => {
      const isNext = idx === firstPendingIdx;
      const cls = st.done ? 'is-done' : isNext ? 'is-next' : '';
      return `
        <div class="step-row ${cls}">
          <span class="step-num">${st.done ? svgIcon('check') : idx + 1}</span>
          <div class="step-copy">
            <strong>${st.title}</strong>
            <span>${st.sub}</span>
          </div>
          <button type="button" class="step-btn" data-action="${st.action}">
            ${st.done ? 'تم' : isNext ? 'ابدأ' : 'افتح'}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderFinanceChart(paidInvoices, periodExpenses, period) {
    const container = document.getElementById('financeChart');
    const isDark = state.settings.theme === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#e6ebf3';
    const labelColor = isDark ? '#8aa0c2' : '#7a8aa3';

    // Build buckets
    const buckets = [];
    const now = new Date();
    if (period === '7d') {
      for (let i = 6; i >= 0; i--) {
        const iso = offsetISO(-i);
        const dt = new Date(now); dt.setDate(now.getDate() - i);
        buckets.push({ key: iso, label: AR_DAYS[dt.getDay()].slice(0, 5), rev: 0, exp: 0 });
      }
      paidInvoices.forEach((x) => { const b = buckets.find((k) => k.key === x.date); if (b) b.rev += Number(x.amount); });
      periodExpenses.forEach((x) => { const b = buckets.find((k) => k.key === x.date); if (b) b.exp += Number(x.amount); });
    } else if (period === '3m' || period === 'year') {
      const monthsBack = period === '3m' ? 3 : 6;
      for (let i = monthsBack - 1; i >= 0; i--) {
        const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
        buckets.push({ key, label: AR_MONTHS[dt.getMonth()], rev: 0, exp: 0 });
      }
      paidInvoices.forEach((x) => { const b = buckets.find((k) => x.date.startsWith(k.key)); if (b) b.rev += Number(x.amount); });
      periodExpenses.forEach((x) => { const b = buckets.find((k) => x.date.startsWith(k.key)); if (b) b.exp += Number(x.amount); });
    } else {
      // 4 weeks view for month / 30d
      for (let w = 3; w >= 0; w--) {
        buckets.push({ key: w, label: w === 0 ? 'هذا الأسبوع' : `قبل ${w} أ`, rev: 0, exp: 0 });
      }
      const assign = (iso, field, amt) => {
        const diffDays = Math.floor((Date.now() - new Date(iso + 'T12:00:00').getTime()) / 86400000);
        const wIdx = Math.min(3, Math.max(0, Math.floor(diffDays / 7)));
        const b = buckets.find((k) => k.key === wIdx);
        if (b) b[field] += Number(amt);
      };
      paidInvoices.forEach((x) => assign(x.date, 'rev', x.amount));
      periodExpenses.forEach((x) => assign(x.date, 'exp', x.amount));
    }

    const maxRaw = Math.max(1, ...buckets.map((b) => Math.max(b.rev, b.exp)));
    const maxVal = maxRaw <= 1 ? 1 : Math.ceil(maxRaw / 1000) * 1000;
    const W = 560, H = 210, padL = 48, padR = 16, padT = 16, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const steps = 5;

    let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">`;
    for (let i = 0; i <= steps; i++) {
      const val = (maxVal / steps) * i;
      const y = padT + plotH - (plotH * i) / steps;
      const label = maxRaw <= 1 ? (i === 0 ? '0' : (i / steps).toFixed(1)) : fmtMoney(Math.round(val));
      svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${gridColor}" stroke-width="1"/>`;
      svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="${labelColor}" font-size="11">${label}</text>`;
    }

    const slotW = plotW / buckets.length;
    const barW = Math.min(24, slotW * 0.28);

    buckets.forEach((b, i) => {
      const cx = padL + slotW * i + slotW / 2;
      const revH = maxRaw <= 1 ? 0 : (b.rev / maxVal) * plotH;
      const expH = maxRaw <= 1 ? 0 : (b.exp / maxVal) * plotH;
      const baseY = padT + plotH;

      svg += `<rect x="${cx - barW - 2}" y="${baseY - revH}" width="${barW}" height="${Math.max(0, revH)}" rx="5" fill="#eba922"><title>الإيرادات: ${fmtMoney(b.rev)} ج</title></rect>`;
      svg += `<rect x="${cx + 2}" y="${baseY - expH}" width="${barW}" height="${Math.max(0, expH)}" rx="5" fill="${isDark ? '#3a62a0' : '#0f2547'}"><title>المصاريف: ${fmtMoney(b.exp)} ج</title></rect>`;
      svg += `<text x="${cx}" y="${H - 12}" text-anchor="middle" fill="${labelColor}" font-size="11" font-weight="600">${esc(b.label)}</text>`;
    });

    svg += '</svg>';
    container.innerHTML = svg;
  }

  function renderBreakdown(containerId, items, iconName, emptyText, barClass) {
    const el = document.getElementById(containerId);
    if (!items.length) {
      el.innerHTML = `<div class="empty-dashed"><span class="empty-ico">${svgIcon(iconName)}</span><span>${emptyText}</span></div>`;
      return;
    }
    const grouped = {};
    let total = 0;
    items.forEach((it) => {
      const key = it.category || 'أخرى';
      grouped[key] = (grouped[key] || 0) + Number(it.amount || 0);
      total += Number(it.amount || 0);
    });
    el.innerHTML = Object.entries(grouped)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amt]) => {
        const pct = total ? Math.round((amt / total) * 100) : 0;
        return `
          <div class="bar-item">
            <div class="bar-item-head">
              <strong>${esc(cat)}</strong>
              <span>${fmtMoney(amt)} ج (${pct}%)</span>
            </div>
            <div class="bar-track"><div class="${barClass}" style="width:${pct}%;"></div></div>
          </div>
        `;
      }).join('');
  }

  /* ---------- Render Cases ---------- */
  function renderCases() {
    const query = (document.getElementById('casesSearchInput').value || '').trim().toLowerCase();
    const filter = state.ui.caseFilter || 'all';
    document.querySelectorAll('#casesFilterPills .filter-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.filter === filter);
    });

    const filtered = state.cases.filter((cs) => {
      if (filter !== 'all' && cs.status !== filter) return false;
      if (!query) return true;
      const cl = state.clients.find((c) => c.id === cs.clientId);
      const hay = `${cs.number} ${cs.court} ${cs.opponent} ${cs.type} ${cl?.name || ''}`.toLowerCase();
      return hay.includes(query);
    });

    const container = document.getElementById('casesListContainer');
    if (!filtered.length) {
      container.innerHTML = `<div class="panel-card"><div class="empty-dashed"><span class="empty-ico">${svgIcon('briefcase')}</span><span>لا توجد قضايا مطابقة حالياً</span><button type="button" class="btn-gold" data-action="add-case">إضافة أول قضية</button></div></div>`;
      return;
    }

    const statusMap = {
      active: { label: 'نشطة', cls: 'badge-active' },
      postponed: { label: 'مؤجلة', cls: 'badge-postponed' },
      closed: { label: 'منتهية', cls: 'badge-closed' }
    };

    container.innerHTML = filtered.map((cs) => {
      const cl = state.clients.find((c) => c.id === cs.clientId);
      const st = statusMap[cs.status] || statusMap.active;
      const caseDocsCount = (state.documents || []).filter((d) => d.ownerType === 'case' && d.ownerId === cs.id).length;
      const clientDocsCount = cs.clientId ? (state.documents || []).filter((d) => d.ownerType === 'client' && d.ownerId === cs.clientId).length : 0;
      const totalDocs = caseDocsCount + clientDocsCount;
      return `
        <article class="entity-card entity-card-clickable">
          <div class="entity-clickable-area" data-open-case="${cs.id}" role="button" tabindex="0">
            <div class="entity-card-head">
              <div>
                <h3 class="entity-card-title">قضية رقم ${esc(cs.number)}</h3>
                <p class="sub-muted">${esc(cs.court)} • ${esc(cs.degree || 'أول درجة')}</p>
              </div>
              <span class="status-badge ${st.cls}">${st.label}</span>
            </div>
            <div class="entity-meta-grid">
              <div class="entity-meta-item">الموكل: <strong>${esc(cl?.name || 'غير محدد')}</strong></div>
              <div class="entity-meta-item">الخصم: <strong>${esc(cs.opponent || '—')}</strong></div>
              <div class="entity-meta-item">النوع: <strong>${esc(cs.type || 'مدني')}</strong></div>
              <div class="entity-meta-item">الأتعاب المتفق عليها: <strong>${fmtMoney(cs.agreedFee)} ج</strong></div>
            </div>
          </div>
          <div class="entity-actions">
            <button type="button" class="pill-outline-btn pill-docs-btn" data-open-case="${cs.id}">${svgIcon('file-text')}<span>المستندات (${totalDocs})</span></button>
            <button type="button" class="pill-outline-btn" data-case-event="${cs.id}">${svgIcon('calendar')}<span>جلسة</span></button>
            <button type="button" class="pill-outline-btn" data-cycle-case="${cs.id}">الحالة</button>
            <button type="button" class="pill-outline-btn" style="color:var(--danger);margin-right:auto;" data-del-case="${cs.id}">${svgIcon('trash')}</button>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ---------- Render Calendar / Agenda ---------- */
  function renderCalendar() {
    const y = state.ui.calYear;
    const m = state.ui.calMonth;
    const selected = state.ui.calSelected || todayISO();
    const cat = state.ui.calCat || 'all';
    const today = todayISO();

    document.getElementById('calMonthTitle').textContent = `${AR_MONTHS[m]} ${y}`;
    document.querySelectorAll('#calendarCategoryChips .agenda-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.cat === cat);
    });

    const firstDay = new Date(y, m, 1);
    // Saturday-first index: Sat=0, Sun=1, Mon=2, Tue=3, Wed=4, Thu=5, Fri=6
    const startOffset = (firstDay.getDay() + 1) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const prevMonthDays = new Date(y, m, 0).getDate();

    const filteredEvents = state.events.filter((e) => cat === 'all' || e.cat === cat);
    const grid = document.getElementById('calendarGrid');
    const cells = [];

    for (let i = 0; i < 42; i++) {
      let cy = y, cm = m, cd = i - startOffset + 1, outside = false;
      if (cd <= 0) {
        cm = m - 1;
        if (cm < 0) { cm = 11; cy = y - 1; }
        cd = prevMonthDays + cd;
        outside = true;
      } else if (cd > daysInMonth) {
        cm = m + 1;
        if (cm > 11) { cm = 0; cy = y + 1; }
        cd = cd - daysInMonth;
        outside = true;
      }
      const iso = `${cy}-${pad(cm + 1)}-${pad(cd)}`;
      const isSunday = (i % 7) === 1;
      const dayEvents = filteredEvents.filter((e) => e.date === iso);
      const cls = [
        'cal-cell',
        outside ? 'is-outside' : '',
        isSunday ? 'is-sunday' : '',
        iso === today ? 'is-today' : '',
        iso === selected ? 'is-selected' : ''
      ].filter(Boolean).join(' ');

      const dots = dayEvents.slice(0, 4).map((ev) => {
        const col = (CAT_META[ev.cat] || CAT_META.other).color;
        return `<span class="cal-event-dot" style="background:${col};"></span>`;
      }).join('');

      cells.push(`
        <button type="button" class="${cls}" data-cal-day="${iso}">
          <span class="cal-day-num">${cd}</span>
          <span class="cal-dots">${dots}</span>
        </button>
      `);
    }
    grid.innerHTML = cells.join('');

    // Selected Day Panel
    document.getElementById('selectedDayTitle').textContent = formatFullArabicDate(selected);
    const selEvents = filteredEvents.filter((e) => e.date === selected);
    document.getElementById('selectedDaySubtitle').textContent = selEvents.length
      ? `${selEvents.length} مواعيد مسجلة في هذا اليوم`
      : 'لا توجد مواعيد مسجلة في هذا اليوم';

    const listEl = document.getElementById('selectedDayEvents');
    if (!selEvents.length) {
      listEl.innerHTML = `<div class="empty-dashed"><span class="empty-ico">${svgIcon('calendar')}</span><span>يوم خالٍ من المواعيد</span></div>`;
    } else {
      listEl.innerHTML = selEvents.map((ev) => {
        const meta = CAT_META[ev.cat] || CAT_META.other;
        const cl = state.clients.find((c) => c.id === ev.clientId);
        return `
          <div class="item-row">
            <span style="width:10px;height:40px;border-radius:6px;background:${meta.color};flex-shrink:0;"></span>
            <div class="item-body">
              <strong>${esc(ev.title)}</strong>
              <span>${meta.label}${ev.time ? ` • ${esc(ev.time)}` : ''}${ev.court ? ` • ${esc(ev.court)}` : ''}${cl ? ` • ${esc(cl.name)}` : ''}</span>
            </div>
            ${cl ? `<button type="button" class="pill-outline-btn" data-wa-event="${ev.id}" title="رسالة واتساب">${svgIcon('message')}</button>` : ''}
            <button type="button" class="pill-outline-btn" style="color:var(--danger);" data-del-event="${ev.id}" title="حذف">${svgIcon('trash')}</button>
          </div>
        `;
      }).join('');
    }
  }

  /* ---------- Render Clients ---------- */
  function renderClients() {
    const query = (document.getElementById('clientsSearchInput').value || '').trim().toLowerCase();
    const list = state.clients.filter((c) => !query || `${c.name} ${c.phone} ${c.notes || ''}`.toLowerCase().includes(query));
    const el = document.getElementById('clientsListContainer');
    if (!list.length) {
      el.innerHTML = `<div class="panel-card" style="grid-column:1/-1;"><div class="empty-dashed"><span class="empty-ico">${svgIcon('users')}</span><span>لا يوجد موكلون مسجلون حتى الآن</span><button type="button" class="btn-gold" data-action="add-client">إضافة أول موكل</button></div></div>`;
      return;
    }

    el.innerHTML = list.map((cl) => {
      const clientCases = state.cases.filter((cs) => cs.clientId === cl.id);
      const caseIds = new Set(clientCases.map((cs) => cs.id));
      const docsCount = (state.documents || []).filter((d) =>
        (d.ownerType === 'client' && d.ownerId === cl.id) || (d.ownerType === 'case' && caseIds.has(d.ownerId))
      ).length;
      const paid = state.invoices.filter((i) => i.clientId === cl.id && i.status === 'paid').reduce((a, b) => a + Number(b.amount || 0), 0);
      const initials = cl.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
      const waDigits = (cl.phone || '').replace(/\D/g, '').replace(/^0/, '20');
      return `
        <article class="entity-card entity-card-clickable">
          <div class="entity-clickable-area" data-open-client="${cl.id}" role="button" tabindex="0">
            <div class="client-head">
              <div class="client-avatar">${esc(initials)}</div>
              <div style="flex:1;min-width:0;">
                <h3 class="entity-card-title">${esc(cl.name)}</h3>
                <p class="sub-muted" dir="ltr" style="text-align:right;">${esc(cl.phone || 'بدون رقم')}</p>
              </div>
              ${cl.portalInvited ? '<span class="status-badge badge-active">مُفعّل بالبوابة</span>' : ''}
            </div>
            <div class="entity-meta-grid">
              <div class="entity-meta-item">القضايا المرتبطة: <strong>${clientCases.length}</strong></div>
              <div class="entity-meta-item">المدفوع: <strong>${fmtMoney(paid)} ج</strong></div>
            </div>
          </div>
          <div class="entity-actions">
            <button type="button" class="pill-outline-btn pill-docs-btn" data-open-client="${cl.id}">${svgIcon('file-text')}<span>الملفات والمستندات (${docsCount})</span></button>
            <button type="button" class="pill-outline-btn" data-invite-client="${cl.id}">${svgIcon('send')}<span>دعوة</span></button>
            ${waDigits ? `<a class="pill-outline-btn" href="https://wa.me/${waDigits}" target="_blank" rel="noopener" style="text-decoration:none;">${svgIcon('message')}</a>` : ''}
            <button type="button" class="pill-outline-btn" style="color:var(--danger);margin-right:auto;" data-del-client="${cl.id}">${svgIcon('trash')}</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderAll() {
    applyTheme();
    renderBranding();
    renderHome();
    if (currentRoute === 'cases') renderCases();
    if (currentRoute === 'calendar') renderCalendar();
    if (currentRoute === 'clients') renderClients();
  }

  /* ---------- Modal Helper ---------- */
  function openModal(title, bodyHTML) {
    document.getElementById('modalTitle').textContent = title;
    const body = document.getElementById('modalBody');
    body.innerHTML = bodyHTML;
    document.getElementById('modalOverlay').hidden = false;
  }

  function closeModal() {
    document.getElementById('modalOverlay').hidden = true;
    document.getElementById('modalBody').innerHTML = '';
  }

  function clientOptionsHTML(selectedId = '') {
    return `<option value="">— اختر الموكل —</option>` +
      state.clients.map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  }

  function caseOptionsHTML(selectedId = '') {
    return `<option value="">— بدون ربط بقضية —</option>` +
      state.cases.map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>قضية ${esc(c.number)} (${esc(c.court)})</option>`).join('');
  }

  /* ---------- Document Vault Helpers ---------- */
  function ensureDocsArray() {
    if (!Array.isArray(state.documents)) state.documents = [];
  }

  function wireInlineAddDocForm(refreshFn) {
    const form = document.getElementById('docInlineAddForm');
    if (!form || !window.DocVault) return;
    window.DocVault.wireUploadDropLabels(form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const fd = new FormData(form);
      const filesInput = form.querySelector('input[name="files"]');
      const files = filesInput?.files ? Array.from(filesInput.files) : [];
      if (!files.length) { toast('اختر صورة أو ملف PDF أولاً'); return; }
      const origText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري الحفظ وضغط الصور...';
      try {
        ensureDocsArray();
        const saved = await window.DocVault.saveFiles({
          files,
          ownerType: form.dataset.ownerType,
          ownerId: form.dataset.ownerId,
          category: fd.get('category'),
          title: (fd.get('title') || '').trim()
        });
        state.documents.unshift(...saved);
        saveState();
        renderAll();
        toast(`تم إضافة ${saved.length} مستند بنجاح ✓`);
        refreshFn();
      } catch (err) {
        toast(err?.message || 'تعذر حفظ المستند');
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
    });
  }

  function openClientDetailsModal(clientId) {
    const cl = state.clients.find((c) => c.id === clientId);
    if (!cl) return;
    ensureDocsArray();
    const clientCases = state.cases.filter((cs) => cs.clientId === cl.id);
    const caseIds = new Set(clientCases.map((cs) => cs.id));
    const directDocs = state.documents.filter((d) => d.ownerType === 'client' && d.ownerId === cl.id);
    const caseDocs = state.documents.filter((d) => d.ownerType === 'case' && caseIds.has(d.ownerId));
    const allDocs = [...directDocs, ...caseDocs];
    const initials = cl.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');

    openModal(`ملف الموكل: ${cl.name}`, `
      <div class="doc-modal-summary">
        <div class="client-avatar">${esc(initials)}</div>
        <div style="flex:1;min-width:0;">
          <strong>${esc(cl.name)}</strong>
          <span dir="ltr" style="text-align:right;">${esc(cl.phone || 'بدون رقم')}</span>
          ${cl.nationalId ? `<span>الرقم القومي / السجل: ${esc(cl.nationalId)}</span>` : ''}
          ${cl.notes ? `<span>${esc(cl.notes)}</span>` : ''}
        </div>
      </div>

      ${clientCases.length ? `
        <div class="doc-section-block">
          <div class="doc-section-head"><strong>القضايا المرتبطة (${clientCases.length})</strong></div>
          <div class="doc-linked-cases">
            ${clientCases.map((cs) => `<button type="button" class="pill-outline-btn" data-open-case="${cs.id}">${svgIcon('briefcase')}<span>قضية ${esc(cs.number)}</span></button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="doc-section-block">
        <div class="doc-section-head">
          <strong>المستندات والملفات (${allDocs.length})</strong>
          <span class="sub-muted">التوكيل، البطاقة، عريضة الدعوى، وأي مرفقات</span>
        </div>
        <div class="doc-list-stack" id="modalDocsList">
          ${allDocs.length
            ? allDocs.map((d) => {
                const cs = d.ownerType === 'case' ? state.cases.find((c) => c.id === d.ownerId) : null;
                return window.DocVault.renderDocItemHTML(d, cs ? `قضية ${cs.number}` : '');
              }).join('')
            : `<div class="empty-dashed" style="padding:18px 12px;"><span class="empty-ico">${svgIcon('file-text')}</span><span>لا توجد مستندات مرفوعة لهذا الموكل بعد</span></div>`
          }
        </div>
      </div>

      ${window.DocVault ? window.DocVault.renderAddDocInlineFormHTML('client', cl.id) : ''}
    `);

    const body = document.getElementById('modalBody');
    body.dataset.reopenType = 'client';
    body.dataset.reopenId = cl.id;
    wireInlineAddDocForm(() => openClientDetailsModal(cl.id));
    if (window.DocVault) window.DocVault.hydrateThumbnails(body, allDocs);
  }

  function openCaseDetailsModal(caseId) {
    const cs = state.cases.find((c) => c.id === caseId);
    if (!cs) return;
    ensureDocsArray();
    const cl = state.clients.find((c) => c.id === cs.clientId);
    const caseDocs = state.documents.filter((d) => d.ownerType === 'case' && d.ownerId === cs.id);
    const clientDocs = cl ? state.documents.filter((d) => d.ownerType === 'client' && d.ownerId === cl.id) : [];
    const allDocs = [...caseDocs, ...clientDocs];

    openModal(`ملف قضية رقم ${cs.number}`, `
      <div class="doc-modal-summary">
        <div class="client-avatar" style="background:linear-gradient(135deg,var(--gold-300),var(--gold-500));color:var(--navy-950);">${svgIcon('scale')}</div>
        <div style="flex:1;min-width:0;">
          <strong>${esc(cs.court)} • ${esc(cs.degree || 'أول درجة')}</strong>
          <span>النوع: ${esc(cs.type || 'مدني')} • الأتعاب: ${fmtMoney(cs.agreedFee)} ج</span>
          <span>الموكل: ${cl ? `<button type="button" class="inline-link-btn" data-open-client="${cl.id}">${esc(cl.name)}</button>` : 'غير محدد'}</span>
          ${cs.opponent ? `<span>الخصم: ${esc(cs.opponent)}</span>` : ''}
        </div>
      </div>

      <div class="doc-section-block">
        <div class="doc-section-head">
          <strong>مستندات القضية (${caseDocs.length})</strong>
          <span class="sub-muted">عريضة الدعوى، المحاضر، الأحكام</span>
        </div>
        <div class="doc-list-stack">
          ${caseDocs.length
            ? caseDocs.map((d) => window.DocVault.renderDocItemHTML(d)).join('')
            : `<div class="empty-dashed" style="padding:16px 12px;"><span class="empty-ico">${svgIcon('file-text')}</span><span>لا توجد مستندات مرفوعة لهذه القضية بعد</span></div>`
          }
        </div>
      </div>

      ${cl ? `
        <div class="doc-section-block">
          <div class="doc-section-head">
            <strong>مستندات الموكل (${clientDocs.length})</strong>
            <span class="sub-muted">التوكيل وصورة البطاقة الخاصة بـ ${esc(cl.name)}</span>
          </div>
          <div class="doc-list-stack">
            ${clientDocs.length
              ? clientDocs.map((d) => window.DocVault.renderDocItemHTML(d, 'ملف الموكل')).join('')
              : `<div class="empty-dashed" style="padding:14px 12px;"><span>لم تُرفع صورة التوكيل أو البطاقة للموكل بعد</span></div>`
            }
          </div>
        </div>
      ` : ''}

      ${window.DocVault ? window.DocVault.renderAddDocInlineFormHTML('case', cs.id) : ''}
    `);

    const body = document.getElementById('modalBody');
    body.dataset.reopenType = 'case';
    body.dataset.reopenId = cs.id;
    wireInlineAddDocForm(() => openCaseDetailsModal(cs.id));
    if (window.DocVault) window.DocVault.hydrateThumbnails(body, allDocs);
  }

  /* ---------- Forms / Modals ---------- */
  function openAddClientModal() {
    const uploadHTML = window.DocVault ? window.DocVault.buildQuickUploadFieldsHTML('client') : '';
    openModal('إضافة موكل جديد', `
      <form id="formAddClient" class="form-grid">
        <div class="field"><label>اسم الموكل بالكامل *</label><input name="name" required placeholder="مثال: أحمد محمود الشريف" /></div>
        <div class="form-row-2">
          <div class="field"><label>رقم الموبايل *</label><input name="phone" required dir="ltr" placeholder="01012345678" /></div>
          <div class="field"><label>الرقم القومي / السجل</label><input name="nationalId" placeholder="اختياري" /></div>
        </div>
        <div class="field"><label>ملاحظات</label><textarea name="notes" rows="2" placeholder="طبيعة التوكيل أو الملاحظات..."></textarea></div>
        ${uploadHTML}
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ الموكل والمستندات</button>
        </div>
      </form>
    `);
    const form = document.getElementById('formAddClient');
    if (window.DocVault) window.DocVault.wireUploadDropLabels(form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const fd = new FormData(form);
      const clientId = uid('cl');
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري الحفظ...';
      try {
        state.clients.unshift({
          id: clientId,
          name: fd.get('name').trim(),
          phone: fd.get('phone').trim(),
          nationalId: fd.get('nationalId').trim(),
          notes: fd.get('notes').trim(),
          portalInvited: false
        });
        ensureDocsArray();
        let addedDocs = 0;
        if (window.DocVault) {
          const poaFiles = Array.from(form.querySelector('input[name="doc_poa"]')?.files || []);
          const idFiles = Array.from(form.querySelector('input[name="doc_id"]')?.files || []);
          const otherFiles = Array.from(form.querySelector('input[name="doc_other"]')?.files || []);
          const jobs = [
            poaFiles.length ? window.DocVault.saveFiles({ files: poaFiles, ownerType: 'client', ownerId: clientId, category: 'poa', title: 'صورة التوكيل' }) : [],
            idFiles.length ? window.DocVault.saveFiles({ files: idFiles, ownerType: 'client', ownerId: clientId, category: 'id_card', title: 'صورة البطاقة' }) : [],
            otherFiles.length ? window.DocVault.saveFiles({ files: otherFiles, ownerType: 'client', ownerId: clientId, category: 'other' }) : []
          ];
          const results = await Promise.all(jobs);
          results.forEach((arr) => { state.documents.unshift(...arr); addedDocs += arr.length; });
        }
        saveState(); closeModal(); renderAll();
        toast(addedDocs ? `تم حفظ الموكل وإرفاق ${addedDocs} مستند ✓` : 'تم إضافة الموكل بنجاح ✓');
      } catch (err) {
        toast(err?.message || 'حدث خطأ أثناء حفظ المستندات');
        submitBtn.disabled = false;
        submitBtn.textContent = 'حفظ الموكل والمستندات';
      }
    });
  }

  function openAddCaseModal() {
    const uploadHTML = window.DocVault ? window.DocVault.buildQuickUploadFieldsHTML('case') : '';
    openModal('إضافة قضية جديدة', `
      <form id="formAddCase" class="form-grid">
        <div class="form-row-2">
          <div class="field"><label>رقم القضية والسنة *</label><input name="number" required placeholder="1428 لسنة 2026" /></div>
          <div class="field"><label>نوع القضية</label>
            <select name="type"><option>مدني</option><option>جنائي</option><option>تجاري</option><option>أسرة</option><option>عمالي</option><option>إداري</option></select>
          </div>
        </div>
        <div class="field"><label>المحكمة *</label><input name="court" required placeholder="مثال: محكمة شمال القاهرة الابتدائية" /></div>
        <div class="form-row-2">
          <div class="field"><label>الدرجة القضائية</label>
            <select name="degree"><option>أول درجة</option><option>استئناف</option><option>نقض</option><option>جنح مستأنف</option></select>
          </div>
          <div class="field"><label>الأتعاب المتفق عليها (ج)</label><input name="agreedFee" type="number" min="0" value="0" /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>الموكل</label><select name="clientId">${clientOptionsHTML()}</select></div>
          <div class="field"><label>الخصم</label><input name="opponent" placeholder="اسم الخصم" /></div>
        </div>
        ${uploadHTML}
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ القضية والمستندات</button>
        </div>
      </form>
    `);
    const form = document.getElementById('formAddCase');
    if (window.DocVault) window.DocVault.wireUploadDropLabels(form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const fd = new FormData(form);
      const caseId = uid('cs');
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري الحفظ...';
      try {
        state.cases.unshift({
          id: caseId,
          number: fd.get('number').trim(),
          type: fd.get('type'),
          court: fd.get('court').trim(),
          degree: fd.get('degree'),
          agreedFee: Number(fd.get('agreedFee') || 0),
          clientId: fd.get('clientId'),
          opponent: fd.get('opponent').trim(),
          status: 'active'
        });
        ensureDocsArray();
        let addedDocs = 0;
        if (window.DocVault) {
          const petFiles = Array.from(form.querySelector('input[name="doc_petition"]')?.files || []);
          const otherFiles = Array.from(form.querySelector('input[name="doc_other"]')?.files || []);
          const jobs = [
            petFiles.length ? window.DocVault.saveFiles({ files: petFiles, ownerType: 'case', ownerId: caseId, category: 'petition', title: 'عريضة الدعوى' }) : [],
            otherFiles.length ? window.DocVault.saveFiles({ files: otherFiles, ownerType: 'case', ownerId: caseId, category: 'other' }) : []
          ];
          const results = await Promise.all(jobs);
          results.forEach((arr) => { state.documents.unshift(...arr); addedDocs += arr.length; });
        }
        saveState(); closeModal(); renderAll();
        toast(addedDocs ? `تم حفظ القضية وإرفاق ${addedDocs} مستند ✓` : 'تم إضافة القضية بنجاح ✓');
      } catch (err) {
        toast(err?.message || 'حدث خطأ أثناء حفظ المستندات');
        submitBtn.disabled = false;
        submitBtn.textContent = 'حفظ القضية والمستندات';
      }
    });
  }

  function openAddEventModal(defaultCat = 'hearing', defaultDate = '', defaultCaseId = '') {
    const dt = defaultDate || state.ui.calSelected || todayISO();
    const cs = state.cases.find((c) => c.id === defaultCaseId);
    openModal('إضافة جلسة أو موعد', `
      <form id="formAddEvent" class="form-grid">
        <div class="field"><label>عنوان الموعد / الجلسة *</label><input name="title" required value="${cs ? `جلسة قضية ${esc(cs.number)}` : ''}" placeholder="مثال: جلسة مرافعة مدني" /></div>
        <div class="form-row-2">
          <div class="field"><label>النوع</label>
            <select name="cat">
              ${Object.entries(CAT_META).map(([k, v]) => `<option value="${k}" ${k === defaultCat ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>التاريخ *</label><input name="date" type="date" required value="${dt}" /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>الوقت</label><input name="time" type="time" value="09:30" /></div>
          <div class="field"><label>المحكمة / المكان</label><input name="court" value="${cs ? esc(cs.court) : ''}" placeholder="مكان الموعد" /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>ربط بقضية</label><select name="caseId">${caseOptionsHTML(defaultCaseId)}</select></div>
          <div class="field"><label>الموكل</label><select name="clientId">${clientOptionsHTML(cs?.clientId || '')}</select></div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">إضافة للأجندة</button>
        </div>
      </form>
    `);
    document.getElementById('formAddEvent').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const date = fd.get('date');
      state.events.push({
        id: uid('ev'),
        title: fd.get('title').trim(),
        cat: fd.get('cat'),
        date,
        time: fd.get('time'),
        court: fd.get('court').trim(),
        caseId: fd.get('caseId'),
        clientId: fd.get('clientId')
      });
      state.ui.calSelected = date;
      saveState(); closeModal(); renderAll();
      toast('تم إضافة الموعد إلى الأجندة ✓');
    });
  }

  function openAddTaskModal() {
    openModal('إضافة مهمة جديدة', `
      <form id="formAddTask" class="form-grid">
        <div class="field"><label>عنوان المهمة *</label><input name="title" required placeholder="مثال: إعداد مذكرة دفاع واستخراج شهادة" /></div>
        <div class="form-row-2">
          <div class="field"><label>تاريخ الاستحقاق</label><input name="due" type="date" value="${offsetISO(1)}" /></div>
          <div class="field"><label>الأولوية</label>
            <select name="priority"><option value="high">عاجلة</option><option value="medium" selected>متوسطة</option><option value="low">عادية</option></select>
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ المهمة</button>
        </div>
      </form>
    `);
    document.getElementById('formAddTask').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tasks.unshift({
        id: uid('tk'),
        title: fd.get('title').trim(),
        due: fd.get('due'),
        priority: fd.get('priority'),
        done: false
      });
      saveState(); closeModal(); renderAll();
      toast('تم إضافة المهمة ✓');
    });
  }

  function openAddInvoiceModal() {
    openModal('تسجيل فاتورة / أتعاب', `
      <form id="formAddInvoice" class="form-grid">
        <div class="field"><label>البيان *</label><input name="title" required placeholder="مثال: دفعة أولى أتعاب قضية" /></div>
        <div class="form-row-2">
          <div class="field"><label>المبلغ (ج) *</label><input name="amount" type="number" min="1" required placeholder="5000" /></div>
          <div class="field"><label>الحالة</label>
            <select name="status"><option value="paid">مدفوعة</option><option value="overdue">متأخرة</option></select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>المصدر</label>
            <select name="category"><option>أتعاب قضايا</option><option>استشارات وعقود</option><option>تأسيس شركات</option><option>إجراءات وتوكيلات</option></select>
          </div>
          <div class="field"><label>التاريخ</label><input name="date" type="date" value="${todayISO()}" /></div>
        </div>
        <div class="field"><label>الموكل</label><select name="clientId">${clientOptionsHTML()}</select></div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ الفاتورة</button>
        </div>
      </form>
    `);
    document.getElementById('formAddInvoice').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.invoices.unshift({
        id: uid('inv'),
        title: fd.get('title').trim(),
        amount: Number(fd.get('amount') || 0),
        status: fd.get('status'),
        category: fd.get('category'),
        date: fd.get('date') || todayISO(),
        clientId: fd.get('clientId')
      });
      saveState(); closeModal(); renderAll();
      toast('تم تسجيل الفاتورة بنجاح ✓');
    });
  }

  function openAddExpenseModal() {
    openModal('تسجيل مصروف جديد', `
      <form id="formAddExpense" class="form-grid">
        <div class="field"><label>البيان *</label><input name="title" required placeholder="مثال: رسوم قضائية ودمغات" /></div>
        <div class="form-row-2">
          <div class="field"><label>المبلغ (ج) *</label><input name="amount" type="number" min="1" required placeholder="500" /></div>
          <div class="field"><label>التصنيف</label>
            <select name="category"><option>رسوم محاكم</option><option>انتقالات وإعلانات</option><option>مصروفات مكتبية</option><option>أخرى</option></select>
          </div>
        </div>
        <div class="field"><label>التاريخ</label><input name="date" type="date" value="${todayISO()}" /></div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ المصروف</button>
        </div>
      </form>
    `);
    document.getElementById('formAddExpense').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.expenses.unshift({
        id: uid('exp'),
        title: fd.get('title').trim(),
        amount: Number(fd.get('amount') || 0),
        category: fd.get('category'),
        date: fd.get('date') || todayISO()
      });
      saveState(); closeModal(); renderAll();
      toast('تم تسجيل المصروف بنجاح ✓');
    });
  }

  function openFinanceModal() {
    const rev = state.invoices.filter((i) => i.status === 'paid').reduce((a, b) => a + Number(b.amount || 0), 0);
    const due = state.invoices.filter((i) => i.status === 'overdue').reduce((a, b) => a + Number(b.amount || 0), 0);
    const exp = state.expenses.reduce((a, b) => a + Number(b.amount || 0), 0);
    openModal('الأتعاب والمصروفات', `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-body"><span class="kpi-label">إجمالي الإيرادات</span><strong class="kpi-val">${fmtMoney(rev)} ج</strong></div></div>
        <div class="kpi-card"><div class="kpi-body"><span class="kpi-label">إجمالي المصاريف</span><strong class="kpi-val">${fmtMoney(exp)} ج</strong></div></div>
      </div>
      ${due > 0 ? `<div class="item-row" style="border-color:var(--gold-400);"><div class="item-body"><strong>مستحقات متأخرة</strong><span>${fmtMoney(due)} ج بانتظار التحصيل</span></div></div>` : ''}
      <div style="display:flex;gap:8px;margin:12px 0;">
        <button type="button" class="btn-gold" style="flex:1;" id="finAddInvBtn">+ فاتورة / أتعاب</button>
        <button type="button" class="btn-navy" style="flex:1;" id="finAddExpBtn">+ مصروف</button>
      </div>
      <h4 style="margin:12px 0 8px;">آخر الحركات المالية</h4>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">
        ${[
          ...state.invoices.map((i) => ({ ...i, kind: 'inv' })),
          ...state.expenses.map((e) => ({ ...e, kind: 'exp' }))
        ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 12).map((row) => `
          <div class="item-row">
            <div class="item-body">
              <strong>${esc(row.title)}</strong>
              <span>${esc(row.category || '')} • ${row.date || ''}</span>
            </div>
            <strong style="color:${row.kind === 'inv' ? (row.status === 'overdue' ? 'var(--warning)' : 'var(--success)') : 'var(--danger)'};white-space:nowrap;">
              ${row.kind === 'inv' ? '+' : '-'}${fmtMoney(row.amount)} ج
            </strong>
          </div>
        `).join('') || '<div class="empty-dashed"><span>لا توجد حركات مالية بعد</span></div>'}
      </div>
    `);
    document.getElementById('finAddInvBtn').onclick = openAddInvoiceModal;
    document.getElementById('finAddExpBtn').onclick = openAddExpenseModal;
  }

  function buildWaLinkForEvent(ev) {
    const cl = state.clients.find((c) => c.id === ev.clientId);
    const phone = (cl?.phone || '').replace(/\D/g, '').replace(/^0/, '20');
    const text = `تحية طيبة أ/ ${cl?.name || 'الموكل الكريم'}،\nنذكركم بموعد: ${ev.title}\nالتاريخ: ${formatFullArabicDate(ev.date)}${ev.time ? ` الساعة ${ev.time}` : ''}${ev.court ? `\nالمكان: ${ev.court}` : ''}\n\nمكتب الأستاذ ${state.settings.lawyerName} للمحاماة والاستشارات القانونية.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function openRemindersModal() {
    const tomorrow = offsetISO(1);
    const list = state.events.filter((e) => e.date === tomorrow || e.date === todayISO());
    openModal('تذكيرات واتساب للجلسات', `
      <p class="sub-muted" style="margin-bottom:12px;">إرسال تذكير فوري لموكليك بجلسات اليوم وغداً بضغطة واحدة.</p>
      ${list.length ? list.map((ev) => {
        const cl = state.clients.find((c) => c.id === ev.clientId);
        return `
          <div class="item-row">
            <div class="item-body">
              <strong>${esc(ev.title)}</strong>
              <span>${ev.date} ${ev.time ? `• ${ev.time}` : ''} • ${esc(cl?.name || 'بدون موكل')}</span>
            </div>
            <a class="btn-gold" style="padding:7px 12px;font-size:0.78rem;text-decoration:none;" href="${buildWaLinkForEvent(ev)}" target="_blank" rel="noopener">إرسال</a>
          </div>
        `;
      }).join('') : `<div class="empty-dashed"><span class="empty-ico">${svgIcon('message')}</span><span>لا توجد جلسات مجدولة لليوم أو الغد</span><button type="button" class="btn-gold" id="remAddBtn">جدولة جلسة</button></div>`}
    `);
    const btn = document.getElementById('remAddBtn');
    if (btn) btn.onclick = () => openAddEventModal('hearing', tomorrow);
  }

  function getAiReply(q) {
    const s = q.toLowerCase();
    if (s.includes('استئناف') || s.includes('طعن') || s.includes('ميعاد') || s.includes('نقض')) {
      return 'طبقاً لقانون المرافعات المصري: ميعاد الاستئناف المدني 40 يوماً (مادة 227)، والاستئناف في المواد المستعجلة 15 يوماً، وميعاد الطعن بالنقض 60 يوماً من تاريخ صدور الحكم الحضوري. تأكد من إثبات تاريخ الإعلان في الحالات الغيابية.';
    }
    if (s.includes('عقد') || s.includes('إيجار') || s.includes('بيع')) {
      return 'عند مراجعة أي عقد، يُنصح بالتحقق من: (1) صفة وأهلية الأطراف والتوكيلات، (2) تحديد الثمن وآلية السداد والشرط الجزائي، (3) بند الاختصاص القضائي والفسخ التلقائي بدون إنذار عند الإخلال، (4) مطابقة بيانات العين/الخدمة مع مستندات الملكية.';
    }
    if (s.includes('شيك') || s.includes('إيصال')) {
      return 'في جرائم الشيك بدون رصيد (قانون التجارة رقم 17 لسنة 1999)، يُشترط توفر ركن تسليم الشيك، وإحضار إفادة البنك بالرفض، ومراعاة مدة التقادم الجنائي (3 سنوات من تاريخ علم المجني عليه أو الواقعة وفق التكييف).';
    }
    if (s.includes('نفقة') || s.includes('أسرة') || s.includes('طلاق')) {
      return 'في قضايا الأسرة يُقدّم أولاً طلب تسوية لمكتب تسوية المنازعات الأسرية (قانون 10 لسنة 2004). وفي دعاوى النفقة يُستعان بتحريات الدخل عبر جهة العمل أو القسم التابع له لإثبات يسار الزوج.';
    }
    return `ملاحظة قانونية مبدئية حول سؤالك: يُفضّل مراجعة الأوراق والمستندات الرسمية وتحديد المحكمة المختصة نوعياً ومحلياً ومدد التقادم قبل القيد. يمكنك كتابة كلمات مثل: "ميعاد استئناف"، "مراجعة عقد"، "شيك بدون رصيد"، أو "دعوى نفقة".`;
  }

  function openAiModal() {
    const renderMsgs = () => state.aiMessages.map((m) => `<div class="ai-msg ${m.role}">${esc(m.text)}</div>`).join('');
    openModal('المساعد القانوني الذكي', `
      <div class="ai-chips">
        <button type="button" class="ai-chip" data-ai-prompt="ما هو ميعاد الاستئناف والطعن بالنقض؟">ميعاد الاستئناف</button>
        <button type="button" class="ai-chip" data-ai-prompt="بنود يجب فحصها عند مراجعة عقد بيع أو توريد">مراجعة عقد</button>
        <button type="button" class="ai-chip" data-ai-prompt="إجراءات جنحة شيك بدون رصيد">شيك بدون رصيد</button>
        <button type="button" class="ai-chip" data-ai-prompt="خطوات رفع دعوى نفقة أمام محكمة الأسرة">دعوى نفقة</button>
      </div>
      <div class="ai-chat-log" id="aiChatLog">${renderMsgs()}</div>
      <form id="aiForm" class="ai-input-row">
        <input id="aiInput" placeholder="اكتب سؤالك القانوني بالعامية أو الفصحى..." required />
        <button type="submit" class="btn-gold">إرسال</button>
      </form>
      <p class="sub-muted" style="margin-top:8px;font-size:0.74rem;">معاينة ذكية فورية بدون إنترنت — ويمكن ربطها لاحقاً بواجهة API حقيقية.</p>
    `);

    const sendQuestion = (txt) => {
      const q = txt.trim();
      if (!q) return;
      state.aiMessages.push({ role: 'user', text: q });
      state.aiMessages.push({ role: 'bot', text: getAiReply(q) });
      state.ui.aiAsked = true;
      saveState();
      const log = document.getElementById('aiChatLog');
      if (log) { log.innerHTML = renderMsgs(); log.scrollTop = log.scrollHeight; }
      renderHome();
    };

    document.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
      btn.onclick = () => sendQuestion(btn.dataset.aiPrompt);
    });
    document.getElementById('aiForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('aiInput');
      sendQuestion(inp.value);
      inp.value = '';
    });
  }

  function openSearchModal() {
    openModal('البحث الشامل في المكتب', `
      <div class="search-box" style="margin-bottom:12px;">
        ${svgIcon('search')}
        <input id="globalSearchInp" placeholder="ابحث عن قضية، موكل، جلسة، أو مهمة..." autofocus />
      </div>
      <div id="globalSearchResults" style="display:flex;flex-direction:column;gap:8px;max-height:300px;overflow-y:auto;">
        <div class="empty-dashed"><span>اكتب كلمة للبحث في جميع سجلات المكتب</span></div>
      </div>
    `);
    document.getElementById('globalSearchInp').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      const box = document.getElementById('globalSearchResults');
      if (!q) {
        box.innerHTML = '<div class="empty-dashed"><span>اكتب كلمة للبحث</span></div>';
        return;
      }
      const hits = [];
      state.clients.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q))
        .forEach((c) => hits.push({ label: 'موكل', title: c.name, sub: c.phone, route: 'clients' }));
      state.cases.filter((c) => `${c.number} ${c.court} ${c.opponent}`.toLowerCase().includes(q))
        .forEach((c) => hits.push({ label: 'قضية', title: `قضية ${c.number}`, sub: c.court, route: 'cases' }));
      state.events.filter((ev) => `${ev.title} ${ev.court}`.toLowerCase().includes(q))
        .forEach((ev) => hits.push({ label: 'موعد', title: ev.title, sub: ev.date, route: 'calendar' }));

      if (!hits.length) {
        box.innerHTML = '<div class="empty-dashed"><span>لا توجد نتائج مطابقة</span></div>';
        return;
      }
      box.innerHTML = hits.map((h) => `
        <button type="button" class="item-row" style="width:100%;text-align:right;" data-goto-route="${h.route}">
          <span class="status-badge badge-postponed">${h.label}</span>
          <div class="item-body"><strong>${esc(h.title)}</strong><span>${esc(h.sub || '')}</span></div>
        </button>
      `).join('');
      box.querySelectorAll('[data-goto-route]').forEach((b) => {
        b.onclick = () => { closeModal(); navigate(b.dataset.gotoRoute); };
      });
    });
  }

  function openSettingsModal() {
    const s = state.settings;
    openModal('إعدادات مكتب المحاماة', `
      <form id="formSettings" class="form-grid">
        <div class="field"><label>اسم المحامي بالكامل</label><input name="lawyerName" value="${esc(s.lawyerName)}" required /></div>
        <div class="field"><label>الاسم المختصر في الهيدر والشعار</label><input name="shortName" value="${esc(s.shortName)}" required /></div>
        <div class="field"><label>الوصف أسفل الاسم</label><input name="tagline" value="${esc(s.tagline)}" /></div>
        <div class="form-row-2">
          <div class="field"><label>رقم الهاتف</label><input name="phone" dir="ltr" value="${esc(s.phone)}" placeholder="010..." /></div>
          <div class="field"><label>رقم القيد بالنقابة</label><input name="barNumber" value="${esc(s.barNumber)}" placeholder="اختياري" /></div>
        </div>
        <div class="field"><label>عنوان المكتب</label><input name="address" value="${esc(s.address)}" /></div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ الإعدادات</button>
        </div>
      </form>
    `);
    document.getElementById('formSettings').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.lawyerName = fd.get('lawyerName').trim();
      state.settings.shortName = fd.get('shortName').trim();
      state.settings.tagline = fd.get('tagline').trim();
      state.settings.phone = fd.get('phone').trim();
      state.settings.barNumber = fd.get('barNumber').trim();
      state.settings.address = fd.get('address').trim();
      saveState(); closeModal(); renderAll();
      toast('تم حفظ إعدادات المكتب ✓');
    });
  }

  function openNotificationsModal() {
    const today = todayISO();
    const items = [];
    state.events.filter((e) => e.date === today).forEach((e) => items.push({ title: e.title, sub: `موعد اليوم ${e.time || ''}` }));
    state.tasks.filter((t) => !t.done && t.due && t.due < today).forEach((t) => items.push({ title: t.title, sub: `مهمة متأخرة (${t.due})` }));
    state.invoices.filter((i) => i.status === 'overdue').forEach((i) => items.push({ title: i.title, sub: `أتعاب متأخرة: ${fmtMoney(i.amount)} ج` }));

    openModal('الإشعارات والتذكيرات', items.length
      ? items.map((x) => `<div class="item-row"><span class="ico-gold">${svgIcon('bell')}</span><div class="item-body"><strong>${esc(x.title)}</strong><span>${esc(x.sub)}</span></div></div>`).join('')
      : `<div class="empty-dashed"><span class="empty-ico">${svgIcon('bell')}</span><span>لا توجد إشعارات عاجلة اليوم</span></div>`
    );
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `abdelwareth-law-backup-${todayISO()}.json`;
    a.click();
    toast('تم تحميل النسخة الاحتياطية بنجاح ✓');
  }

  /* ---------- Guided Tour (Matches Photo 10!) ---------- */
  const TOUR_STEPS = [
    {
      title: 'الأجندة',
      text: 'كل مواعيدك في مكان واحد: الجلسات، المهام، مقابلات الموكلين، المواعيد النهائية للطعون، والأتعاب المستحقة.',
      route: 'calendar'
    },
    {
      title: 'الصفحة الرئيسية وبطاقة المكتب',
      text: 'تابع صافي دخلك الشهري وجلسات النهارده والمهام المتأخرة والأتعاب المستحقة فور فتح الموقع.',
      route: 'home'
    },
    {
      title: 'إدارة القضايا',
      text: 'أضف كل قضية برقمها والمحكمة والدرجة القضائية والخصم، وجدول جلساتها بضغطة واحدة.',
      route: 'cases'
    },
    {
      title: 'سجل الموكلين وبوابة الموكل',
      text: 'احفظ بيانات موكليك وتواصل معهم على واتساب أو أرسل لهم رابط متابعة خاص من بوابة الموكل.',
      route: 'clients'
    },
    {
      title: 'الأداء المالي والتقارير',
      text: 'راقب الإيرادات والمصاريف وتوزيعها عبر الفترات المختلفة (7 أيام، شهر، 3 شهور، سنة).',
      route: 'home'
    },
    {
      title: 'المساعد القانوني والأدوات',
      text: 'استخدم المساعد الذكي أو حمّل بيانات تجريبية من تبويب المزيد لتجربة كل مميزات الموقع فوراً.',
      route: 'more'
    }
  ];

  function renderTourStep() {
    const st = TOUR_STEPS[tourStep];
    if (st.route && currentRoute !== st.route) navigate(st.route);
    document.getElementById('tourCounter').textContent = `${tourStep + 1} / ${TOUR_STEPS.length}`;
    document.getElementById('tourTitle').textContent = st.title;
    document.getElementById('tourText').textContent = st.text;
    document.getElementById('tourNextBtn').textContent = tourStep === TOUR_STEPS.length - 1 ? 'إنهاء ✓' : 'التالي ←';
    document.getElementById('tourPrevBtn').hidden = tourStep === 0;
    document.getElementById('tourProgressFill').style.width = `${Math.round(((tourStep + 1) / TOUR_STEPS.length) * 100)}%`;
  }

  function startTour() {
    tourStep = 0;
    document.getElementById('tourOverlay').hidden = false;
    renderTourStep();
  }

  function closeTour() {
    document.getElementById('tourOverlay').hidden = true;
  }

  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  function openInstallModal() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choice) => {
        if (choice.outcome === 'accepted') toast('تم بدء تثبيت التطبيق على جهازك ✓');
        deferredInstallPrompt = null;
      });
      return;
    }
    openModal('تثبيت برنامج محمد عبدالوارث', `
      <div style="display:flex;flex-direction:column;gap:12px;font-size:0.88rem;line-height:1.65;">
        <div class="item-row" style="align-items:flex-start;">
          <span class="ico-gold">${svgIcon('phone')}</span>
          <div class="item-body">
            <strong>على هاتف أندرويد (Android)</strong>
            <span>اضغط قائمة المتصفح (⋮) ثم اختر <b>"تثبيت التطبيق"</b> أو <b>"الإضافة إلى الشاشة الرئيسية"</b> — أو ثبّت ملف الـ <b>APK</b> مباشرة.</span>
          </div>
        </div>
        <div class="item-row" style="align-items:flex-start;">
          <span class="ico-gold">${svgIcon('phone')}</span>
          <div class="item-body">
            <strong>على هاتف آيفون (iPhone / Safari)</strong>
            <span>اضغط زر المشاركة <b>(Share)</b> أسفل الشاشة ثم اختر <b>"إضافة إلى الشاشة الرئيسية"</b>.</span>
          </div>
        </div>
        <div class="item-row" style="align-items:flex-start;">
          <span class="ico-gold">${svgIcon('download')}</span>
          <div class="item-body">
            <strong>على كمبيوتر ويندوز (Windows)</strong>
            <span>في متصفح Chrome أو Edge اضغط أيقونة التثبيت في شريط العنوان، أو شغّل ملف <b>تشغيل_البرنامج.bat</b> من حزمة الويندوز لتظهر نافذة مستقلة وأيقونة على سطح المكتب.</span>
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-navy" data-action="export-data">حفظ نسخة احتياطية</button>
          <button type="button" class="btn-gold" data-close-modal>تم</button>
        </div>
      </div>
    `);
  }

  function importBackup() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.onchange = () => {
      const file = inp.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
          state = {
            ...createEmptyState(),
            ...parsed,
            settings: { ...createEmptyState().settings, ...(parsed.settings || {}) },
            ui: { ...createEmptyState().ui, ...(parsed.ui || {}) }
          };
          saveState();
          renderAll();
          toast('تم استيراد النسخة الاحتياطية بنجاح ✓');
        } catch {
          toast('الملف غير صالح، اختر ملف JSON صحيحاً');
        }
      };
      reader.readAsText(file);
    };
    inp.click();
  }

  /* ---------- Actions Dispatcher ---------- */
  function handleAction(action) {
    closeDrawer();
    switch (action) {
      case 'add-client': openAddClientModal(); break;
      case 'add-case': openAddCaseModal(); break;
      case 'add-event': openAddEventModal('hearing'); break;
      case 'add-event-hearing': openAddEventModal('hearing'); break;
      case 'add-task': openAddTaskModal(); break;
      case 'add-invoice': openAddInvoiceModal(); break;
      case 'add-expense': openAddExpenseModal(); break;
      case 'open-ai': openAiModal(); break;
      case 'open-finance': openFinanceModal(); break;
      case 'open-reminders': openRemindersModal(); break;
      case 'open-settings': openSettingsModal(); break;
      case 'open-sync':
        if (window.CloudSync) window.CloudSync.openModal();
        break;
      case 'route-clients': navigate('clients'); break;
      case 'start-tour': startTour(); break;
      case 'install-app': openInstallModal(); break;
      case 'export-data': exportBackup(); break;
      case 'import-data': importBackup(); break;
      case 'scroll-tasks':
        navigate('home');
        setTimeout(() => document.getElementById('openTasksCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
        break;
      case 'load-demo': {
        const demo = createDemoData();
        state.clients = demo.clients;
        state.cases = demo.cases;
        state.events = demo.events;
        state.tasks = demo.tasks;
        state.invoices = demo.invoices;
        state.expenses = demo.expenses;
        state.ui.portalInvited = true;
        saveState();
        renderAll();
        toast('تم تحميل البيانات التجريبية للمعاينة ✨');
        break;
      }
      case 'reset-data':
        if (confirm('هل أنت متأكد من تصفير جميع البيانات والعودة للوضع الفارغ؟')) {
          const keepTheme = state.settings.theme;
          const keepSettings = { ...state.settings, theme: keepTheme };
          state = createEmptyState();
          state.settings = keepSettings;
          saveState();
          renderAll();
          toast('تم تصفير البيانات والعودة للوضع الفارغ');
        }
        break;
    }
  }

  /* ---------- Event Delegation & Listeners ---------- */
  function bindEvents() {
    document.body.addEventListener('click', (e) => {
      const routeBtn = e.target.closest('[data-route]');
      if (routeBtn) {
        navigate(routeBtn.dataset.route);
        return;
      }
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        handleAction(actionBtn.dataset.action);
        return;
      }
      if (e.target.closest('[data-close-modal]')) {
        closeModal();
        return;
      }
      const toggleTask = e.target.closest('[data-toggle-task]');
      if (toggleTask) {
        const tk = state.tasks.find((t) => t.id === toggleTask.dataset.toggleTask);
        if (tk) { tk.done = !tk.done; saveState(); renderAll(); toast(tk.done ? 'تم إتمام المهمة ✓' : 'أُعيد فتح المهمة'); }
        return;
      }
      const waEv = e.target.closest('[data-wa-event]');
      if (waEv) {
        const ev = state.events.find((x) => x.id === waEv.dataset.waEvent);
        if (ev) window.open(buildWaLinkForEvent(ev), '_blank', 'noopener');
        return;
      }
      const delEv = e.target.closest('[data-del-event]');
      if (delEv) {
        state.events = state.events.filter((x) => x.id !== delEv.dataset.delEvent);
        saveState(); renderAll(); toast('تم حذف الموعد');
        return;
      }
      const caseEv = e.target.closest('[data-case-event]');
      if (caseEv) {
        openAddEventModal('hearing', todayISO(), caseEv.dataset.caseEvent);
        return;
      }
      const cycCase = e.target.closest('[data-cycle-case]');
      if (cycCase) {
        const cs = state.cases.find((x) => x.id === cycCase.dataset.cycleCase);
        if (cs) {
          const order = ['active', 'postponed', 'closed'];
          cs.status = order[(order.indexOf(cs.status) + 1) % order.length];
          saveState(); renderAll(); toast('تم تحديث حالة القضية');
        }
        return;
      }
      const openClientBtn = e.target.closest('[data-open-client]');
      if (openClientBtn) {
        openClientDetailsModal(openClientBtn.dataset.openClient);
        return;
      }
      const openCaseBtn = e.target.closest('[data-open-case]');
      if (openCaseBtn) {
        openCaseDetailsModal(openCaseBtn.dataset.openCase);
        return;
      }
      const prevDocBtn = e.target.closest('[data-preview-doc]');
      if (prevDocBtn && window.DocVault) {
        ensureDocsArray();
        const doc = state.documents.find((d) => d.id === prevDocBtn.dataset.previewDoc);
        if (doc) window.DocVault.openLightbox(doc);
        return;
      }
      const delDocBtn = e.target.closest('[data-delete-doc]');
      if (delDocBtn && window.DocVault) {
        ensureDocsArray();
        const docId = delDocBtn.dataset.deleteDoc;
        const doc = state.documents.find((d) => d.id === docId);
        if (doc && confirm(`هل تريد حذف المستند "${doc.title}"؟`)) {
          window.DocVault.deleteFile(doc);
          state.documents = state.documents.filter((d) => d.id !== docId);
          saveState();
          renderAll();
          const body = document.getElementById('modalBody');
          if (body?.dataset.reopenType === 'client') openClientDetailsModal(body.dataset.reopenId);
          else if (body?.dataset.reopenType === 'case') openCaseDetailsModal(body.dataset.reopenId);
          toast('تم حذف المستند');
        }
        return;
      }
      const delCase = e.target.closest('[data-del-case]');
      if (delCase) {
        const cid = delCase.dataset.delCase;
        ensureDocsArray();
        const orphanDocs = state.documents.filter((d) => d.ownerType === 'case' && d.ownerId === cid);
        if (window.DocVault) orphanDocs.forEach((d) => window.DocVault.deleteFile(d));
        state.documents = state.documents.filter((d) => !(d.ownerType === 'case' && d.ownerId === cid));
        state.cases = state.cases.filter((x) => x.id !== cid);
        saveState(); renderAll(); toast('تم حذف القضية');
        return;
      }
      const inviteCl = e.target.closest('[data-invite-client]');
      if (inviteCl) {
        const cl = state.clients.find((x) => x.id === inviteCl.dataset.inviteClient);
        if (cl) {
          cl.portalInvited = true;
          state.ui.portalInvited = true;
          saveState(); renderAll();
          const waDigits = (cl.phone || '').replace(/\D/g, '').replace(/^0/, '20');
          const msg = `مرحباً أ/ ${cl.name}، تمت دعوتكم لبوابة موكلي مكتب الأستاذ ${state.settings.lawyerName} لمتابعة قضاياكم وجلساتكم بسهولة.`;
          toast('تم تفعيل دعوة الموكل للبوابة ✓');
          if (waDigits) {
            openModal('تم تجهيز دعوة بوابة الموكل', `
              <p class="sub-muted" style="margin-bottom:12px;">يمكنك إرسال رسالة الدعوة مباشرة عبر واتساب للموكل <strong>${esc(cl.name)}</strong>:</p>
              <div class="item-row" style="font-size:0.86rem;">${esc(msg)}</div>
              <div class="form-actions">
                <button type="button" class="btn-ghost" data-close-modal>إغلاق</button>
                <a class="btn-gold" style="text-decoration:none;" href="https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">إرسال عبر واتساب</a>
              </div>
            `);
          }
        }
        return;
      }
      const delCl = e.target.closest('[data-del-client]');
      if (delCl) {
        const clId = delCl.dataset.delClient;
        ensureDocsArray();
        const orphanDocs = state.documents.filter((d) => d.ownerType === 'client' && d.ownerId === clId);
        if (window.DocVault) orphanDocs.forEach((d) => window.DocVault.deleteFile(d));
        state.documents = state.documents.filter((d) => !(d.ownerType === 'client' && d.ownerId === clId));
        state.clients = state.clients.filter((x) => x.id !== clId);
        saveState(); renderAll(); toast('تم حذف الموكل');
        return;
      }
      const calDay = e.target.closest('[data-cal-day]');
      if (calDay) {
        state.ui.calSelected = calDay.dataset.calDay;
        saveState(); renderCalendar();
      }
    });

    // Header & Sidebar controls
    document.getElementById('menuToggleBtn').onclick = openDrawer;
    document.getElementById('drawerCloseBtn').onclick = closeDrawer;
    document.getElementById('drawerBackdrop').onclick = closeDrawer;
    document.getElementById('themeToggleBtn').onclick = () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      saveState(); renderAll();
    };
    document.getElementById('searchToggleBtn').onclick = openSearchModal;
    document.getElementById('notifBtn').onclick = openNotificationsModal;
    document.getElementById('installBtn').onclick = openInstallModal;
    document.getElementById('profileBtn').onclick = openSettingsModal;
    document.getElementById('sidebarNewCaseBtn').onclick = openAddCaseModal;
    document.getElementById('sidebarAiBtn').onclick = openAiModal;
    document.getElementById('sidebarDemoBtn').onclick = () => handleAction('load-demo');
    document.getElementById('inlineDemoBtn').onclick = () => handleAction('load-demo');
    document.getElementById('waStripBtn').onclick = openRemindersModal;
    document.getElementById('waStripClose').onclick = () => { state.ui.waStripDismissed = true; saveState(); renderHome(); };
    document.getElementById('closeChecklistBtn').onclick = () => { state.ui.checklistDismissed = true; saveState(); renderHome(); };
    document.getElementById('floatingHelpBtn').onclick = startTour;

    // Period filter tabs
    document.querySelectorAll('#periodTabs .period-btn').forEach((btn) => {
      btn.onclick = () => { state.ui.period = btn.dataset.period; saveState(); renderHome(); };
    });

    // Carousel dots
    document.querySelectorAll('#carouselDots .dot').forEach((dot) => {
      dot.onclick = () => { showSlide(Number(dot.dataset.goto)); startCarousel(); };
    });

    // Cases search & filter
    document.getElementById('casesSearchInput').addEventListener('input', renderCases);
    document.querySelectorAll('#casesFilterPills .filter-pill').forEach((pill) => {
      pill.onclick = () => { state.ui.caseFilter = pill.dataset.filter; saveState(); renderCases(); };
    });

    // Clients search
    document.getElementById('clientsSearchInput').addEventListener('input', renderClients);

    // Calendar controls
    document.querySelectorAll('#calendarCategoryChips .agenda-chip').forEach((chip) => {
      chip.onclick = () => { state.ui.calCat = chip.dataset.cat; saveState(); renderCalendar(); };
    });
    document.getElementById('calPrevMonth').onclick = () => {
      state.ui.calMonth--;
      if (state.ui.calMonth < 0) { state.ui.calMonth = 11; state.ui.calYear--; }
      saveState(); renderCalendar();
    };
    document.getElementById('calNextMonth').onclick = () => {
      state.ui.calMonth++;
      if (state.ui.calMonth > 11) { state.ui.calMonth = 0; state.ui.calYear++; }
      saveState(); renderCalendar();
    };
    document.getElementById('calTodayBtn').onclick = () => {
      const now = new Date();
      state.ui.calYear = now.getFullYear();
      state.ui.calMonth = now.getMonth();
      state.ui.calSelected = todayISO();
      saveState(); renderCalendar();
    };
    document.getElementById('addEventOnSelectedBtn').onclick = () => openAddEventModal('hearing', state.ui.calSelected);

    // Modal overlay close
    document.getElementById('modalCloseBtn').onclick = closeModal;
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay') closeModal();
    });

    // Tour controls
    document.getElementById('tourCloseBtn').onclick = closeTour;
    document.getElementById('tourPrevBtn').onclick = () => {
      if (tourStep > 0) { tourStep--; renderTourStep(); }
    };
    document.getElementById('tourNextBtn').onclick = () => {
      if (tourStep < TOUR_STEPS.length - 1) { tourStep++; renderTourStep(); }
      else { closeTour(); toast('جولة سعيدة! الموقع جاهز للعمل'); }
    };
  }

  /* ---------- Init ---------- */
  function init() {
    window.AbdelwarethApp = {
      getState: () => state,
      replaceState: (next) => {
        const keepTheme = state.settings?.theme || 'light';
        state = {
          ...createEmptyState(),
          ...next,
          settings: { ...createEmptyState().settings, ...(next.settings || {}), theme: next.settings?.theme || keepTheme },
          ui: { ...createEmptyState().ui, ...(next.ui || {}) }
        };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
        renderAll();
      },
      getEntityCount: () =>
        (state.clients?.length || 0) +
        (state.cases?.length || 0) +
        (state.events?.length || 0) +
        (state.tasks?.length || 0) +
        (state.invoices?.length || 0) +
        (state.expenses?.length || 0),
      openModal,
      toast
    };
    hydrateIcons(document);
    bindEvents();
    renderAll();
    startCarousel();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

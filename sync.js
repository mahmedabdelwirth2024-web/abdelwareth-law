/* =========================================================
   Supabase Real-Time Cloud Sync Module
   مكتب الأستاذ محمد عبدالوارث للمحاماة
   مزامنة تلقائية فورية بين الآيفون والكمبيوتر عبر Supabase
   ========================================================= */

(() => {
  'use strict';

  const CFG_KEY = 'abdelwareth_supabase_cfg_v1';
  const META_KEY = 'abdelwareth_sync_meta_v1';

  const SQL_SNIPPET = `create table if not exists public.office_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.office_state enable row level security;

drop policy if exists "Users manage own office state" on public.office_state;
create policy "Users manage own office state"
  on public.office_state
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

do $$
begin
  alter publication supabase_realtime add table public.office_state;
exception when duplicate_object then
  null;
end $$;

insert into storage.buckets (id, name, public)
values ('office_docs', 'office_docs', false)
on conflict (id) do nothing;

drop policy if exists "Users manage own office docs" on storage.objects;
create policy "Users manage own office docs"
  on storage.objects
  for all
  using (bucket_id = 'office_docs' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'office_docs' and auth.uid()::text = (storage.foldername(name))[1]);`;

  let client = null;
  let session = null;
  let channel = null;
  let pushTimer = null;
  let applyingRemote = false;
  let status = 'off'; // off | ready | syncing | synced | error
  let statusDetail = 'غير مربوط بسحابة';

  function loadCfg() {
    try {
      return JSON.parse(localStorage.getItem(CFG_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveCfg(cfg) {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  }

  function loadMeta() {
    try {
      return JSON.parse(localStorage.getItem(META_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveMeta(meta) {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  }

  function setStatus(nextStatus, detail) {
    status = nextStatus;
    if (detail !== undefined) statusDetail = detail;
    const btn = document.getElementById('syncHeaderBtn');
    const dot = document.getElementById('syncStatusDot');
    const lbl = document.getElementById('syncHeaderLabel');
    if (btn) {
      btn.setAttribute('data-sync-state', status);
      btn.title = statusDetail;
    }
    if (dot) dot.className = `sync-dot sync-dot-${status}`;
    if (lbl) {
      lbl.textContent =
        status === 'synced' ? 'متزامن' :
        status === 'syncing' ? 'مزامنة...' :
        status === 'error' ? 'خطأ' :
        status === 'ready' ? 'دخول' : 'سحابة';
    }
    const sub = document.getElementById('moreSyncSubtitle');
    if (sub) sub.textContent = statusDetail;
  }

  function toast(msg) {
    if (window.AbdelwarethApp && typeof window.AbdelwarethApp.toast === 'function') {
      window.AbdelwarethApp.toast(msg);
    }
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' • ' +
             d.toLocaleDateString('ar-EG');
    } catch {
      return iso;
    }
  }

  function getSanitizedState() {
    if (!window.AbdelwarethApp) return null;
    const raw = window.AbdelwarethApp.getState();
    return JSON.parse(JSON.stringify(raw));
  }

  function applyRemoteState(remoteData, updatedAt) {
    if (!window.AbdelwarethApp || !remoteData || typeof remoteData !== 'object') return;
    applyingRemote = true;
    try {
      window.AbdelwarethApp.replaceState(remoteData);
      saveMeta({ ...loadMeta(), lastSyncAt: updatedAt || new Date().toISOString() });
    } finally {
      applyingRemote = false;
    }
  }

  async function initClient(cfgOverride) {
    const cfg = cfgOverride || loadCfg();
    if (!cfg.url || !cfg.anonKey) {
      client = null;
      session = null;
      setStatus('off', 'اضغط لربط Supabase للمزامنة بين الآيفون والكمبيوتر');
      return false;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      setStatus('error', 'مكتبة Supabase غير محمّلة — تأكد من الاتصال بالإنترنت');
      return false;
    }
    try {
      client = window.supabase.createClient(cfg.url.trim(), cfg.anonKey.trim(), {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      const { data } = await client.auth.getSession();
      session = data?.session || null;
      if (session) {
        setStatus('syncing', 'جاري الاتصال بالسحابة...');
        await pullState({ silentIfEmpty: true, pushIfCloudEmpty: true });
        subscribeRealtime();
      } else {
        setStatus('ready', 'مربوط — سجّل الدخول لبدء المزامنة');
      }

      client.auth.onAuthStateChange((_event, nextSession) => {
        session = nextSession;
        if (!session) {
          unsubscribeRealtime();
          setStatus('ready', 'تم تسجيل الخروج — سجّل الدخول للمزامنة');
        }
      });
      return true;
    } catch (err) {
      console.error('Supabase init error:', err);
      setStatus('error', 'تعذر الاتصال بمشروع Supabase');
      return false;
    }
  }

  function unsubscribeRealtime() {
    if (channel && client) {
      try { client.removeChannel(channel); } catch {}
    }
    channel = null;
  }

  function subscribeRealtime() {
    if (!client || !session) return;
    unsubscribeRealtime();
    const uid = session.user.id;
    channel = client
      .channel(`office_state_${uid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'office_state', filter: `user_id=eq.${uid}` },
        (payload) => {
          const row = payload?.new;
          if (!row || !row.data) return;
          const meta = loadMeta();
          // Ignore echoes of our own last pushed timestamp
          if (meta.lastPushAt && row.updated_at && Math.abs(new Date(row.updated_at) - new Date(meta.lastPushAt)) < 500) {
            return;
          }
          applyRemoteState(row.data, row.updated_at);
          setStatus('synced', `متزامن لحظياً • ${fmtTime(row.updated_at)}`);
          toast('تم تحديث البيانات تلقائياً من جهازك الآخر ☁️');
        }
      )
      .subscribe((st) => {
        if (st === 'SUBSCRIBED') {
          const meta = loadMeta();
          setStatus('synced', meta.lastSyncAt ? `متزامن لحظياً • ${fmtTime(meta.lastSyncAt)}` : 'متزامن لحظياً ✓');
        }
      });
  }

  async function pullState(opts = {}) {
    if (!client || !session) return false;
    setStatus('syncing', 'جاري سحب أحدث البيانات...');
    const { data, error } = await client
      .from('office_state')
      .select('data, updated_at')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) {
      console.error('Pull error:', error);
      setStatus('error', 'خطأ في قراءة البيانات: تأكد من تنفيذ كود SQL');
      if (!opts.silent) toast('تعذرت القراءة من Supabase — تأكد من تنفيذ كود SQL');
      return false;
    }
    if (!data) {
      if (opts.pushIfCloudEmpty) {
        return pushState({ silent: true });
      }
      setStatus('synced', 'لا توجد بيانات مرفوعة بعد');
      return true;
    }
    const localCount = window.AbdelwarethApp ? window.AbdelwarethApp.getEntityCount() : 0;
    const remoteHasData = data.data && (
      (data.data.clients?.length || 0) +
      (data.data.cases?.length || 0) +
      (data.data.events?.length || 0) +
      (data.data.tasks?.length || 0) +
      (data.data.invoices?.length || 0) > 0
    );
    if (remoteHasData || localCount === 0 || opts.force) {
      applyRemoteState(data.data, data.updated_at);
      setStatus('synced', `متزامن • ${fmtTime(data.updated_at)}`);
      if (!opts.silent) toast('تم سحب أحدث البيانات من السحابة ✓');
    } else {
      // Cloud is empty object while device has local data: push local up
      await pushState({ silent: true });
    }
    return true;
  }

  async function pushState(opts = {}) {
    if (!client || !session) return false;
    const payload = getSanitizedState();
    if (!payload) return false;
    setStatus('syncing', 'جاري حفظ التعديلات بالسحابة...');
    const nowIso = new Date().toISOString();
    const { error } = await client
      .from('office_state')
      .upsert(
        { user_id: session.user.id, data: payload, updated_at: nowIso },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.error('Push error:', error);
      setStatus('error', 'تعذر الحفظ في السحابة');
      if (!opts.silent) toast('فشل رفع البيانات — تأكد من الاتصال وكود SQL');
      return false;
    }
    saveMeta({ ...loadMeta(), lastPushAt: nowIso, lastSyncAt: nowIso });
    setStatus('synced', `متزامن • ${fmtTime(nowIso)}`);
    if (!opts.silent) toast('تم حفظ ومزامنة البيانات مع السحابة ✓');
    return true;
  }

  function schedulePush() {
    if (applyingRemote || !client || !session) return;
    if (pushTimer) clearTimeout(pushTimer);
    setStatus('syncing', 'جاري رفع التعديلات...');
    pushTimer = setTimeout(() => {
      pushState({ silent: true });
    }, 850);
  }

  function openSyncModal() {
    if (!window.AbdelwarethApp) return;
    const cfg = loadCfg();
    const meta = loadMeta();
    const hasCfg = !!(cfg.url && cfg.anonKey);

    let html = '';
    if (session) {
      html = `
        <div class="sync-card-banner sync-ok">
          <span class="sync-dot sync-dot-${status}"></span>
          <div>
            <strong>المزامنة السحابية مفعّلة ✓</strong>
            <span>الحساب: ${esc(session.user.email)}</span>
            <span>آخر مزامنة: ${esc(fmtTime(meta.lastSyncAt))}</span>
          </div>
        </div>
        <div class="sync-btn-row">
          <button type="button" class="btn-gold" id="syncNowPushBtn">رفع الآن للسحابة</button>
          <button type="button" class="btn-navy" id="syncNowPullBtn">سحب من السحابة</button>
        </div>
        <p class="sub-muted" style="margin:12px 0;font-size:0.83rem;line-height:1.6;">
          أي قضية أو موكل أو جلسة تضيفها من <b>الكمبيوتر</b> أو <b>الآيفون</b> تُحفظ تلقائياً في حسابك وتظهر فوراً على الجهاز الآخر.
        </p>
        <div class="form-actions" style="justify-content:space-between;">
          <button type="button" class="btn-ghost" id="syncEditCfgBtn">تعديل إعدادات المشروع</button>
          <button type="button" class="btn-ghost" style="color:var(--danger);" id="syncLogoutBtn">تسجيل الخروج</button>
        </div>
      `;
    } else if (hasCfg) {
      html = `
        <div class="sync-card-banner">
          <span class="sync-dot sync-dot-${status}"></span>
          <div>
            <strong>سجّل الدخول لمزامنة بياناتك</strong>
            <span>مشروع Supabase مربوط بالفعل على هذا الجهاز</span>
          </div>
        </div>
        <form id="syncAuthForm" class="form-grid" style="margin-top:12px;">
          <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" dir="ltr" required placeholder="lawyer@example.com" /></div>
          <div class="field"><label>كلمة المرور (6 أحرف فأكثر)</label><input name="password" type="password" dir="ltr" minlength="6" required placeholder="••••••••" /></div>
          <div class="sync-btn-row">
            <button type="submit" class="btn-gold" data-auth-mode="signin">تسجيل الدخول</button>
            <button type="submit" class="btn-navy" data-auth-mode="signup">إنشاء حساب جديد</button>
          </div>
        </form>
        <div class="form-actions" style="justify-content:space-between;">
          <button type="button" class="btn-ghost" id="syncEditCfgBtn">تغيير بيانات Supabase</button>
          <button type="button" class="btn-ghost" id="syncShowSqlBtn">عرض كود SQL</button>
        </div>
      `;
    } else {
      html = renderConfigForm(cfg);
    }

    window.AbdelwarethApp.openModal('المزامنة السحابية (Supabase)', html);
    wireModalHandlers(cfg);
  }

  function renderConfigForm(cfg) {
    return `
      <p class="sub-muted" style="margin:0 0 12px;font-size:0.84rem;line-height:1.65;">
        لمزامنة قضاياك وموكليك تلقائياً بين <b>الآيفون</b> و<b>الكمبيوتر</b> مجاناً وبخصوصية تامة:
        أنشئ مشروعاً مجانياً على <a href="https://supabase.com" target="_blank" rel="noopener" style="color:var(--gold-500);font-weight:700;">supabase.com</a> ثم اتبع الخطوتين:
      </p>
      <div class="sync-step-box">
        <strong>1) شغّل كود إنشاء الجدول الآمن (SQL)</strong>
        <span class="sub-muted">من لوحة Supabase افتح SQL Editor ← New query ← الصق الكود ← Run</span>
        <button type="button" class="btn-ghost" id="syncCopySqlBtn" style="margin-top:8px;">نسخ كود SQL بنقرة واحدة</button>
      </div>
      <form id="syncCfgForm" class="form-grid" style="margin-top:12px;">
        <div class="field">
          <label>2) رابط المشروع (Project URL)</label>
          <input name="url" type="url" dir="ltr" required value="${esc(cfg.url || '')}" placeholder="https://xxxxxx.supabase.co" />
        </div>
        <div class="field">
          <label>المفتاح العام (Anon / Publishable Key)</label>
          <input name="anonKey" type="text" dir="ltr" required value="${esc(cfg.anonKey || '')}" placeholder="eyJhbGci... أو sb_publishable_..." />
          <small class="sub-muted" style="display:block;margin-top:4px;font-size:0.75rem;">⚠️ استخدم المفتاح العام (anon / publishable) فقط، ولا تستخدم مفتاح service_role السري.</small>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" data-close-modal>إلغاء</button>
          <button type="submit" class="btn-gold">حفظ والانتقال لتسجيل الدخول</button>
        </div>
      </form>
    `;
  }

  function wireModalHandlers(cfg) {
    const copyBtn = document.getElementById('syncCopySqlBtn');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(SQL_SNIPPET);
          toast('تم نسخ كود SQL — الصقه في Supabase SQL Editor');
        } catch {
          window.AbdelwarethApp.openModal('كود SQL (انسخه يدوياً)', `<textarea readonly rows="12" dir="ltr" style="width:100%;font-family:monospace;font-size:0.78rem;">${esc(SQL_SNIPPET)}</textarea>`);
        }
      };
    }

    const showSql = document.getElementById('syncShowSqlBtn');
    if (showSql) {
      showSql.onclick = () => {
        window.AbdelwarethApp.openModal('كود SQL لقاعدة البيانات', `
          <p class="sub-muted" style="margin-bottom:8px;">انسخه والصقه في Supabase ← SQL Editor ← Run:</p>
          <textarea readonly rows="12" dir="ltr" style="width:100%;font-family:monospace;font-size:0.78rem;padding:10px;border-radius:10px;background:var(--surface-alt);border:1px solid var(--border);color:var(--text);">${esc(SQL_SNIPPET)}</textarea>
          <div class="form-actions"><button type="button" class="btn-gold" id="syncCopySqlInside">نسخ الكود</button></div>
        `);
        document.getElementById('syncCopySqlInside').onclick = async () => {
          await navigator.clipboard.writeText(SQL_SNIPPET).catch(() => {});
          toast('تم نسخ كود SQL ✓');
        };
      };
    }

    const cfgForm = document.getElementById('syncCfgForm');
    if (cfgForm) {
      cfgForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(cfgForm);
        const nextCfg = { url: fd.get('url').trim().replace(/\/+$/, ''), anonKey: fd.get('anonKey').trim() };
        saveCfg(nextCfg);
        const ok = await initClient(nextCfg);
        if (ok) {
          toast('تم حفظ إعدادات Supabase بنجاح ✓');
          openSyncModal();
        } else {
          toast('تعذر تهيئة الاتصال — راجع الرابط والمفتاح');
        }
      });
    }

    const authForm = document.getElementById('syncAuthForm');
    if (authForm) {
      let mode = 'signin';
      authForm.querySelectorAll('[data-auth-mode]').forEach((b) => {
        b.addEventListener('click', () => { mode = b.dataset.authMode; });
      });
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client) await initClient();
        if (!client) { toast('الاتصال غير جاهز — تحقق من الإنترنت'); return; }
        const fd = new FormData(authForm);
        const email = fd.get('email').trim();
        const password = fd.get('password');
        setStatus('syncing', 'جاري التحقق...');
        try {
          const res = mode === 'signup'
            ? await client.auth.signUp({ email, password })
            : await client.auth.signInWithPassword({ email, password });
          if (res.error) throw res.error;
          if (!res.data.session) {
            toast('تم إنشاء الحساب! افحص بريدك الإلكتروني لتأكيد الحساب ثم سجّل الدخول.');
            setStatus('ready', 'بانتظار تأكيد البريد الإلكتروني');
            return;
          }
          session = res.data.session;
          await pullState({ silentIfEmpty: true, pushIfCloudEmpty: true });
          subscribeRealtime();
          toast(mode === 'signup' ? 'تم إنشاء الحساب وتفعيل المزامنة ✓' : 'تم تسجيل الدخول وتفعيل المزامنة ✓');
          openSyncModal();
        } catch (err) {
          setStatus('ready', 'فشل تسجيل الدخول');
          toast(err?.message || 'تحقق من البريد وكلمة المرور');
        }
      });
    }

    const editCfg = document.getElementById('syncEditCfgBtn');
    if (editCfg) {
      editCfg.onclick = () => {
        window.AbdelwarethApp.openModal('إعدادات مشروع Supabase', renderConfigForm(cfg));
        wireModalHandlers(cfg);
      };
    }

    const pushBtn = document.getElementById('syncNowPushBtn');
    if (pushBtn) pushBtn.onclick = () => pushState({ silent: false });

    const pullBtn = document.getElementById('syncNowPullBtn');
    if (pullBtn) pullBtn.onclick = () => pullState({ force: true, silent: false });

    const logoutBtn = document.getElementById('syncLogoutBtn');
    if (logoutBtn) {
      logoutBtn.onclick = async () => {
        if (client) await client.auth.signOut();
        unsubscribeRealtime();
        session = null;
        setStatus('ready', 'تم تسجيل الخروج');
        openSyncModal();
      };
    }
  }

  function boot() {
    initClient();
    window.addEventListener('online', () => {
      if (client && session) pullState({ silent: true, pushIfCloudEmpty: true });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && client && session) pullState({ silent: true });
    });
  }

  window.CloudSync = {
    openModal: openSyncModal,
    schedulePush,
    pushNow: () => pushState({ silent: false }),
    pullNow: () => pullState({ force: true, silent: false }),
    getStatus: () => ({ status, detail: statusDetail }),
    getClientInfo: () => (client && session ? { client, userId: session.user.id } : null)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* =========================================================
   Document Vault Module (IndexedDB + Image Compression + Supabase Storage)
   مكتب الأستاذ محمد عبدالوارث للمحاماة
   إدارة مستندات الموكلين والقضايا: التوكيل، صورة البطاقة، عريضة الدعوى، ومستندات أخرى
   ========================================================= */

(() => {
  'use strict';

  const DB_NAME = 'abdelwareth_docs_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'files';
  const STORAGE_BUCKET = 'office_docs';
  const MAX_IMAGE_DIM = 1280;
  const IMAGE_QUALITY = 0.72;
  const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4 MB guard for PDFs

  const DOC_CATEGORIES = {
    poa:       { label: 'صورة التوكيل', color: '#d89614' },
    id_card:   { label: 'صورة البطاقة', color: '#1e88c8' },
    petition:  { label: 'عريضة الدعوى', color: '#9d2f7a' },
    contract:  { label: 'عقد / مستند رسمي', color: '#138a5b' },
    ruling:    { label: 'حكم / محضر جلسة', color: '#df6b21' },
    other:     { label: 'مستند آخر', color: '#4a5a75' }
  };

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB not supported'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function idbPut(record) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGet(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbDelete(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function uid() {
    return `doc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
  }

  function dataURLToBlob(dataUrl) {
    const [head, b64] = dataUrl.split(',');
    const mime = (head.match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('تعذر قراءة الصورة'));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > MAX_IMAGE_DIM || h > MAX_IMAGE_DIM) {
            if (w >= h) { h = Math.round((h * MAX_IMAGE_DIM) / w); w = MAX_IMAGE_DIM; }
            else { w = Math.round((w * MAX_IMAGE_DIM) / h); h = MAX_IMAGE_DIM; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', IMAGE_QUALITY);
          const approxBytes = Math.round((dataUrl.length * 3) / 4);
          resolve({ dataUrl, mime: 'image/jpeg', size: approxBytes });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function processFile(file) {
    if (!file) throw new Error('لم يتم اختيار ملف');
    if (file.type && file.type.startsWith('image/')) {
      return await compressImage(file);
    }
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('حجم الملف كبير جداً (الحد الأقصى 4 ميجابايت للـ PDF)');
    }
    const dataUrl = await fileToDataURL(file);
    return { dataUrl, mime: file.type || 'application/octet-stream', size: file.size };
  }

  /* ---------- Supabase Storage Sync Bridge ---------- */
  function getCloudClientInfo() {
    if (window.CloudSync && typeof window.CloudSync.getClientInfo === 'function') {
      return window.CloudSync.getClientInfo();
    }
    return null;
  }

  async function uploadToCloud(meta, dataUrl) {
    const info = getCloudClientInfo();
    if (!info || !info.client || !info.userId) return false;
    try {
      const ext = meta.mime === 'image/jpeg' ? 'jpg' : meta.mime === 'application/pdf' ? 'pdf' : 'bin';
      const path = `${info.userId}/${meta.id}.${ext}`;
      const blob = dataURLToBlob(dataUrl);
      const { error } = await info.client.storage
        .from(STORAGE_BUCKET)
        .upload(path, blob, { contentType: meta.mime, upsert: true });
      if (error) {
        console.warn('Cloud doc upload skipped:', error.message);
        return false;
      }
      meta.cloudPath = path;
      return true;
    } catch (e) {
      console.warn('Cloud doc upload error:', e);
      return false;
    }
  }

  async function downloadFromCloud(meta) {
    const info = getCloudClientInfo();
    if (!info || !info.client || !meta.cloudPath) return null;
    try {
      const { data, error } = await info.client.storage
        .from(STORAGE_BUCKET)
        .download(meta.cloudPath);
      if (error || !data) return null;
      const dataUrl = await fileToDataURL(data);
      await idbPut({ id: meta.id, dataUrl, mime: meta.mime, size: meta.size });
      return { id: meta.id, dataUrl, mime: meta.mime, size: meta.size };
    } catch (e) {
      console.warn('Cloud doc download error:', e);
      return null;
    }
  }

  async function deleteFromCloud(meta) {
    const info = getCloudClientInfo();
    if (!info || !info.client || !meta.cloudPath) return;
    try {
      await info.client.storage.from(STORAGE_BUCKET).remove([meta.cloudPath]);
    } catch (e) {
      console.warn('Cloud doc delete error:', e);
    }
  }

  /* ---------- Core Public API ---------- */
  async function saveFiles({ files, ownerType, ownerId, category = 'other', title = '' }) {
    if (!files || !files.length) return [];
    const saved = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const processed = await processFile(file);
      const id = uid();
      const catLabel = (DOC_CATEGORIES[category] || DOC_CATEGORIES.other).label;
      const baseName = file.name ? file.name.replace(/\.[^.]+$/, '') : catLabel;
      const finalTitle = title
        ? (files.length > 1 ? `${title} (${i + 1})` : title)
        : (category !== 'other' ? catLabel : baseName);

      const meta = {
        id,
        ownerType, // 'client' | 'case'
        ownerId,
        category,
        title: finalTitle,
        fileName: file.name || `${finalTitle}.${processed.mime === 'image/jpeg' ? 'jpg' : 'pdf'}`,
        mime: processed.mime,
        size: processed.size,
        createdAt: new Date().toISOString(),
        cloudPath: ''
      };

      await idbPut({ id, dataUrl: processed.dataUrl, mime: processed.mime, size: processed.size });
      await uploadToCloud(meta, processed.dataUrl);
      saved.push(meta);
    }
    return saved;
  }

  async function getFileData(meta) {
    if (!meta) return null;
    try {
      const local = await idbGet(meta.id);
      if (local && local.dataUrl) return local;
    } catch (e) {
      console.warn('IDB read failed:', e);
    }
    return await downloadFromCloud(meta);
  }

  async function deleteFile(meta) {
    if (!meta) return;
    try { await idbDelete(meta.id); } catch {}
    await deleteFromCloud(meta);
  }

  /* ---------- UI Helpers ---------- */
  function buildQuickUploadFieldsHTML(mode = 'client') {
    if (mode === 'case') {
      return `
        <div class="doc-form-section">
          <div class="doc-form-section-title">📎 مستندات القضية (اختياري)</div>
          <div class="doc-upload-grid">
            <label class="doc-drop-box" data-doc-drop>
              <input type="file" name="doc_petition" accept="image/*,application/pdf" />
              <span class="doc-drop-ico">📄</span>
              <strong>عريضة الدعوى</strong>
              <span class="doc-drop-sub" data-file-label>اضغط لإرفاق صورة أو PDF</span>
            </label>
            <label class="doc-drop-box" data-doc-drop>
              <input type="file" name="doc_other" accept="image/*,application/pdf" multiple />
              <span class="doc-drop-ico">📁</span>
              <strong>مستندات أخرى</strong>
              <span class="doc-drop-sub" data-file-label>اختر ملفاً أو أكثر</span>
            </label>
          </div>
        </div>
      `;
    }
    return `
      <div class="doc-form-section">
        <div class="doc-form-section-title">📎 مستندات الموكل (اختياري)</div>
        <div class="doc-upload-grid">
          <label class="doc-drop-box" data-doc-drop>
            <input type="file" name="doc_poa" accept="image/*,application/pdf" />
            <span class="doc-drop-ico">⚖️</span>
            <strong>صورة التوكيل</strong>
            <span class="doc-drop-sub" data-file-label>اضغط لإرفاق صورة أو PDF</span>
          </label>
          <label class="doc-drop-box" data-doc-drop>
            <input type="file" name="doc_id" accept="image/*,application/pdf" />
            <span class="doc-drop-ico">🪪</span>
            <strong>صورة البطاقة</strong>
            <span class="doc-drop-sub" data-file-label>اضغط لإرفاق صورة أو PDF</span>
          </label>
          <label class="doc-drop-box doc-drop-wide" data-doc-drop>
            <input type="file" name="doc_other" accept="image/*,application/pdf" multiple />
            <span class="doc-drop-ico">📁</span>
            <strong>مستندات أخرى (عريضة الدعوى، عقود، إيصالات...)</strong>
            <span class="doc-drop-sub" data-file-label>يمكنك اختيار أكثر من ملف معاً</span>
          </label>
        </div>
      </div>
    `;
  }

  function wireUploadDropLabels(root) {
    if (!root) return;
    root.querySelectorAll('[data-doc-drop] input[type="file"]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const box = inp.closest('[data-doc-drop]');
        const lbl = box.querySelector('[data-file-label]');
        if (!inp.files || !inp.files.length) {
          box.classList.remove('has-file');
          lbl.textContent = 'اضغط لإرفاق صورة أو PDF';
        } else if (inp.files.length === 1) {
          box.classList.add('has-file');
          lbl.textContent = `✓ ${inp.files[0].name}`;
        } else {
          box.classList.add('has-file');
          lbl.textContent = `✓ تم اختيار ${inp.files.length} ملفات`;
        }
      });
    });
  }

  function renderDocItemHTML(doc, contextBadge = '') {
    const meta = DOC_CATEGORIES[doc.category] || DOC_CATEGORIES.other;
    const isPdf = doc.mime === 'application/pdf';
    const dt = doc.createdAt ? doc.createdAt.slice(0, 10) : '';
    return `
      <div class="doc-item-card" data-doc-card="${esc(doc.id)}">
        <button type="button" class="doc-item-thumb" data-preview-doc="${esc(doc.id)}" title="معاينة المستند">
          <span class="doc-thumb-ico">${isPdf ? 'PDF' : '🖼️'}</span>
        </button>
        <div class="doc-item-info" data-preview-doc="${esc(doc.id)}">
          <strong>${esc(doc.title)}</strong>
          <div class="doc-item-meta">
            <span class="doc-cat-pill" style="background:${meta.color}1f;color:${meta.color};border-color:${meta.color}55;">${esc(meta.label)}</span>
            ${contextBadge ? `<span class="doc-context-pill">${esc(contextBadge)}</span>` : ''}
            <span>${formatBytes(doc.size)}${dt ? ` • ${dt}` : ''}</span>
            ${doc.cloudPath ? '<span class="doc-cloud-tag">☁️ متزامن</span>' : ''}
          </div>
        </div>
        <div class="doc-item-actions">
          <button type="button" class="pill-outline-btn" data-preview-doc="${esc(doc.id)}">عرض</button>
          <button type="button" class="pill-outline-btn" style="color:var(--danger);" data-delete-doc="${esc(doc.id)}" title="حذف المستند">حذف</button>
        </div>
      </div>
    `;
  }

  function renderAddDocInlineFormHTML(ownerType, ownerId) {
    const defaultCat = ownerType === 'case' ? 'petition' : 'poa';
    return `
      <form class="doc-inline-add" id="docInlineAddForm" data-owner-type="${esc(ownerType)}" data-owner-id="${esc(ownerId)}">
        <div class="doc-inline-title">+ إضافة مستند جديد</div>
        <div class="form-row-2">
          <div class="field">
            <label>نوع المستند</label>
            <select name="category">
              ${Object.entries(DOC_CATEGORIES).map(([k, v]) =>
                `<option value="${k}" ${k === defaultCat ? 'selected' : ''}>${esc(v.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="field">
            <label>اسم / وصف (اختياري)</label>
            <input name="title" placeholder="مثال: توكيل عام رقم 124" />
          </div>
        </div>
        <label class="doc-drop-box doc-drop-compact" data-doc-drop style="margin-top:8px;">
          <input type="file" name="files" accept="image/*,application/pdf" multiple required />
          <span class="doc-drop-ico">📷</span>
          <strong>التقط صورة أو اختر ملفاً (صورة / PDF)</strong>
          <span class="doc-drop-sub" data-file-label>يمكن اختيار أكثر من ملف معاً</span>
        </label>
        <button type="submit" class="btn-gold btn-full" style="margin-top:10px;">حفظ المستند في الملف</button>
      </form>
    `;
  }

  async function openLightbox(meta) {
    const toast = window.AbdelwarethApp?.toast || (() => {});
    const data = await getFileData(meta);
    if (!data || !data.dataUrl) {
      toast('لم يُعثر على محتوى الملف محلياً — تأكد من الاتصال بـ Supabase إذا أُضيف من جهاز آخر');
      return;
    }

    const old = document.getElementById('docLightbox');
    if (old) old.remove();

    const isPdf = meta.mime === 'application/pdf';
    const overlay = document.createElement('div');
    overlay.id = 'docLightbox';
    overlay.className = 'doc-lightbox';
    overlay.innerHTML = `
      <div class="doc-lightbox-bar">
        <div class="doc-lightbox-title">
          <strong>${esc(meta.title)}</strong>
          <span>${esc((DOC_CATEGORIES[meta.category] || DOC_CATEGORIES.other).label)} • ${formatBytes(meta.size)}</span>
        </div>
        <div class="doc-lightbox-btns">
          <a class="btn-gold" style="padding:7px 14px;font-size:0.82rem;text-decoration:none;" href="${data.dataUrl}" download="${esc(meta.fileName || meta.title)}">تحميل</a>
          <button type="button" class="btn-ghost" id="docLightboxClose" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.28);">إغلاق ✕</button>
        </div>
      </div>
      <div class="doc-lightbox-stage">
        ${isPdf
          ? `<iframe src="${data.dataUrl}" title="${esc(meta.title)}" class="doc-pdf-frame"></iframe>`
          : `<img src="${data.dataUrl}" alt="${esc(meta.title)}" class="doc-preview-img" />`
        }
      </div>
    `;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector('#docLightboxClose').onclick = close;
    overlay.querySelector('.doc-lightbox-stage').addEventListener('click', (e) => {
      if (e.target.classList.contains('doc-lightbox-stage')) close();
    });
  }

  /* ---------- Hydrate mini thumbnails inside open modal ---------- */
  async function hydrateThumbnails(root, docsList) {
    if (!root) return;
    for (const doc of docsList) {
      if (!doc.mime || !doc.mime.startsWith('image/')) continue;
      const btn = root.querySelector(`[data-doc-card="${doc.id}"] .doc-item-thumb`);
      if (!btn) continue;
      const data = await getFileData(doc);
      if (data && data.dataUrl) {
        btn.innerHTML = `<img src="${data.dataUrl}" alt="${esc(doc.title)}" />`;
      }
    }
  }

  window.DocVault = {
    DOC_CATEGORIES,
    saveFiles,
    getFileData,
    deleteFile,
    buildQuickUploadFieldsHTML,
    wireUploadDropLabels,
    renderDocItemHTML,
    renderAddDocInlineFormHTML,
    openLightbox,
    hydrateThumbnails,
    formatBytes
  };
})();

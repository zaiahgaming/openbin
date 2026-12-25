/* ============================================================
   OpenBin Community Upload & Vetting Queue
   ============================================================ */

function isSafeImageSrc(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return true;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function compressImageFile(file, maxDim = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      return reject(new Error('Please choose a PNG, JPEG, or WebP screenshot.'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        // Prefer WebP for crisp small phone screenshots; fall back to JPEG
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 1_750_000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.68);
        }
        if (dataUrl.length > 1_780_000) {
          return reject(new Error('Image is still too large after compression. Try cropping or using a smaller screenshot.'));
        }
        resolve({ dataUrl, width: w, height: h, bytes: Math.round((dataUrl.length * 3) / 4) });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function initCommunity({ apiFetch, showToast, esc, safeUrl, renderBlueprintSvg, onApproved }) {
  let subTab = 'submit'; // 'submit' | 'queue'
  let queueFilter = 'pending';
  let uploadedImageData = '';
  let items = [];
  let counts = { pending: 0, approved: 0, rejected: 0, total: 0 };

  const badgeEl = document.getElementById('count-community');
  const queueContainer = document.getElementById('community-queue-list');
  const submitPanel = document.getElementById('community-panel-submit');
  const queuePanel = document.getElementById('community-panel-queue');
  const dropzone = document.getElementById('upload-dropzone');
  const fileInput = document.getElementById('upload-file-input');
  const previewWrap = document.getElementById('upload-preview-wrap');
  const previewImg = document.getElementById('upload-preview-img');
  const previewMeta = document.getElementById('upload-preview-meta');
  const clearImgBtn = document.getElementById('upload-clear-img');
  const form = document.getElementById('community-submit-form');
  const submitBtn = document.getElementById('community-submit-btn');
  const storagePill = document.getElementById('mod-storage-pill');
  const modKeyInput = document.getElementById('mod-key-input');
  const modKeySaveBtn = document.getElementById('mod-key-save-btn');
  let moderatorKey = '';
  try {
    moderatorKey = localStorage.getItem('openbin-mod-key') || '';
  } catch {
    moderatorKey = '';
  }

  function syncModKeyUI() {
    if (modKeyInput) {
      modKeyInput.value = moderatorKey;
      modKeyInput.placeholder = moderatorKey ? 'Passcode saved' : 'Moderator passcode...';
    }
    if (modKeySaveBtn) {
      modKeySaveBtn.textContent = moderatorKey ? 'Update' : 'Unlock';
    }
  }
  syncModKeyUI();

  modKeySaveBtn?.addEventListener('click', () => {
    moderatorKey = (modKeyInput?.value || '').trim();
    try {
      if (moderatorKey) localStorage.setItem('openbin-mod-key', moderatorKey);
      else localStorage.removeItem('openbin-mod-key');
    } catch {
      // ignore storage errors
    }
    syncModKeyUI();
    showToast(moderatorKey ? 'Moderator passcode saved for this browser' : 'Moderator passcode cleared');
  });

  function updateCountsUI(nextCounts) {
    if (nextCounts) counts = nextCounts;
    if (badgeEl) {
      badgeEl.textContent = counts.pending > 0 ? String(counts.pending) : '0';
      badgeEl.classList.toggle('has-pending', counts.pending > 0);
    }
    document.querySelectorAll('[data-queue-count]').forEach((el) => {
      const k = el.dataset.queueCount;
      el.textContent = String(counts[k] ?? 0);
    });
  }

  function setSubTab(next) {
    subTab = next === 'queue' ? 'queue' : 'submit';
    document.querySelectorAll('[data-community-subtab]').forEach((btn) => {
      const act = btn.dataset.communitySubtab === subTab;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', String(act));
    });
    if (submitPanel) submitPanel.hidden = subTab !== 'submit';
    if (queuePanel) queuePanel.hidden = subTab !== 'queue';
    if (subTab === 'queue') loadQueue();
  }

  async function loadQueue() {
    if (queueContainer) {
      queueContainer.innerHTML = '<div class="empty-state"><p>Loading vetting queue…</p></div>';
    }
    try {
      const data = await apiFetch(`/api/submissions?status=${encodeURIComponent(queueFilter)}`);
      items = Array.isArray(data?.items) ? data.items : [];
      if (storagePill && data?.storage) {
        storagePill.textContent = data.moderatorKeyRequired
          ? `${data.storage} · Key required`
          : `${data.storage}`;
      }
      updateCountsUI(data?.counts);
      renderQueue();
    } catch (err) {
      if (queueContainer) {
        queueContainer.innerHTML = `<div class="empty-state"><p>Could not load queue: ${esc(err.message)}</p></div>`;
      }
    }
  }

  async function refreshCounts() {
    try {
      const data = await apiFetch('/api/submissions?status=all');
      updateCountsUI(data?.counts);
    } catch {
      // ignore offline error
    }
  }

  function renderQueue() {
    if (!queueContainer) return;
    if (!items.length) {
      queueContainer.innerHTML = `
        <div class="empty-state">
          <h3>No ${esc(queueFilter === 'all' ? '' : queueFilter + ' ')}submissions</h3>
          <p>${queueFilter === 'pending' ? 'Everything has been vetted! Upload a new screenshot to add to the queue.' : 'Switch filters to inspect other submissions.'}</p>
        </div>
      `;
      return;
    }

    queueContainer.innerHTML = items.map((sub) => {
      const imgSrc = sub.imageData || sub.imageUrl || '';
      const hasImg = isSafeImageSrc(imgSrc);
      const previewHtml = hasImg
        ? `<img src="${esc(imgSrc)}" alt="${esc(sub.title)}" loading="lazy" />`
        : renderBlueprintSvg(sub.layout || 'mobile-home', sub.palette, sub.theme, sub.title, sub.app);
      const statusClass = sub.status === 'approved' ? 'status-approved' : sub.status === 'rejected' ? 'status-rejected' : 'status-pending';
      const sourceHref = safeUrl(sub.sourceUrl || sub.appUrl);

      return `
        <article class="vet-card" data-sub-id="${esc(sub.id)}">
          <div class="vet-preview ${sub.platform !== 'web' ? 'is-mobile' : ''}">
            ${previewHtml}
            <span class="vet-status-pill ${statusClass}">${esc(sub.status)}</span>
          </div>
          <div class="vet-body">
            <div class="vet-head">
              <div>
                <h3>${esc(sub.title)}</h3>
                <div class="vet-meta">${esc(sub.app)} · ${esc(sub.category)} · ${esc(sub.platform.toUpperCase())} · ${esc(sub.screenType)} · ${esc(sub.theme)}</div>
              </div>
            </div>
            ${sub.notes ? `<p class="vet-notes">${esc(sub.notes)}</p>` : ''}
            <div class="vet-submitter">
              Submitted by <strong>${esc(sub.submitterName || 'Community')}</strong>
              ${sourceHref !== '#' ? `· <a href="${esc(sourceHref)}" target="_blank" rel="noopener noreferrer">Source link</a>` : ''}
            </div>
            ${sub.moderatorNote ? `<div class="vet-mod-existing"><strong>Review note:</strong> ${esc(sub.moderatorNote)}</div>` : ''}
            <div class="vet-actions">
              <input type="text" class="vet-mod-input" data-mod-note-for="${esc(sub.id)}" placeholder="Optional vetting note..." value="" />
              <div class="vet-btn-row">
                ${sub.status !== 'approved' ? `<button type="button" class="primary-btn sm" data-vet-action="approve" data-vet-id="${esc(sub.id)}">Approve</button>` : ''}
                ${sub.status !== 'rejected' ? `<button type="button" class="ghost-btn sm danger-btn" data-vet-action="reject" data-vet-id="${esc(sub.id)}">Reject</button>` : ''}
                <button type="button" class="ghost-btn sm" data-vet-action="delete" data-vet-id="${esc(sub.id)}">Delete</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  async function handleFile(file) {
    if (!file) return;
    try {
      const { dataUrl, width, height, bytes } = await compressImageFile(file);
      uploadedImageData = dataUrl;
      if (previewImg) previewImg.src = dataUrl;
      if (previewMeta) previewMeta.textContent = `${file.name} · ${width}×${height} · ${formatBytes(bytes)}`;
      if (previewWrap) previewWrap.hidden = false;
      if (dropzone) dropzone.classList.add('has-file');
      showToast('Screenshot ready to submit');
    } catch (err) {
      showToast(err.message);
    }
  }

  function clearUploadedImage() {
    uploadedImageData = '';
    if (fileInput) fileInput.value = '';
    if (previewImg) previewImg.removeAttribute('src');
    if (previewWrap) previewWrap.hidden = true;
    if (dropzone) dropzone.classList.remove('has-file');
  }

  // Wire subtab switches
  document.querySelectorAll('[data-community-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => setSubTab(btn.dataset.communitySubtab));
  });

  // Wire queue status filters
  document.querySelectorAll('[data-queue-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      queueFilter = btn.dataset.queueFilter;
      document.querySelectorAll('[data-queue-filter]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      loadQueue();
    });
  });

  // Wire dropzone & file picker
  fileInput?.addEventListener('change', () => handleFile(fileInput.files?.[0]));
  clearImgBtn?.addEventListener('click', clearUploadedImage);

  if (dropzone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    });
  }

  // Wire submit form
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('sub-title')?.value.trim(),
      app: document.getElementById('sub-app')?.value.trim(),
      category: document.getElementById('sub-category')?.value || 'Consumer',
      platform: document.getElementById('sub-platform')?.value || 'ios',
      screenType: document.getElementById('sub-screentype')?.value || 'Landing',
      theme: document.getElementById('sub-theme')?.value || 'dark',
      sourceUrl: document.getElementById('sub-source-url')?.value.trim() || '',
      imageUrl: document.getElementById('sub-image-url')?.value.trim() || '',
      imageData: uploadedImageData,
      tags: document.getElementById('sub-tags')?.value.trim() || '',
      notes: document.getElementById('sub-notes')?.value.trim() || '',
      submitterName: document.getElementById('sub-author')?.value.trim() || ''
    };

    if (!payload.imageData && !payload.imageUrl && !payload.sourceUrl) {
      showToast('Upload a screenshot or enter an image/source URL');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting…';
    }
    try {
      const res = await apiFetch('/api/submissions', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      updateCountsUI(res?.counts);
      form.reset();
      clearUploadedImage();
      showToast('Uploaded to vetting queue for review!');
      queueFilter = 'pending';
      document.querySelectorAll('[data-queue-filter]').forEach((b) => {
        b.classList.toggle('active', b.dataset.queueFilter === 'pending');
      });
      setSubTab('queue');
    } catch (err) {
      showToast(`Submit failed: ${err.message}`);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit for Vetting';
      }
    }
  });

  // Wire vetting queue actions
  queueContainer?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-vet-action]');
    if (!btn) return;
    const action = btn.dataset.vetAction;
    const id = btn.dataset.vetId;
    const noteEl = queueContainer.querySelector(`[data-mod-note-for="${CSS.escape(id)}"]`);
    const moderatorNote = noteEl?.value?.trim() || '';

    btn.disabled = true;
    const modHeaders = moderatorKey ? { 'x-moderator-key': moderatorKey } : {};
    try {
      if (action === 'delete') {
        const res = await apiFetch(`/api/submissions?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: modHeaders
        });
        updateCountsUI(res?.counts);
        showToast('Submission deleted');
      } else {
        const res = await apiFetch('/api/submissions', {
          method: 'POST',
          headers: modHeaders,
          body: JSON.stringify({ action, id, moderatorNote })
        });
        updateCountsUI(res?.counts);
        showToast(action === 'approve' ? 'Approved & published to Screens!' : 'Submission rejected');
        if (action === 'approve' && typeof onApproved === 'function') {
          await onApproved();
        }
      }
      await loadQueue();
    } catch (err) {
      showToast(err.message);
      btn.disabled = false;
    }
  });

  refreshCounts();
  return { loadQueue, refreshCounts, setSubTab };
}

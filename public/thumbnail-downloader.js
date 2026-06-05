document.addEventListener('DOMContentLoaded', () => {
  const thumbnailForm = document.getElementById('thumbnailForm');
  const urlInput = document.getElementById('urlInput');
  const pasteBtn = document.getElementById('pasteBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const btnLoader = document.getElementById('btnLoader');
  
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertClose = document.getElementById('alertClose');
  
  const skeletonLoader = document.getElementById('skeletonLoader');
  const resultCard = document.getElementById('resultCard');
  const videoTitle = document.getElementById('videoTitle');
  const sourceTag = document.getElementById('sourceTag');
  const thumbnailGrid = document.getElementById('thumbnailGrid');
  const faqItems = document.querySelectorAll('.faq-item');

  // Clipboard Paste Logic
  pasteBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          urlInput.value = text;
          showAlert('info', 'Link pasted successfully!');
          setTimeout(hideAlert, 2000);
        } else {
          showAlert('warning', 'Clipboard is empty.');
        }
      } else {
        showAlert('warning', 'Clipboard access not supported. Please paste manually.');
      }
    } catch (err) {
      showAlert('warning', 'Permission to access clipboard denied.');
    }
  });

  // Alert Helpers
  function showAlert(type, message) {
    const alertIconWrap = document.getElementById('alertIconWrap');
    alertBox.classList.remove('hidden');
    alertMessage.textContent = message;
    
    if (type === 'warning' || type === 'error') {
      alertBox.style.background = 'rgba(255, 23, 68, 0.1)';
      alertBox.style.borderColor = 'rgba(255, 23, 68, 0.25)';
      alertMessage.style.color = '#ff5252';
      const content = alertBox.querySelector('.alert-content');
      if (content) content.style.color = '#ff5252';
      if (alertIconWrap) {
        alertIconWrap.innerHTML = `<svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      }
    } else {
      alertBox.style.background = 'rgba(0, 230, 118, 0.1)';
      alertBox.style.borderColor = 'rgba(0, 230, 118, 0.25)';
      alertMessage.style.color = '#00e676';
      const content = alertBox.querySelector('.alert-content');
      if (content) content.style.color = '#00e676';
      if (alertIconWrap) {
        alertIconWrap.innerHTML = `<svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
      }
    }
  }

  function hideAlert() {
    alertBox.classList.add('hidden');
  }

  alertClose.addEventListener('click', hideAlert);

  // Extract YouTube ID
  function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  // Handle submit
  thumbnailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (!url) return;

    hideAlert();
    resultCard.classList.add('hidden');
    skeletonLoader.classList.remove('hidden');
    setLoadingState(true);

    const ytId = getYouTubeId(url);
    const isInstagram = url.toLowerCase().includes('instagram.com/');

    if (ytId) {
      // Resolve YouTube Local
      setTimeout(() => {
        renderYouTubeThumbnails(ytId);
        skeletonLoader.classList.add('hidden');
        setLoadingState(false);
      }, 500);
    } else if (isInstagram) {
      // Resolve Instagram API
      try {
        const response = await fetch('/api/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to fetch Instagram cover.');
        }
        renderInstagramThumbnail(data);
      } catch (err) {
        showAlert('error', err.message);
      } finally {
        skeletonLoader.classList.add('hidden');
        setLoadingState(false);
      }
    } else {
      showAlert('error', 'Invalid Link. Please provide a valid YouTube or Instagram URL.');
      skeletonLoader.classList.add('hidden');
      setLoadingState(false);
    }
  });

  function setLoadingState(isLoading) {
    if (isLoading) {
      downloadBtn.disabled = true;
      btnLoader.classList.remove('hidden');
      downloadBtn.querySelector('.btn-text').style.opacity = '0.3';
    } else {
      downloadBtn.disabled = false;
      btnLoader.classList.add('hidden');
      downloadBtn.querySelector('.btn-text').style.opacity = '1';
    }
  }

  function renderYouTubeThumbnails(id) {
    thumbnailGrid.innerHTML = '';
    videoTitle.textContent = `YouTube Video ID: ${id}`;
    sourceTag.textContent = 'Source: YouTube CDN';

    const sizes = [
      { name: 'HD Resolution (1080p/720p)', url: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`, fallback: `https://img.youtube.com/vi/${id}/hqdefault.jpg` },
      { name: 'Standard Quality (480p)', url: `https://img.youtube.com/vi/${id}/sddefault.jpg`, fallback: `https://img.youtube.com/vi/${id}/hqdefault.jpg` },
      { name: 'Medium Quality (360p)', url: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }
    ];

    sizes.forEach(size => {
      const card = document.createElement('div');
      card.className = 'media-card-item';
      
      const downloadProxyUrl = `/api/proxy?url=${encodeURIComponent(size.url)}&download=true&filename=youtube_${id}_thumb`;

      card.innerHTML = `
        <div class="media-preview-container rect-16-9">
          <img src="${size.url}" class="media-thumb" alt="${size.name}" onerror="this.onerror=null; this.src='${size.fallback || 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500'}';">
        </div>
        <div class="media-actions">
          <span style="font-size: 0.9rem; font-weight:600; text-align:center; color: var(--text-secondary);">${size.name}</span>
          <a href="${downloadProxyUrl}" class="btn-download-media" download>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Download Image</span>
          </a>
        </div>
      `;
      thumbnailGrid.appendChild(card);
    });

    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderInstagramThumbnail(data) {
    thumbnailGrid.innerHTML = '';
    const username = data.postInfo?.owner_username || 'creator';
    videoTitle.textContent = `@${username}'s Post Cover`;
    sourceTag.textContent = `Source: ${data.source || 'Instagram API'}`;

    const item = data.media[0];
    if (!item) {
      showAlert('error', 'No media found in the Instagram post.');
      return;
    }

    const imgUrl = item.thumbnail || item.url;
    const proxiedImg = `/api/proxy?url=${encodeURIComponent(imgUrl)}`;
    const downloadProxyUrl = `/api/proxy?url=${encodeURIComponent(imgUrl)}&download=true&filename=instagram_${username}_cover`;

    const card = document.createElement('div');
    card.className = 'media-card-item';
    card.style.maxWidth = '460px';
    card.style.margin = '0 auto';

    card.innerHTML = `
      <div class="media-preview-container rect-16-9">
        <img src="${proxiedImg}" class="media-thumb" alt="Instagram Cover" onerror="this.src='https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500';">
      </div>
      <div class="media-actions">
        <span style="font-size: 0.9rem; font-weight:600; text-align:center; color: var(--text-secondary);">Original Upload Resolution</span>
        <a href="${downloadProxyUrl}" class="btn-download-media" download>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>Download Cover</span>
        </a>
      </div>
    `;
    thumbnailGrid.appendChild(card);

    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // FAQ logic
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(faq => {
        faq.classList.remove('active');
        faq.querySelector('.faq-panel').style.maxHeight = null;
      });
      if (!isActive) {
        item.classList.add('active');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });
});

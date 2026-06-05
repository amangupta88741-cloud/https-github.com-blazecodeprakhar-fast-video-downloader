document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const tabBtns = document.querySelectorAll('.tab-btn');
  const downloadForm = document.getElementById('downloadForm');
  const urlInput = document.getElementById('urlInput');
  const pasteBtn = document.getElementById('pasteBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const btnLoader = document.getElementById('btnLoader');
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertClose = document.getElementById('alertClose');
  
  const skeletonLoader = document.getElementById('skeletonLoader');
  const resultCard = document.getElementById('resultCard');
  const creatorAvatarImg = document.getElementById('creatorAvatarImg');
  const creatorAvatarChar = document.getElementById('creatorAvatarChar');
  const creatorUsername = document.getElementById('creatorUsername');
  const sourceTag = document.getElementById('sourceTag');
  const simulationNotice = document.getElementById('simulationNotice');
  const simulationText = document.getElementById('simulationText');
  const mediaGrid = document.getElementById('mediaGrid');
  const captionWrapper = document.getElementById('captionWrapper');
  const captionText = document.getElementById('captionText');
  
  const faqItems = document.querySelectorAll('.faq-item');

  // Placeholders mapping for tabs
  const placeholders = {
    all: 'Paste Instagram post/reel link or YouTube Shorts link here...',
    video: 'Paste Instagram Video URL here...',
    reels: 'Paste Instagram Reel URL here...',
    photo: 'Paste Instagram Photo URL here...',
    stories: 'Paste Instagram Story or Highlight link here...',
    ytshorts: 'Paste YouTube Shorts link here...'
  };

  const titles = {
    all: 'Video & Photo Downloader',
    video: 'Instagram Video Downloader',
    reels: 'Instagram Reels Downloader',
    photo: 'Instagram Photo Downloader',
    stories: 'Instagram Stories Downloader',
    ytshorts: 'YouTube Shorts Downloader'
  };

  const subtitles = {
    all: 'Download high-quality Instagram media and YouTube Shorts in one click.',
    video: 'Download and save Instagram feed videos and IGTV clips in HD MP4 format.',
    reels: 'Download Instagram Reels videos fast, free, and in original high quality.',
    photo: 'Download Instagram posts photos, slides, and profile pictures instantly.',
    stories: 'Download public Instagram stories and highlights before they disappear.',
    ytshorts: 'Download YouTube Shorts videos in high quality MP4 format instantly.'
  };

  // Tab switching logic
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      tabBtns.forEach(b => b.classList.remove('active'));
      // Add active to current
      btn.classList.add('active');
      
      const type = btn.getAttribute('data-type');
      urlInput.placeholder = placeholders[type] || placeholders.all;
      
      // Animate text changes
      document.getElementById('main-title').textContent = titles[type] || titles.all;
      document.getElementById('main-subtitle').textContent = subtitles[type] || subtitles.all;
      
      urlInput.focus();
    });
  });

  // Auto-activate tab based on body data-page attribute (SEO subpages)
  const initialPage = document.body.getAttribute('data-page');
  if (initialPage) {
    const targetBtn = document.querySelector(`.tab-btn[data-type="${initialPage}"]`);
    if (targetBtn) {
      targetBtn.click();
    }
  }

  // Clipboard Paste logic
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
        showAlert('warning', 'Clipboard access not supported in this browser. Please paste manually using Ctrl+V.');
      }
    } catch (err) {
      console.warn('Clipboard read permission denied:', err);
      showAlert('warning', 'Permission to access clipboard denied. Please paste manually.');
    }
  });

  // Alert control helpers
  function showAlert(type, message) {
    const alertIconWrap = document.getElementById('alertIconWrap');
    alertBox.classList.remove('hidden');
    alertMessage.textContent = message;
    
    // Style adjustments based on type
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
      // Success/Info (e.g. Pasted successfully) -> Green Tick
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

  // Form submission / Download core logic
  downloadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    
    if (!url) {
      showAlert('error', 'Please enter a valid URL.');
      return;
    }

    const isYt = url.toLowerCase().includes('youtube.com/') || url.toLowerCase().includes('youtu.be/');
    const isIg = url.toLowerCase().includes('instagram.com/');

    // Basic Validation
    if (!isYt && !isIg) {
      showAlert('error', 'Invalid URL. Please enter a valid Instagram or YouTube Shorts link.');
      return;
    }

    // Reset UI state
    hideAlert();
    resultCard.classList.add('hidden');
    skeletonLoader.classList.remove('hidden');
    setLoadingState(true);

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to download media. Please verify the URL and try again.');
      }

      // Render Results
      renderResult(data, url);
    } catch (err) {
      console.error('Download error:', err);
      showAlert('error', err.message);
    } finally {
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

  // Render resolved media to cards
  function renderResult(data, originalUrl) {
    // Clear previous items
    mediaGrid.innerHTML = '';

    // Meta details
    const username = data.postInfo?.owner_username || 'creator';
    creatorUsername.textContent = `@${username}`;
    sourceTag.textContent = `Source: ${data.source || 'Scraper API'}`;

    // Profile picture DP display
    const avatarUrl = data.postInfo?.owner_avatar;
    if (avatarUrl) {
      // Proxy the avatar image through local server to bypass CORS blocks
      creatorAvatarImg.src = `/api/proxy?url=${encodeURIComponent(avatarUrl)}`;
      creatorAvatarImg.classList.remove('hidden');
      creatorAvatarChar.classList.add('hidden');
    } else {
      creatorAvatarImg.classList.add('hidden');
      creatorAvatarChar.classList.remove('hidden');
      creatorAvatarChar.textContent = username.substring(0, 2).toUpperCase();
    }

    // Simulation notice handling
    if (data.note) {
      simulationNotice.classList.remove('hidden');
      simulationText.textContent = data.note;
    } else {
      simulationNotice.classList.add('hidden');
    }

    // Caption handling
    const caption = data.postInfo?.caption || '';
    if (caption) {
      captionWrapper.classList.remove('hidden');
      captionText.textContent = caption;
    } else {
      captionWrapper.classList.add('hidden');
    }

    // Populate media items
    data.media.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'media-card-item';

      // Determine if vertical (Reels, Stories, YouTube Shorts)
      const activeTab = document.querySelector('.tab-btn.active')?.getAttribute('data-type');
      const isVertical = item.type === 'video' && (
        activeTab === 'reels' || 
        activeTab === 'stories' || 
        activeTab === 'ytshorts' ||
        originalUrl.includes('/reel/') || 
        originalUrl.includes('/reels/') || 
        originalUrl.includes('/stories/') || 
        originalUrl.includes('/shorts/') || 
        originalUrl.includes('youtube.com/shorts')
      );

      if (isVertical) {
        card.classList.add('vertical');
      }

      // Helper to clean video/audio title for safe filenames
      function sanitizeFilename(text) {
        if (!text) return '';
        return text
          .trim()
          .replace(/[^\w\s-]/g, '') // Keep alphanumeric, spaces, hyphens, underscores
          .replace(/\s+/g, '_')     // Replace spaces with underscores
          .substring(0, 60);        // Limit length
      }

      const captionTextVal = data.postInfo?.caption || '';
      const usernameVal = data.postInfo?.owner_username || '';
      let fileTitle = sanitizeFilename(captionTextVal);
      if (!fileTitle && usernameVal) {
        fileTitle = sanitizeFilename(`${usernameVal}_video`);
      }
      if (!fileTitle) {
        fileTitle = 'download';
      }

      // Stream download through proxy with download header and sanitized title filename
      const proxyDownloadUrl = `/api/proxy?url=${encodeURIComponent(item.url)}&download=true&filename=${encodeURIComponent(fileTitle)}`;
      const isVideo = item.type === 'video';

      // Proxy the thumbnail image to bypass CORS and hotlinking blocks
      const isYouTubeThumb = item.thumbnail && (item.thumbnail.includes('ytimg.com') || item.thumbnail.includes('youtube.com'));
      const proxiedThumbnail = isYouTubeThumb 
        ? item.thumbnail 
        : `/api/proxy?url=${encodeURIComponent(item.thumbnail || item.url)}`;

      card.innerHTML = `
        <div class="media-preview-container">
          <img src="${proxiedThumbnail}" class="media-thumb" alt="Media Preview" onerror="this.src='https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500';">
          ${isVideo ? `
            <div class="play-overlay">
              <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </div>
          ` : ''}
        </div>
        <div class="media-actions">
          <a href="${proxyDownloadUrl}" class="btn-download-media" download>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Download ${isVideo ? 'Video' : 'Photo'}</span>
          </a>
          ${isVideo ? `
            <a href="${proxyDownloadUrl}&audio=true" class="btn-download-media btn-audio" download>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
              <span>Download Audio Only</span>
            </a>
          ` : ''}
          <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="link-direct">Open Direct CDN URL</a>
        </div>
      `;

      mediaGrid.appendChild(card);
    });

    // Display result card
    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // FAQ Accordion logic
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');

    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all FAQs first for clean behavior
      faqItems.forEach(faq => {
        faq.classList.remove('active');
        faq.querySelector('.faq-panel').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        // Set dynamic height
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // Tool Categories filtering logic
  const categoryFilters = document.querySelectorAll('.filter-btn');
  const toolCards = document.querySelectorAll('.tool-showcase-card');

  categoryFilters.forEach(filterBtn => {
    filterBtn.addEventListener('click', () => {
      // Toggle active style
      categoryFilters.forEach(btn => btn.classList.remove('active'));
      filterBtn.classList.add('active');

      const filterVal = filterBtn.getAttribute('data-filter');

      toolCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (filterVal === 'all' || cardCat === filterVal) {
          card.style.display = 'block';
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.transition = 'opacity 0.3s ease';
            card.style.opacity = '1';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const mp3Form = document.getElementById('mp3Form');
  const mp3UploadForm = document.getElementById('mp3UploadForm');
  const tabLinkBtn = document.getElementById('tabLinkBtn');
  const tabUploadBtn = document.getElementById('tabUploadBtn');
  const videoFileInput = document.getElementById('videoFileInput');
  const fileInfoLabel = document.getElementById('fileInfoLabel');
  const uploadConvertBtn = document.getElementById('uploadConvertBtn');
  const uploadBtnLoader = document.getElementById('uploadBtnLoader');
  
  const urlInput = document.getElementById('urlInput');
  const pasteBtn = document.getElementById('pasteBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const btnLoader = document.getElementById('btnLoader');
  
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertClose = document.getElementById('alertClose');
  
  const skeletonLoader = document.getElementById('skeletonLoader');
  const resultCard = document.getElementById('resultCard');
  const creatorUsername = document.getElementById('creatorUsername');
  const sourceTag = document.getElementById('sourceTag');
  const mp3Grid = document.getElementById('mp3Grid');
  const faqItems = document.querySelectorAll('.faq-item');

  // Tab Switching logic
  tabLinkBtn.addEventListener('click', () => {
    tabLinkBtn.classList.add('active');
    tabUploadBtn.classList.remove('active');
    mp3Form.classList.remove('hidden');
    mp3Form.style.display = 'flex';
    mp3UploadForm.classList.add('hidden');
    mp3UploadForm.style.display = 'none';
    hideAlert();
  });

  tabUploadBtn.addEventListener('click', () => {
    tabUploadBtn.classList.add('active');
    tabLinkBtn.classList.remove('active');
    mp3Form.classList.add('hidden');
    mp3Form.style.display = 'none';
    mp3UploadForm.classList.remove('hidden');
    mp3UploadForm.style.display = 'flex';
    hideAlert();
  });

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

  // File Input Change listener
  videoFileInput.addEventListener('change', () => {
    const file = videoFileInput.files[0];
    if (file) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      if (file.size > 300 * 1024 * 1024) {
        showAlert('warning', `File is too large (${sizeMB} MB). Maximum size allowed is 300 MB.`);
        videoFileInput.value = '';
        fileInfoLabel.textContent = 'Choose video or drag & drop (Max 300MB)';
      } else {
        fileInfoLabel.textContent = `Selected: ${file.name} (${sizeMB} MB)`;
        hideAlert();
      }
    } else {
      fileInfoLabel.textContent = 'Choose video or drag & drop (Max 300MB)';
    }
  });

  // Drag and Drop Effects
  const uploadWrapper = videoFileInput.closest('.input-wrapper');
  if (uploadWrapper) {
    videoFileInput.addEventListener('dragenter', () => {
      uploadWrapper.style.borderColor = '#ff007f';
      uploadWrapper.style.background = 'rgba(255, 0, 127, 0.03)';
    });
    videoFileInput.addEventListener('dragleave', () => {
      uploadWrapper.style.borderColor = '';
      uploadWrapper.style.background = '';
    });
    videoFileInput.addEventListener('drop', () => {
      uploadWrapper.style.borderColor = '';
      uploadWrapper.style.background = '';
    });
  }

  // Upload Submit handler
  mp3UploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = videoFileInput.files[0];
    if (!file) {
      showAlert('warning', 'Please select a video file to convert.');
      return;
    }

    if (file.size > 300 * 1024 * 1024) {
      showAlert('warning', 'File exceeds the 300MB maximum size limit.');
      return;
    }

    hideAlert();
    resultCard.classList.add('hidden');
    setUploadLoadingState(true);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await fetch('/api/convert-upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        let errMsg = 'Failed to convert video file.';
        try {
          const errData = await response.json();
          errMsg = errData.error || errMsg;
        } catch (e) {}
        throw new Error(errMsg);
      }

      // Read response stream as blob and download it
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      const sanitized = cleanName.trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '_') || 'audio_track';

      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${sanitized}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      showAlert('success', 'Conversion complete! Your high-quality MP3 track download has started.');
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setUploadLoadingState(false);
    }
  });

  function setUploadLoadingState(isLoading) {
    if (isLoading) {
      uploadConvertBtn.disabled = true;
      uploadBtnLoader.classList.remove('hidden');
      uploadConvertBtn.querySelector('.btn-text').style.opacity = '0.3';
    } else {
      uploadConvertBtn.disabled = false;
      uploadBtnLoader.classList.add('hidden');
      uploadConvertBtn.querySelector('.btn-text').style.opacity = '1';
    }
  }

  // Form Submit (Link option)
  mp3Form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (!url) return;

    // Validate URL
    const isYt = url.toLowerCase().includes('youtube.com/') || url.toLowerCase().includes('youtu.be/');
    const isIg = url.toLowerCase().includes('instagram.com/');

    if (!isYt && !isIg) {
      showAlert('error', 'Invalid URL. Please enter a valid YouTube or Instagram link.');
      return;
    }

    hideAlert();
    resultCard.classList.add('hidden');
    skeletonLoader.classList.remove('hidden');
    setLoadingState(true);

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse video. Make sure it is public.');
      }
      renderMp3Result(data);
    } catch (err) {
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

  function renderMp3Result(data) {
    mp3Grid.innerHTML = '';
    const titleVal = data.postInfo?.caption || data.postInfo?.owner_username || 'audio_track';
    
    // Sanitize title for filename
    function sanitizeFilename(text) {
      if (!text) return 'track';
      return text
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 65);
    }
    const cleanTitle = sanitizeFilename(titleVal);

    creatorUsername.textContent = titleVal.substring(0, 60) + (titleVal.length > 60 ? '...' : '');
    sourceTag.textContent = `Source: ${data.source || 'Scraper Engine'}`;

    const videoItem = data.media.find(item => item.type === 'video');
    if (!videoItem) {
      showAlert('error', 'This post does not contain any video files to extract audio from.');
      return;
    }

    const downloadProxyUrl = `/api/proxy?url=${encodeURIComponent(videoItem.url)}&audio=true&download=true&filename=${encodeURIComponent(cleanTitle)}`;
    const isYouTubeThumb = videoItem.thumbnail && (videoItem.thumbnail.includes('ytimg.com') || videoItem.thumbnail.includes('youtube.com'));
    const proxiedThumbnail = isYouTubeThumb 
      ? videoItem.thumbnail 
      : `/api/proxy?url=${encodeURIComponent(videoItem.thumbnail || videoItem.url)}`;

    const card = document.createElement('div');
    card.className = 'media-card-item';

    card.innerHTML = `
      <div class="media-preview-container" style="aspect-ratio: 16/9;">
        <img src="${proxiedThumbnail}" class="media-thumb" alt="Preview" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500';">
        <div class="play-overlay">
          <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
        </div>
      </div>
      <div class="media-actions">
        <a href="${downloadProxyUrl}" class="btn-download-media btn-audio" download>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>Download MP3 Audio</span>
        </a>
      </div>
    `;
    mp3Grid.appendChild(card);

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

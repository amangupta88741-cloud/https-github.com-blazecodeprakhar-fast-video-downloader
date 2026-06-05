document.addEventListener('DOMContentLoaded', () => {
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');
  const compressorControls = document.getElementById('compressorControls');
  const qualityRange = document.getElementById('qualityRange');
  const qualityVal = document.getElementById('qualityVal');
  const formatSelect = document.getElementById('formatSelect');
  
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertClose = document.getElementById('alertClose');

  const resultCard = document.getElementById('resultCard');
  const fileName = document.getElementById('fileName');
  const reductionPercent = document.getElementById('reductionPercent');
  const reductionInfo = document.getElementById('reductionInfo');
  const originalSize = document.getElementById('originalSize');
  const compressedSize = document.getElementById('compressedSize');
  const originalPreview = document.getElementById('originalPreview');
  const compressedPreview = document.getElementById('compressedPreview');
  const downloadCompressedBtn = document.getElementById('downloadCompressedBtn');

  let activeImage = null;
  let activeFileType = '';
  let activeFileName = '';
  let activeFileSize = 0;
  let compressedBlob = null;

  // Alert helper
  function showAlert(type, msg) {
    alertBox.classList.remove('hidden');
    alertMessage.textContent = msg;
    if (type === 'error') {
      alertBox.style.background = 'rgba(255, 23, 68, 0.1)';
      alertBox.style.borderColor = 'rgba(255, 23, 68, 0.25)';
      alertMessage.style.color = '#ff5252';
    } else {
      alertBox.style.background = 'rgba(0, 230, 118, 0.1)';
      alertBox.style.borderColor = 'rgba(0, 230, 118, 0.25)';
      alertMessage.style.color = '#00e676';
    }
  }

  function hideAlert() {
    alertBox.classList.add('hidden');
  }

  alertClose.addEventListener('click', hideAlert);

  // Drag & Drop event listeners
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  });

  // Handle uploaded file
  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      showAlert('error', 'Unsupported file type. Please select a valid image (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showAlert('error', 'File is too large. Maximum size is 15MB.');
      return;
    }

    hideAlert();
    activeFileType = file.type;
    activeFileName = file.name;
    activeFileSize = file.size;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        activeImage = img;
        originalPreview.src = e.target.result;
        originalSize.textContent = formatBytes(activeFileSize);
        fileName.textContent = activeFileName;
        
        // Setup initial UI states
        compressorControls.classList.remove('hidden');
        resultCard.classList.remove('hidden');
        
        // Scroll to result card
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Trigger compression
        compressImage();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Quality range slide event
  qualityRange.addEventListener('input', (e) => {
    qualityVal.textContent = `${e.target.value}%`;
  });

  qualityRange.addEventListener('change', () => {
    if (activeImage) compressImage();
  });

  formatSelect.addEventListener('change', () => {
    if (activeImage) compressImage();
  });

  // Compression Core Logic
  function compressImage() {
    if (!activeImage) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Keep aspect ratio intact
    canvas.width = activeImage.naturalWidth;
    canvas.height = activeImage.naturalHeight;

    ctx.drawImage(activeImage, 0, 0, canvas.width, canvas.height);

    // Determine target format & quality
    let format = formatSelect.value;
    if (format === 'original') {
      format = activeFileType;
    }
    const quality = parseFloat(qualityRange.value) / 100;

    canvas.toBlob((blob) => {
      if (!blob) {
        showAlert('error', 'Compression failed.');
        return;
      }

      compressedBlob = blob;
      
      // Update preview and size
      const blobUrl = URL.createObjectURL(blob);
      compressedPreview.src = blobUrl;
      compressedSize.textContent = formatBytes(blob.size);

      // Calculations
      const diffBytes = activeFileSize - blob.size;
      const reduction = Math.max(0, Math.round((diffBytes / activeFileSize) * 100));

      reductionPercent.textContent = `-${reduction}%`;
      
      if (diffBytes > 0) {
        reductionInfo.textContent = `Saved ${formatBytes(diffBytes)} of space`;
        reductionPercent.parentNode.style.background = 'var(--success-gradient)';
      } else {
        reductionInfo.textContent = 'File size is equal/larger (increase quality slider or select alternative format)';
        reductionPercent.parentNode.style.background = 'var(--primary-gradient)';
      }
    }, format, quality);
  }

  // Trigger Download
  downloadCompressedBtn.addEventListener('click', () => {
    if (!compressedBlob) return;

    // Get proper file extension
    let format = formatSelect.value;
    if (format === 'original') {
      format = activeFileType;
    }
    const ext = format.split('/')[1] || 'jpg';
    const cleanBaseName = activeFileName.substring(0, activeFileName.lastIndexOf('.')) || activeFileName;
    const finalName = `${cleanBaseName}_optimized.${ext}`;

    const link = document.createElement('a');
    link.href = URL.createObjectURL(compressedBlob);
    link.download = finalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // Helper formatting bytes
  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
});

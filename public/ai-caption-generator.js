document.addEventListener('DOMContentLoaded', () => {
  const captionForm = document.getElementById('captionForm');
  const postDesc = document.getElementById('postDesc');
  const toneSelect = document.getElementById('toneSelect');
  const platformSelect = document.getElementById('platformSelect');
  const keywordsInput = document.getElementById('keywordsInput');
  const generateBtn = document.getElementById('generateBtn');
  const btnLoader = document.getElementById('btnLoader');
  
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertClose = document.getElementById('alertClose');

  const skeletonLoader = document.getElementById('skeletonLoader');
  const resultCard = document.getElementById('resultCard');
  const captionConfig = document.getElementById('captionConfig');
  const captionsResultsWrap = document.getElementById('captionsResultsWrap');

  // Alert control helpers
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

  // Form submit handler
  captionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const description = postDesc.value.trim();
    if (!description) return;

    hideAlert();
    resultCard.classList.add('hidden');
    skeletonLoader.classList.remove('hidden');
    setLoadingState(true);

    // Simulate AI Generation delay
    setTimeout(() => {
      generateCaptions(description);
      skeletonLoader.classList.add('hidden');
      setLoadingState(false);
    }, 1500);
  });

  function setLoadingState(isLoading) {
    if (isLoading) {
      generateBtn.disabled = true;
      btnLoader.classList.remove('hidden');
      generateBtn.querySelector('.btn-text').style.opacity = '0.3';
    } else {
      generateBtn.disabled = false;
      btnLoader.classList.add('hidden');
      generateBtn.querySelector('.btn-text').style.opacity = '1';
    }
  }

  // AI Generator algorithm
  function generateCaptions(desc) {
    captionsResultsWrap.innerHTML = '';
    const tone = toneSelect.value;
    const platform = platformSelect.value;
    const rawKeywords = keywordsInput.value.trim();

    // Parse keywords
    let keywords = rawKeywords
      ? rawKeywords.split(',').map(k => k.trim().toLowerCase())
      : desc.split(' ').filter(w => w.length > 4).map(w => w.replace(/[^\w]/g, '').toLowerCase());

    keywords = [...new Set(keywords)].slice(0, 8); // unique keywords up to 8

    // Update config description label
    const toneText = toneSelect.options[toneSelect.selectedIndex].text;
    const platformText = platformSelect.options[platformSelect.selectedIndex].text;
    captionConfig.textContent = `Tone: ${toneText} | Platform: ${platformText}`;

    // Generator elements based on tone
    const config = getGeneratorConfig(tone, platform, keywords, desc);

    // Generate 5 options
    for (let i = 0; i < 5; i++) {
      const optionText = buildOption(i + 1, config, desc, keywords, tone, platform);
      
      const card = document.createElement('div');
      card.className = 'caption-result-card';

      card.innerHTML = `
        <div class="caption-result-text" id="caption-text-${i}">${optionText}</div>
        <div class="caption-result-actions">
          <button class="btn-copy-caption" onclick="copyCaptionText(${i})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 15px; height: 15px;"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy</span>
          </button>
        </div>
      `;
      captionsResultsWrap.appendChild(card);
    }

    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Config mapping based on tone and platform
  function getGeneratorConfig(tone, platform, keywords, desc) {
    // Tones definitions
    const templates = {
      cool: {
        hooks: [
          "Just gonna leave this here...",
          "Vibe check: Passed. ✅",
          "Unbothered, moisturized, in my lane.",
          "Different breed.",
          "Low key obsessed with this."
        ],
        emojis: ["✨", "⚡", "🕶️", "🤫", "🥂", "👾", "👀", "💆‍♂️"],
        closings: ["Tag a friend who needs to see this.", "Click that save button.", "Thoughts?", "Rate this 1-10 👇"]
      },
      aesthetic: {
        hooks: [
          "Quiet moments like these...",
          "A little slice of heaven ✨",
          "Soft hours, peaceful energy.",
          "Romanticizing the details.",
          "Finding magic in the ordinary."
        ],
        emojis: ["🌿", "🌙", "🕯️", "☁️", "🐚", "🍵", "🤎", "🕊️"],
        closings: ["Wishing you a peaceful day ahead.", "Breathe in, breathe out.", "Save for your next mood board.", "Sending warm vibes."]
      },
      inspiring: {
        hooks: [
          "Remember why you started.",
          "Success isn't owned, it's leased.",
          "One day at a time, one step at a time.",
          "The biggest risk is not taking one.",
          "Your potential is limit-less."
        ],
        emojis: ["🔥", "💪", "🏆", "🎯", "🚀", "⏳", "🌅", "📈"],
        closings: ["Drop a 🔥 if you agree!", "Save this to read when you want to quit.", "Let's win today.", "Share this with someone who needs a reminder."]
      },
      witty: {
        hooks: [
          "My therapist told me to post this.",
          "I put the 'pro' in procrastinate.",
          "Reality called, so I hung up.",
          "Applying for a job as a professional sunset watcher.",
          "I have no idea what I'm doing, but I do it with style."
        ],
        emojis: ["💡", "🤡", "🧐", "🧠", "💅", "🤷‍♂️", "🍿", "🍕"],
        closings: ["Follow for more highly intellectual content.", "Tell me I'm funny in the comments.", "Save this before it gets deleted.", "What could go wrong?"]
      },
      hype: {
        hooks: [
          "WE ARE LIVE! 🔥",
          "Stop scrolling! You need to see this right now!",
          "ABSOLUTE GAME CHANGER! 🚀",
          "Not your average content.",
          "THIS IS YOUR SIGN!"
        ],
        emojis: ["🚨", "🔥", "📣", "💯", "🤯", "🚀", "⚡", "💥"],
        closings: ["LET'S GO! Drop a comment 👇", "Share this with 3 friends right now!", "Hit that follow button immediately!", "Save this post, don't miss out!"]
      },
      professional: {
        hooks: [
          "Here is a quick breakdown...",
          "Key takeaways from today's session.",
          "Efficiency is doing things right.",
          "Navigating the landscape of innovation.",
          "Let's talk about strategies that scale."
        ],
        emojis: ["💼", "📊", "🎯", "🧠", "💡", "📈", "🤝", "🤝"],
        closings: ["What are your thoughts on this approach?", "Let's connect in the comments.", "Save this resource for your next team review.", "Subscribe for weekly insights."]
      }
    };

    return templates[tone] || templates.cool;
  }

  // Option Builder
  function buildOption(index, config, desc, keywords, tone, platform) {
    const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const hook = randomItem(config.hooks);
    const emoji1 = randomItem(config.emojis);
    const emoji2 = randomItem(config.emojis);
    const closing = randomItem(config.closings);

    // Make hashtags
    let hashtags = keywords.map(k => `#${k.replace(/\s+/g, '')}`).join(' ');
    if (hashtags.length < 5) {
      const genericTags = {
        instagram: ["#reels", "#explorepage", "#instagood", "#trending", "#viral"],
        tiktok: ["#fyp", "#foryoupage", "#trending", "#viralvideo", "#xyzbca"],
        youtube: ["#shorts", "#youtube", "#ytshorts", "#subscribe", "#video"],
        twitter: ["#trending", "#breaking", "#X", "#community"]
      };
      hashtags += " " + (genericTags[platform] || genericTags.instagram).slice(0, 3).join(' ');
    }

    // Build specific styles based on index
    if (index === 1) {
      // Style 1: Direct Hook + Emojis + Short Summary
      return `${emoji1} ${hook}\n\n${desc}\n\n${closing}\n\n${hashtags}`;
    } else if (index === 2) {
      // Style 2: Minimalist, clean description and tags
      return `${desc} ${emoji2}\n\n${hashtags}`;
    } else if (index === 3) {
      // Style 3: Bullet points / Key details
      const points = desc.split(',').map(p => p.trim()).filter(p => p.length > 0);
      let list = "";
      if (points.length > 1) {
        list = points.map(p => `📍 ${p.charAt(0).toUpperCase() + p.slice(1)}`).join('\n');
      } else {
        list = `✨ Hook: ${hook}\n⚡ Vibe: ${desc}`;
      }
      return `${emoji1} ${hook}\n\n${list}\n\n${closing}\n\n${hashtags}`;
    } else if (index === 4) {
      // Style 4: Engaging Question + Description
      const question = tone === 'witty' ? "Is this legal?" : "Who can relate to this?";
      return `❓ ${question}\n\n${desc} ${emoji1}\n\n${closing}\n\n${hashtags}`;
    } else {
      // Style 5: Hype short line + Hashtags only (highly visual)
      return `${emoji1} ${hook} ${emoji2}\n\n${hashtags}`;
    }
  }

  // Expose copy helper to global window context
  window.copyCaptionText = (id) => {
    const textEl = document.getElementById(`caption-text-${id}`);
    if (!textEl) return;

    const textToCopy = textEl.innerText;
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        showAlert('success', 'Caption copied to clipboard!');
        setTimeout(hideAlert, 2000);
      })
      .catch(() => {
        showAlert('error', 'Failed to copy to clipboard.');
      });
  };
});

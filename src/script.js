/**
 * Azure AI Language Services — Frontend Controller & State Machine
 * Handles interactive envelope folding, wax stamping, AI laser scanning,
 * and Fetch API requests to our Flask backend endpoints.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM References
  const deskStage = document.getElementById('deskStage');
  const textarea = document.getElementById('reviewInput');
  const charCount = document.getElementById('charCount');
  const errorBox = document.getElementById('errorBox');
  const memoDate = document.getElementById('memoDate');
  const telemetryOverlay = document.getElementById('telemetryOverlay');
  const waxSealInner = document.getElementById('waxSealInner');

  const stepPill1 = document.getElementById('stepPill1');
  const stepPill2 = document.getElementById('stepPill2');
  const stepPill3 = document.getElementById('stepPill3');

  const resultsSheet = document.getElementById('resultsSheet');
  const stampBadge = document.getElementById('stampBadge');
  const outputBox = document.getElementById('outputBox');
  const outputLabel = document.getElementById('outputLabel');
  const entitiesBlock = document.getElementById('entitiesBlock');
  const entityList = document.getElementById('entityList');
  const resetBtn = document.getElementById('resetBtn');

  // Buttons
  const btnDetectLang = document.getElementById('btnDetectLang');
  const btnRedactPii = document.getElementById('btnRedactPii');
  const btnSummarize = document.getElementById('btnSummarize');
  const btnAnalyzeReview = document.getElementById('btnAnalyzeReview');

  // Set formatted today date on memo header
  if (memoDate) {
    memoDate.textContent = `DATE: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}`;
  }

  let currentAppState = 'open';
  let telemetryInterval = null;

  function setAppState(state) {
    currentAppState = state;
    deskStage.className = 'desk-stage state-' + state;
    if (state === 'scanning') deskStage.classList.add('scanning-active');
    else deskStage.classList.remove('scanning-active');

    if (stepPill1) stepPill1.classList.toggle('active', state === 'open' || state === 'sealing');
    if (stepPill2) stepPill2.classList.toggle('active', state === 'scanning');
    if (stepPill3) stepPill3.classList.toggle('active', state === 'results');

    if (state === 'open') {
      textarea.disabled = false;
      errorBox.style.display = 'none';
      setTimeout(() => textarea.focus(), 200);
    } else {
      textarea.disabled = true;
    }
  }

  // Character Counter
  textarea.addEventListener('input', () => {
    const len = textarea.value.length;
    charCount.textContent = `${len.toLocaleString()} / 5,000 characters`;
    charCount.style.color = len > 5000 ? 'var(--neg)' : 'var(--ink-soft)';
  });

  // Sound Feedback Generator (Web Audio API)
  function playSound(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'seal') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.16);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
      } else if (type === 'stamp') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.22);
        gain.gain.setValueAtTime(0.45, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      }
    } catch (e) {
      // Audio context blocked or unsupported
    }
  }

  // Action Handlers
  btnDetectLang.addEventListener('click', () => runOperation('detect-language', '🌐', [
    "> [ ANALYZING TEXT ENCODING & LEXICON... ]",
    "> [ MATCHING ISO-639-1 LANGUAGE MODELS... ]",
    "> [ CALCULATING CONFIDENCE SCORES... ]"
  ]));

  btnRedactPii.addEventListener('click', () => runOperation('redact-pii', '🔒', [
    "> [ SCANNING FOR PERSONAL IDENTIFIERS... ]",
    "> [ REDACTING NAMES, PHONES & EMAILS... ]",
    "> [ ENCRYPTING SENSITIVE TOKENS... ]"
  ]));

  btnSummarize.addEventListener('click', () => runOperation('summarize', '📝', [
    "> [ EXTRACTING KEY SALIENT SENTENCES... ]",
    "> [ GENERATING ABSTRACTIVE SUMMARY... ]",
    "> [ CONDENSING DOCUMENT STRUCTURE... ]"
  ]));

  btnAnalyzeReview.addEventListener('click', () => runOperation('analyze', '⭐', [
    "> [ SCANNING SENTIMENT POLARITY... ]",
    "> [ EXTRACTING KEY PHRASES & ADJECTIVES... ]",
    "> [ IDENTIFYING NAMED ENTITIES... ]"
  ]));

  async function runOperation(endpoint, icon, telemetryLogs) {
    const text = textarea.value.trim();
    errorBox.style.display = 'none';

    if (!text) {
      showError("Please enter some text or paste an article before running Azure AI analysis.");
      return;
    }
    if (text.length > 5000) {
      showError("Keep text under 5,000 characters for optimal processing speed.");
      return;
    }

    waxSealInner.textContent = icon;

    // Phase 1: Fold & Seal Envelope
    setAppState('sealing');
    setTimeout(() => playSound('seal'), 450);

    // Phase 2: Start Laser Scan
    setTimeout(() => {
      setAppState('scanning');
      startTelemetry(telemetryLogs);
    }, 800);

    // Phase 3: Fetch API Call to Flask Backend
    const minScanTime = new Promise(resolve => setTimeout(resolve, 2200));
    let responseData = null;

    try {
      // Try /api/${endpoint} first (Azure Static Web Apps & Azure Functions convention)
      let fetchPromise = fetch(`/api/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      }).then(async res => {
        // If /api/... returns 404 or 405 (e.g. running directly on basic local Flask without prefix), fallback to /${endpoint}
        if (res.status === 404 || res.status === 405) {
          const fallbackRes = await fetch(`/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
          });
          if (!fallbackRes.ok) {
            const errBody = await fallbackRes.json().catch(() => ({}));
            throw new Error(errBody.error || `Server responded with status ${fallbackRes.status}`);
          }
          return fallbackRes.json();
        }
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || `Server responded with status ${res.status}`);
        }
        return res.json();
      });

      const [data] = await Promise.all([fetchPromise, minScanTime]);
      responseData = data;
    } catch (err) {
      console.error("Backend request error:", err);
      // If server is not running or network fails, show clear UI error
      stopTelemetry();
      setAppState('open');
      showError(`API Request Failed: ${err.message}. Ensure Python Flask server (api/app.py) is running.`);
      return;
    }

    stopTelemetry();
    renderOutput(endpoint, text, responseData);
    setAppState('results');
    setTimeout(() => playSound('stamp'), 300);
  }

  function startTelemetry(logs) {
    let index = 0;
    telemetryOverlay.textContent = logs[0];
    if (telemetryInterval) clearInterval(telemetryInterval);
    telemetryInterval = setInterval(() => {
      index = (index + 1) % logs.length;
      telemetryOverlay.textContent = logs[index];
    }, 650);
  }

  function stopTelemetry() {
    if (telemetryInterval) clearInterval(telemetryInterval);
  }

  function renderOutput(endpoint, originalText, data) {
    outputBox.className = 'output-box';
    entitiesBlock.style.display = 'none';

    if (endpoint === 'detect-language') {
      stampBadge.textContent = "LANGUAGE";
      stampBadge.className = "stamp-badge positive";
      outputLabel.textContent = "Language Detection Result";
      outputBox.textContent = data.formattedOutput || `Language: ${data.language}\n\nConfidence: ${Math.round((data.confidenceScore||1)*100)}%`;
    } 
    else if (endpoint === 'redact-pii') {
      stampBadge.textContent = "REDACTED";
      stampBadge.className = "stamp-badge negative";
      outputLabel.textContent = "Redacted Output (Sensitive PII Protected)";
      outputBox.classList.add('pii-mode');
      outputBox.textContent = data.redactedText || originalText;

      if (data.entitiesDetected && data.entitiesDetected.length) {
        entitiesBlock.style.display = 'block';
        entityList.innerHTML = data.entitiesDetected.map(cat => `
          <span class="entity-chip">${cat} <span class="cat">PII Type</span></span>
        `).join('');
      }
    } 
    else if (endpoint === 'summarize') {
      stampBadge.textContent = "SUMMARY";
      stampBadge.className = "stamp-badge positive";
      outputLabel.textContent = "Abstractive / Extractive Summary";
      outputBox.classList.add('summary-mode');
      outputBox.textContent = data.summary || "No summary generated.";
    } 
    else if (endpoint === 'analyze') {
      const sentiment = data.sentiment || 'neutral';
      stampBadge.textContent = sentiment.toUpperCase();
      stampBadge.className = 'stamp-badge ' + sentiment.toLowerCase();
      outputLabel.textContent = "Review Sentiment & Key Phrase Analysis";
      outputBox.classList.add('review-mode');
      outputBox.innerHTML = highlightPhrases(originalText, data.keyPhrases || []);

      if (data.entities && data.entities.length) {
        entitiesBlock.style.display = 'block';
        entityList.innerHTML = data.entities.map(e => `
          <span class="entity-chip">${escapeHtml(e.text)} <span class="cat">${escapeHtml(e.category)}</span></span>
        `).join('');
      }
    }

    resultsSheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function highlightPhrases(text, phrases) {
    if (!phrases || !phrases.length) return escapeHtml(text);
    const sorted = [...phrases].sort((a, b) => b.length - a.length);
    const safe = escapeHtml(text);
    const pattern = new RegExp(`(${sorted.map(p => escapeHtml(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    return safe.replace(pattern, '<mark>$1</mark>');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
    textarea.focus();
  }

  resetBtn.addEventListener('click', () => {
    setAppState('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

(function () {
  'use strict';

  const FEATURES = {
    library: {
      title: '🎬 Smart Media Library & IMDb Messy File Detection',
      desc: 'Drop movies, TV episodes, and music named almost anything—LootStream automatically strips release junk, matches IMDb titles accurately, caches posters and synopses, and organizes seasons cleanly.',
      bullets: [
        '🧠 Messy File Detection cleans codecs, resolution tags, release groups, and malformed titles before querying the IMDb API.',
        '📺 Multi-episode TV show grouping with Continue Watching, Next Episode up-next queuing, and resume timestamps.',
        '💬 Multi-track .srt / .vtt subtitles with live timing offset and audio track switching.',
        '🎵 Integrated music library streaming with album art and background playback.'
      ],
      pills: ['IMDb API', 'Messy Title Cleaner', '.SRT / .VTT Sync', 'Resume Sync'],
      demoTitle: 'Messy Filename Match Pipeline',
      demoText: 'Input : [HorribleRips].The.Matrix.1999.1080p.BluRay.x264-XYZ.mkv\nClean : "The Matrix" (Year: 1999)\nMatch : tt0133093 • The Matrix (1999) • 8.7★ IMDb\nStatus: Poster, plot, runtime & Live TV genre tags synced.'
    },
    livetv: {
      title: '📺 Auto-Generated 24/7 Live TV Channels',
      desc: 'Zero manual channel setup required. Your LootStream host automatically builds themed 24/7 broadcast channels from your library genres and decades with a continuous synchronized EPG schedule.',
      bullets: [
        '⚡ Automatic Channel Builder organizes Sci-Fi, Action, Comedy, Horror, Classics, and Anime marathons instantly.',
        '📅 Continuous 24/7 electronic program guide (EPG) synced to wall-clock time across phone, TV, and browser.',
        '🔄 Always-live tune-in feel: join in-progress programs or browse what is up next on every channel.',
        '📡 Works across Android mobile, Android TV, Roku, and the Web Theater.'
      ],
      pills: ['Zero-Click Channels', 'Continuous EPG', 'Roku + Android TV', 'Multi-Device Sync'],
      demoTitle: 'Automatic Live Channel Schedule',
      demoText: 'CH 101 • SCI-FI OVERDRIVE   [LIVE] Blade Runner 2049  ->  Next: Dune\nCH 102 • 90s ACTION CLASSICS [LIVE] Die Hard (1988)    ->  Next: Speed\nCH 103 • COMEDY VAULT        [LIVE] Superbad           ->  Next: Hot Fuzz\nStatus: Built automatically on library scan (no manual button needed).'
    },
    arcade: {
      title: '🕹️ Retro Arcade, Auto Game Sync & TV QR Phone Controller',
      desc: 'Play retro NES & SNES classics directly through LootStream on your phone, PC, Android TV, or Roku—with automatic cloud save synchronization and instant QR phone gamepads for big-screen TV play.',
      bullets: [
        '☁️ Automatic Game Sync keeps SRAM/state saves synchronized seamlessly across your phone, Android TV, and host PC.',
        '📱 QR On-Screen Controller: scan the QR code shown on Android TV or Roku to open a responsive touchscreen controller right on your phone while the game renders on the TV.',
        '📺 Native retro game streaming support for both Android TV and Roku channels.',
        '🎮 Low-latency input bridge over your local network with portrait and landscape gamepad layouts.'
      ],
      pills: ['Auto Save Sync', 'TV QR Controller', 'Android TV + Roku', 'Low-Latency Bridge'],
      demoTitle: 'TV + Phone QR Controller Flow',
      demoText: '1. Pick any ROM on Android TV or Roku\n2. TV displays live session QR code + big-screen game viewport\n3. Scan QR with phone camera -> instant zero-install controller opens\n4. Saves auto-sync back to host when you pause or switch devices.'
    },
    reliability: {
      title: '🛰️ Reliable Host Discovery, Hardware Transcoding & Tailscale',
      desc: 'LootStream v2.1.0 is engineered for rock-solid host connections without manual IP juggling, paired with GPU-accelerated transcoding for smooth playback on any screen.',
      bullets: [
        '🔍 Multi-layer auto-discovery: UDP port 8766 broadcast, /24 subnet sweep fallback, and automatic DHCP IP change recovery.',
        '🌐 Tailscale remote support lets you stream your entire home library securely from anywhere.',
        '⚡ Intel Quick Sync (QSV / VA-API) and AMD AMF hardware transcoding keep CPU usage low on Windows and Linux.',
        '🔧 Built-in host diagnostics and instant one-click installer packages for Windows and Linux.'
      ],
      pills: ['UDP :8766 + /24 Fallback', 'DHCP Self-Healing', 'Intel QSV / AMD AMF', 'Tailscale Ready'],
      demoTitle: 'Host Connection Failover Stack',
      demoText: '[1] Cached Host Ping (<300ms) -> Connected or invalidated\n[2] UDP Broadcast :8766       -> Discovers LootStream Host on LAN\n[3] Subnet /24 Probe Fallback -> Finds host even when multicast drops\n[4] Tailscale Mesh IP         -> Direct remote stream on port 8765'
    }
  };

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i++;
    }
    return `${val.toFixed(val >= 10 || i === 0 ? 1 : 2)} ${units[i]}`;
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    try {
      return new Date(isoStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (_) {
      return '';
    }
  }

  function renderFeatureTab(key) {
    const stage = document.getElementById('feature-stage');
    const data = FEATURES[key] || FEATURES.library;
    if (!stage) return;

    stage.innerHTML = `
      <div class="feature-stage-copy">
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <ul class="feature-bullets">
          ${data.bullets.map(b => `<li><span>${b}</span></li>`).join('')}
        </ul>
      </div>
      <div class="feature-spec-box">
        <div class="spec-pill-row">
          ${data.pills.map(p => `<span class="spec-pill">${p}</span>`).join('')}
        </div>
        <strong style="font-size: 13px; color: var(--text);">${data.demoTitle}</strong>
        <pre class="spec-demo-box">${data.demoText}</pre>
      </div>
    `;
  }

  async function hydrateReleases() {
    try {
      const resp = await fetch('https://api.github.com/repos/BIGBKOG/LootStream/releases?per_page=10', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const releases = await resp.json();
      if (!Array.isArray(releases) || releases.length === 0) throw new Error('Empty releases');

      const assets = [];
      releases.forEach(rel => {
        if (rel.draft || !Array.isArray(rel.assets)) return;
        rel.assets.forEach(a => {
          if (!assets.some(x => x.name === a.name)) {
            assets.push({
              name: a.name,
              size: a.size,
              url: a.browser_download_url,
              tag: rel.tag_name,
              date: formatDate(rel.published_at)
            });
          }
        });
      });

      const pick = (rx) => assets.find(a => rx.test(a.name));
      const apk = pick(/\.apk$/i);
      const exe = pick(/\.exe$/i);
      const deb = pick(/\.deb$/i);
      const run = pick(/\.run$/i);
      const zip = pick(/roku.*\.zip$/i) || pick(/\.zip$/i);

      const tagged = releases.find(r => !r.draft && /^v?\d+\.\d+/i.test(r.tag_name || ''));
      const rolling = releases.find(r => !r.draft && r.tag_name === 'host-latest');

      const tagEl = document.getElementById('hero-latest-tag');
      const updatedEl = document.getElementById('hero-latest-updated');
      if (tagEl) tagEl.textContent = tagged?.tag_name || rolling?.tag_name || 'v2.1.0';
      if (updatedEl) updatedEl.textContent = formatDate((tagged || rolling || releases[0])?.published_at) || 'Ready';

      if (apk) {
        const btn = document.getElementById('dl-android-apk');
        const meta = document.getElementById('meta-android-apk');
        if (btn) btn.href = apk.url;
        if (meta) meta.textContent = `${apk.name} • ${apk.tag}${apk.size ? ` (${formatBytes(apk.size)})` : ''}`;
      }
      if (exe) {
        const btn = document.getElementById('dl-windows-exe');
        const meta = document.getElementById('meta-windows-exe');
        if (btn) btn.href = exe.url;
        if (meta) meta.textContent = `${exe.name} • ${exe.tag}${exe.size ? ` (${formatBytes(exe.size)})` : ''}`;
      }
      if (deb) {
        const btn = document.getElementById('dl-linux-deb');
        const meta = document.getElementById('meta-linux-deb');
        if (btn) btn.href = deb.url;
        if (meta) meta.textContent = `${deb.name} • ${deb.tag}${deb.size ? ` (${formatBytes(deb.size)})` : ''}`;
      }
      if (run) {
        const btn = document.getElementById('dl-linux-run');
        if (btn) btn.href = run.url;
      }
      if (zip) {
        const btn = document.getElementById('dl-roku-zip');
        const meta = document.getElementById('meta-roku-zip');
        if (btn) btn.href = zip.url;
        if (meta) meta.textContent = `${zip.name} • ${zip.tag}${zip.size ? ` (${formatBytes(zip.size)})` : ''}`;
      }
    } catch (_) {
      const updatedEl = document.getElementById('hero-latest-updated');
      if (updatedEl) updatedEl.textContent = 'v2.1.0 Ready';
    }
  }

  function setupDrawersAndCopy() {
    document.querySelectorAll('[data-toggle-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-drawer');
        const target = document.getElementById(id);
        if (!target) return;
        target.classList.toggle('open');
      });
    });

    document.querySelectorAll('[data-copy-text]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const txt = btn.getAttribute('data-copy-text');
        if (!txt) return;
        try {
          await navigator.clipboard.writeText(txt);
          const original = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(() => {
            btn.textContent = original;
          }, 1800);
        } catch (_) {}
      });
    });
  }

  function setupLocalTheaterLauncher() {
    const form = document.getElementById('ls-connect-form');
    const hostInput = document.getElementById('ls-host-input');
    const portInput = document.getElementById('ls-port-input');
    const httpsCheck = document.getElementById('ls-https-toggle');
    const feedback = document.getElementById('ls-connect-feedback');
    const recentRow = document.getElementById('recent-hosts-row');

    if (!form || !hostInput) return;

    const loadRecent = () => {
      try {
        return JSON.parse(localStorage.getItem('lootstream_recent_hosts') || '[]');
      } catch (_) {
        return [];
      }
    };

    const renderRecent = () => {
      if (!recentRow) return;
      const recents = loadRecent();
      if (recents.length === 0) {
        recentRow.innerHTML = '';
        return;
      }
      recentRow.innerHTML = recents.map(h => `
        <button type="button" class="recent-host-chip" data-host="${h}">⚡ ${h}</button>
      `).join('');
      recentRow.querySelectorAll('.recent-host-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          hostInput.value = chip.getAttribute('data-host') || '';
        });
      });
    };

    const saved = localStorage.getItem('lootstream_last_host') || '';
    if (saved) hostInput.value = saved;
    renderRecent();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let raw = (hostInput.value || '').trim();
      const port = (portInput?.value || '8765').trim() || '8765';
      const proto = httpsCheck?.checked ? 'https' : 'http';

      if (!raw) {
        if (feedback) feedback.textContent = 'Enter your host LAN IP (e.g. 192.168.1.50) or Tailscale IP (100.x.x.x).';
        return;
      }

      localStorage.setItem('lootstream_last_host', raw);
      const recents = [raw, ...loadRecent().filter(x => x !== raw)].slice(0, 4);
      localStorage.setItem('lootstream_recent_hosts', JSON.stringify(recents));
      renderRecent();

      if (!/^https?:\/\//i.test(raw)) {
        raw = `${proto}://${raw}`;
      }

      try {
        const parsed = new URL(raw);
        if (!parsed.port) parsed.port = port;
        window.open(parsed.toString(), '_blank', 'noopener');
        if (feedback) feedback.textContent = `Launching LootStream Web Theater at ${parsed.toString()}...`;
      } catch (_) {
        if (feedback) feedback.textContent = 'Invalid host address format.';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderFeatureTab('library');

    document.querySelectorAll('.feature-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.feature-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFeatureTab(btn.getAttribute('data-feature'));
      });
    });

    setupDrawersAndCopy();
    setupLocalTheaterLauncher();
    hydrateReleases();
  });
})();

(function () {
  'use strict';

  const SPOTLIGHT_DATA = {
    lootdrop: [
      {
        icon: '📡',
        title: 'Live Freebie & DLC Radar',
        desc: 'Tracks 100% free giveaways across Steam, Epic Games, GOG, PlayStation, Xbox, itch.io, and Mobile with instant expiration countdowns.'
      },
      {
        icon: '🧩',
        title: 'Steam Library & DLC Scanner',
        desc: 'Links your public Steam 64 ID or vanity URL to surface missing DLC discounts, fan favorites, and free expansion drops for owned games.'
      },
      {
        icon: '🏆',
        title: 'Weekly 3×3 Backlog Challenge',
        desc: 'Beat backlog goals on a weekly 3×3 bingo board to unlock trophies and exclusive OLED neon themes.'
      },
      {
        icon: '🎨',
        title: '23 Accent Themes & OLED Mode',
        desc: 'Switch between Cyber Cyan, Emerald Matrix, Neon Vampire, Deep AMOLED Black, Soft Light, and earned challenge themes.'
      },
      {
        icon: '⭐',
        title: 'Community Reviews & R2 Sync',
        desc: 'Read and publish moderated game or app reviews backed by Cloudflare R2 storage with helpful voting.'
      },
      {
        icon: '🌐',
        title: 'Multilingual & JSON Backup',
        desc: 'Full English, Spanish, and French interface with portable vault JSON export/import across Web and Android.'
      }
    ],
    lootstream: [
      {
        icon: '🎬',
        title: 'IMDb Messy File Matcher',
        desc: 'Drop files named almost anything—Messy File Detection cleans release tags, matches IMDb metadata, and pulls posters & genres automatically.'
      },
      {
        icon: '📺',
        title: 'Auto-Generated 24/7 Live TV',
        desc: 'Genre and decade live channels are built automatically from your library with a continuous EPG schedule—no manual channel creation.'
      },
      {
        icon: '🎮',
        title: 'Game Sync & QR TV Controller',
        desc: 'Automatic cloud-style save sync across phone, PC, and TV—plus scan the TV/Roku QR code to turn your phone into an instant controller.'
      },
      {
        icon: '⚡',
        title: 'QSV & AMF Hardware Transcoding',
        desc: 'Linux and Windows hosts offload video transcoding to Intel Quick Sync / VA-API or AMD AMF for smooth Roku and mobile playback.'
      },
      {
        icon: '🛰️',
        title: 'Reliable Auto-Discovery & Tailscale',
        desc: 'UDP port 8766 broadcast, /24 subnet sweep fallback, DHCP self-healing, and Tailscale remote IP support keep connections rock-solid.'
      },
      {
        icon: '📱',
        title: 'Five-Platform Coverage (v2.1.0)',
        desc: 'Stream across Android phones/tablets, Android TV, Windows 10/11, Linux (Debian/Ubuntu/AppImage-free .run), and Roku devices.'
      }
    ]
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

  function renderSpotlight(mode) {
    const grid = document.getElementById('spotlight-grid');
    if (!grid) return;
    const items = SPOTLIGHT_DATA[mode] || SPOTLIGHT_DATA.lootdrop;
    grid.innerHTML = items.map(item => `
      <article class="spotlight-card">
        <div class="spotlight-icon" aria-hidden="true">${item.icon}</div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>
    `).join('');
  }

  function renderAssetRows(containerId, rows) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = rows.map(row => `
      <a class="asset-row" href="${row.url}" target="_blank" rel="noopener">
        <div class="asset-info">
          <span class="asset-name">${row.label}</span>
          <span class="asset-meta">${row.meta}</span>
        </div>
        <span class="btn btn-sm btn-outline">${row.cta || 'Download'}</span>
      </a>
    `).join('');
  }

  async function hydrateLootDropRelease() {
    const fallbackRows = [
      {
        label: '📦 Lootdrop-V4.3.0.apk (Android)',
        meta: 'GitHub Releases • V4.3.0 (Build 55)',
        url: 'https://github.com/BIGBKOG/LootDrop/releases/download/V4.3.0/Lootdrop-V4.3.0.apk',
        cta: 'APK'
      },
      {
        label: '🌐 LootDrop Web Edition (Hosted)',
        meta: 'Zero-install browser app • EN / ES / FR',
        url: './lootdrop/index.html',
        cta: 'Launch'
      }
    ];

    try {
      const resp = await fetch('https://api.github.com/repos/BIGBKOG/LootDrop/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const rel = await resp.json();
      const tag = rel.tag_name || 'V4.3.0';
      const pub = formatDate(rel.published_at);
      const apkAsset = Array.isArray(rel.assets)
        ? rel.assets.find(a => /\.apk$/i.test(a.name)) || rel.assets[0]
        : null;

      const versionEl = document.getElementById('ld-release-tag');
      const dateEl = document.getElementById('ld-release-date');
      const apkBtn = document.getElementById('ld-apk-btn');

      if (versionEl) versionEl.textContent = `${tag} Latest`;
      if (dateEl) dateEl.textContent = pub ? `Published ${pub}` : 'Verified GitHub Release';
      if (apkBtn && apkAsset?.browser_download_url) {
        apkBtn.href = apkAsset.browser_download_url;
      }

      const rows = [];
      if (Array.isArray(rel.assets)) {
        rel.assets.slice(0, 3).forEach(asset => {
          rows.push({
            label: `🤖 ${asset.name}`,
            meta: `${tag}${asset.size ? ` • ${formatBytes(asset.size)}` : ''}${pub ? ` • ${pub}` : ''}`,
            url: asset.browser_download_url,
            cta: 'Download'
          });
        });
      }
      rows.push(fallbackRows[1]);
      renderAssetRows('ld-assets-list', rows);
    } catch (_) {
      renderAssetRows('ld-assets-list', fallbackRows);
    }
  }

  async function hydrateLootStreamReleases() {
    const fallbackRows = [
      {
        label: '🤖 LootStream-Android-TV-v2.1.0.apk',
        meta: 'Android Mobile & Android TV • v2.1.0',
        url: 'https://github.com/BIGBKOG/LootStream/releases',
        cta: 'Releases'
      },
      {
        label: '🪟 LootStreamHost-Setup.exe (Windows)',
        meta: 'Windows 10/11 Host • rolling host-latest',
        url: 'https://github.com/BIGBKOG/LootStream/releases/download/host-latest/LootStreamHost-Setup.exe',
        cta: '.EXE'
      },
      {
        label: '🐧 LootStreamHost-Linux.deb / .run',
        meta: 'Ubuntu / Debian & Universal Linux',
        url: 'https://github.com/BIGBKOG/LootStream/releases/download/host-latest/LootStreamHost-Linux.deb',
        cta: '.DEB'
      },
      {
        label: '📺 LootStream-Roku.zip (Roku Sideload)',
        meta: 'Roku TV & Streaming Stick • host-latest',
        url: 'https://github.com/BIGBKOG/LootStream/releases/download/host-latest/LootStream-Roku.zip',
        cta: '.ZIP'
      }
    ];

    try {
      const resp = await fetch('https://api.github.com/repos/BIGBKOG/LootStream/releases?per_page=8', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const releases = await resp.json();
      if (!Array.isArray(releases) || releases.length === 0) throw new Error('No releases');

      const allAssets = [];
      let newestTag = 'v2.1.0';
      let newestDate = '';

      const taggedRelease = releases.find(r => !r.draft && /^v?\d+\.\d+/i.test(r.tag_name || ''));
      const hostRelease = releases.find(r => !r.draft && r.tag_name === 'host-latest');
      const primary = taggedRelease || hostRelease || releases[0];

      if (primary) {
        newestTag = primary.tag_name || 'v2.1.0';
        newestDate = formatDate(primary.published_at);
      }

      releases.forEach(rel => {
        if (rel.draft || !Array.isArray(rel.assets)) return;
        rel.assets.forEach(asset => {
          if (!allAssets.some(existing => existing.name === asset.name)) {
            allAssets.push({
              name: asset.name,
              size: asset.size,
              url: asset.browser_download_url,
              tag: rel.tag_name,
              published: formatDate(rel.published_at)
            });
          }
        });
      });

      const pick = (rx) => allAssets.find(a => rx.test(a.name));
      const apk = pick(/\.apk$/i);
      const exe = pick(/\.exe$/i);
      const deb = pick(/\.deb$/i);
      const run = pick(/\.run$/i);
      const zip = pick(/roku.*\.zip$/i) || pick(/\.zip$/i);

      const tagEl = document.getElementById('ls-release-tag');
      const dateEl = document.getElementById('ls-release-date');
      if (tagEl) tagEl.textContent = `${newestTag} Active`;
      if (dateEl) dateEl.textContent = newestDate ? `Updated ${newestDate}` : 'Multi-Platform Builds';

      const dynamicRows = [
        apk ? {
          label: `🤖 ${apk.name}`,
          meta: `Android / TV • ${apk.tag}${apk.size ? ` • ${formatBytes(apk.size)}` : ''}`,
          url: apk.url,
          cta: '.APK'
        } : fallbackRows[0],
        exe ? {
          label: `🪟 ${exe.name}`,
          meta: `Windows Host • ${exe.tag}${exe.size ? ` • ${formatBytes(exe.size)}` : ''}`,
          url: exe.url,
          cta: '.EXE'
        } : fallbackRows[1],
        deb ? {
          label: `🐧 ${deb.name}`,
          meta: `Debian / Ubuntu • ${deb.tag}${deb.size ? ` • ${formatBytes(deb.size)}` : ''}`,
          url: deb.url,
          cta: '.DEB'
        } : fallbackRows[2],
        run ? {
          label: `🐧 ${run.name}`,
          meta: `Universal Linux • ${run.tag}${run.size ? ` • ${formatBytes(run.size)}` : ''}`,
          url: run.url,
          cta: '.RUN'
        } : null,
        zip ? {
          label: `📺 ${zip.name}`,
          meta: `Roku Channel Package • ${zip.tag}${zip.size ? ` • ${formatBytes(zip.size)}` : ''}`,
          url: zip.url,
          cta: '.ZIP'
        } : fallbackRows[3]
      ].filter(Boolean);

      renderAssetRows('ls-assets-list', dynamicRows);
    } catch (_) {
      renderAssetRows('ls-assets-list', fallbackRows);
    }
  }

  function setupLocalConnect() {
    const form = document.getElementById('hub-local-connect-form');
    const input = document.getElementById('hub-host-ip');
    const feedback = document.getElementById('hub-connect-feedback');
    if (!form || !input) return;

    const saved = localStorage.getItem('lootstream_last_host') || '';
    if (saved) input.value = saved;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let raw = (input.value || '').trim();
      if (!raw) {
        if (feedback) feedback.textContent = 'Enter your Windows/Linux LootStream host IP (for example 192.168.1.50).';
        return;
      }
      localStorage.setItem('lootstream_last_host', raw);
      if (!/^https?:\/\//i.test(raw)) {
        raw = `http://${raw}`;
      }
      try {
        const parsed = new URL(raw);
        if (!parsed.port) parsed.port = '8765';
        window.open(parsed.toString(), '_blank', 'noopener');
        if (feedback) feedback.textContent = `Opening Web Theater at ${parsed.toString()}...`;
      } catch (_) {
        if (feedback) feedback.textContent = 'Invalid host address. Try 192.168.1.50 or 100.x.y.z.';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderSpotlight('lootdrop');

    document.querySelectorAll('.tab-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderSpotlight(btn.dataset.spotlight);
      });
    });

    setupLocalConnect();
    hydrateLootDropRelease();
    hydrateLootStreamReleases();
  });
})();

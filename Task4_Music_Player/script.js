function makeCoverSvg(title, artist, c1, c2) {
  const safeTitle = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeArtist = String(artist).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)"/>
      <circle cx="650" cy="110" r="140" fill="rgba(255,255,255,0.07)"/>
      <circle cx="150" cy="410" r="170" fill="rgba(255,255,255,0.05)"/>
      <text x="54" y="95" fill="rgba(255,255,255,0.72)" font-family="Arial, sans-serif" font-size="18" font-weight="bold" letter-spacing="3">CODEALPHA • MEDIA PLAYER</text>
      <text x="54" y="255" fill="#ffffff" font-family="Arial, sans-serif" font-size="38" font-weight="bold">${safeTitle}</text>
      <text x="54" y="305" fill="rgba(255,255,255,0.85)" font-family="Arial, sans-serif" font-size="22">${safeArtist}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const DB_NAME = "PulseMediaPlayerDB";
const STORE_NAME = "savedMedia";
const tracks = [];

const mediaUploadInput = document.getElementById("mediaUploadInput");
const audioPlayer = document.getElementById("audioPlayer");
const videoPlayer = document.getElementById("videoPlayer");
const coverImg = document.getElementById("coverImg");
const statusBadge = document.getElementById("statusBadge");
const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");
const progressBar = document.getElementById("progressBar");
const currentTimeEl = document.getElementById("currentTime");
const totalDurationEl = document.getElementById("totalDuration");

const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const loopBtn = document.getElementById("loopBtn");

const muteBtn = document.getElementById("muteBtn");
const volumeSlider = document.getElementById("volumeSlider");
const volumeLabel = document.getElementById("volumeLabel");
const audioNotice = document.getElementById("audioNotice");

const speedSelect = document.getElementById("speedSelect");
const pipBtn = document.getElementById("pipBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const autoplayToggle = document.getElementById("autoplayToggle");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

const playlistItemsEl = document.getElementById("playlistItems");
const playlistSearch = document.getElementById("playlistSearch");
const trackCountEl = document.getElementById("trackCount");

let currentIndex = -1;
let isPlaying = false;
let isShuffle = false;
let isLoopOne = false;
let isAutoplay = true;
let lastVolume = 0.8;
let searchQuery = "";
let nextTrackId = 1;
let dbInstance = null;

function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = (e) => {
      dbInstance = e.target.result;
      resolve(dbInstance);
    };
    req.onerror = () => reject(req.error);
  });
}

function saveMediaToDB(record) {
  return new Promise((resolve) => {
    if (!dbInstance) {
      resolve(null);
      return;
    }
    const tx = dbInstance.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.add(record);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

function updateMediaDurationInDB(dbKey, durationLabel) {
  if (!dbInstance || !dbKey) return;
  const tx = dbInstance.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const getReq = store.get(dbKey);
  getReq.onsuccess = () => {
    const data = getReq.result;
    if (data) {
      data.durationLabel = durationLabel;
      store.put(data);
    }
  };
}

function deleteMediaFromDB(dbKey) {
  if (!dbInstance || !dbKey) return;
  const tx = dbInstance.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(dbKey);
}

function clearAllMediaFromDB() {
  return new Promise((resolve) => {
    if (!dbInstance) {
      resolve();
      return;
    }
    const tx = dbInstance.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
  });
}

function getAllSavedMediaFromDB() {
  return new Promise((resolve) => {
    if (!dbInstance) {
      resolve([]);
      return;
    }
    const tx = dbInstance.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
}

function getActiveElement() {
  if (currentIndex < 0 || !tracks[currentIndex]) return audioPlayer;
  return tracks[currentIndex].type === "video" ? videoPlayer : audioPlayer;
}

function getCurrentPlaybackRate() {
  const rate = parseFloat(speedSelect?.value);
  return Number.isFinite(rate) && rate > 0 ? rate : 1;
}

function applyPlaybackSpeed(rate = getCurrentPlaybackRate()) {
  audioPlayer.playbackRate = rate;
  videoPlayer.playbackRate = rate;
}

function isVideoActive() {
  return currentIndex >= 0 && tracks[currentIndex]?.type === "video" && Boolean(videoPlayer.src);
}

function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
}

function cleanFileTitle(fileName) {
  return fileName.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim() || "Uploaded Media";
}

function detectMediaType(file) {
  if (file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name)) {
    return "video";
  }
  return "audio";
}

function readMediaDuration(url, type) {
  return new Promise((resolve) => {
    const probe = document.createElement(type === "video" ? "video" : "audio");
    probe.preload = "metadata";
    probe.src = url;
    probe.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        resolve(formatSeconds(probe.duration));
      } else {
        resolve("--:--");
      }
    });
    probe.addEventListener("error", () => resolve("--:--"));
  });
}

function createTrackEntry({ dbKey, type, title, artist, durationLabel, blob, paletteIndex }) {
  const palettes = [
    ["#14532d", "#0f172a"],
    ["#7c2d12", "#1e293b"],
    ["#1e3a8a", "#090e1a"],
    ["#831843", "#111827"]
  ];
  const [c1, c2] = palettes[paletteIndex % palettes.length];
  const objectUrl = URL.createObjectURL(blob);

  return {
    id: nextTrackId++,
    dbKey,
    type,
    title,
    artist,
    durationLabel: durationLabel || "--:--",
    src: objectUrl,
    cover: makeCoverSvg(title, type === "video" ? "Saved Video" : "Saved Music", c1, c2)
  };
}

function showEmptyState() {
  currentIndex = -1;
  stopBothPlayers();
  setPlayingState(false);
  videoPlayer.hidden = true;
  videoPlayer.style.display = "none";
  videoPlayer.removeAttribute("src");
  audioPlayer.removeAttribute("src");
  coverImg.hidden = false;
  coverImg.style.display = "block";
  coverImg.src = makeCoverSvg(
    "Empty Playlist",
    "Click '+ Upload Media' to save music or video",
    "#1e293b",
    "#090e1a"
  );
  trackTitle.textContent = "No Media Uploaded Yet";
  trackArtist.textContent = "Upload music or video to save in your playlist";
  currentTimeEl.textContent = "0:00";
  totalDurationEl.textContent = "0:00";
  progressBar.value = "0";
  renderPlaylist();
}

async function addUploadedFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) =>
    f.type.startsWith("audio/") ||
    f.type.startsWith("video/") ||
    /\.(mp3|wav|ogg|m4a|aac|flac|mp4|webm|mov|m4v|ogv)$/i.test(f.name)
  );
  if (!files.length) return;

  const wasEmpty = tracks.length === 0;
  let savedCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const mediaType = detectMediaType(file);
    const title = cleanFileTitle(file.name);
    const artist = mediaType === "video" ? "Saved Video • Playlist" : "Saved Music • Playlist";
    const tempUrl = URL.createObjectURL(file);
    const durationLabel = await readMediaDuration(tempUrl, mediaType);
    URL.revokeObjectURL(tempUrl);

    const dbKey = await saveMediaToDB({
      type: mediaType,
      title,
      artist,
      durationLabel,
      blob: file,
      paletteIndex: nextTrackId + i
    });

    const track = createTrackEntry({
      dbKey,
      type: mediaType,
      title,
      artist,
      durationLabel,
      blob: file,
      paletteIndex: nextTrackId + i
    });

    tracks.push(track);
    savedCount += 1;
  }

  renderPlaylist();
  if (wasEmpty && tracks.length > 0) {
    loadTrack(0, false);
  }
  audioNotice.textContent = `${savedCount} ${
    savedCount === 1 ? "file" : "files"
  } saved in playlist. Refreshing will keep them.`;
  mediaUploadInput.value = "";
}

function stopBothPlayers() {
  audioPlayer.pause();
  videoPlayer.pause();
}

function removeTrack(realIndex) {
  if (realIndex < 0 || realIndex >= tracks.length) return;
  const removed = tracks[realIndex];
  if (removed?.dbKey) {
    deleteMediaFromDB(removed.dbKey);
  }
  if (removed?.src) {
    URL.revokeObjectURL(removed.src);
  }

  const removedCurrent = realIndex === currentIndex;
  tracks.splice(realIndex, 1);

  if (tracks.length === 0) {
    showEmptyState();
    return;
  }

  if (realIndex < currentIndex) {
    currentIndex -= 1;
  } else if (removedCurrent) {
    currentIndex = currentIndex % tracks.length;
    loadTrack(currentIndex, isPlaying);
    return;
  }

  renderPlaylist();
}

function revealVideoSurface() {
  if (tracks[currentIndex]?.type === "video") {
    coverImg.hidden = true;
    coverImg.style.display = "none";
    videoPlayer.hidden = false;
    videoPlayer.style.display = "block";
  }
}

function loadTrack(index, shouldPlay = false) {
  if (!tracks.length) {
    showEmptyState();
    return;
  }
  stopBothPlayers();

  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  const isVideo = track.type === "video";

  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  totalDurationEl.textContent = track.durationLabel;
  currentTimeEl.textContent = "0:00";
  progressBar.value = "0";
  audioNotice.textContent = "";

  if (isVideo) {
    coverImg.hidden = false;
    coverImg.style.display = "block";
    coverImg.src = track.cover;
    coverImg.alt = `${track.title} cover`;

    videoPlayer.hidden = false;
    videoPlayer.style.display = "block";
    videoPlayer.src = track.src;
    videoPlayer.loop = isLoopOne;
    videoPlayer.volume = audioPlayer.volume;
    videoPlayer.muted = audioPlayer.muted;
    videoPlayer.playbackRate = getCurrentPlaybackRate();
    videoPlayer.load();
    audioPlayer.removeAttribute("src");
  } else {
    videoPlayer.hidden = true;
    videoPlayer.style.display = "none";
    videoPlayer.removeAttribute("src");

    coverImg.hidden = false;
    coverImg.style.display = "block";
    coverImg.src = track.cover;
    coverImg.alt = `${track.title} cover`;

    audioPlayer.src = track.src;
    audioPlayer.loop = isLoopOne;
    audioPlayer.playbackRate = getCurrentPlaybackRate();
  }

  renderPlaylist();

  if (shouldPlay) {
    playCurrentMedia();
  } else {
    setPlayingState(false);
  }
}

function setPlayingState(playing) {
  isPlaying = playing;
  playPauseBtn.textContent = playing ? "⏸" : "▶";
  statusBadge.textContent = playing ? "Playing" : "Paused";
  statusBadge.classList.toggle("playing", playing);
}

async function playCurrentMedia() {
  if (!tracks.length || currentIndex < 0) {
    audioNotice.textContent = "Please upload a music or video file first.";
    return;
  }
  const activeEl = getActiveElement();
  applyPlaybackSpeed();
  if (tracks[currentIndex].type === "video") {
    revealVideoSurface();
  }
  try {
    await activeEl.play();
    setPlayingState(true);
    audioNotice.textContent = "";
    if (tracks[currentIndex].type === "video") {
      revealVideoSurface();
    }
  } catch {
    setPlayingState(false);
    audioNotice.textContent = "Unable to play this media file in browser.";
  }
}

function pauseCurrentMedia() {
  stopBothPlayers();
  setPlayingState(false);
}

function getNextIndex() {
  if (!tracks.length) return -1;
  if (isShuffle && tracks.length > 1) {
    let next = Math.floor(Math.random() * tracks.length);
    if (next === currentIndex) next = (currentIndex + 1) % tracks.length;
    return next;
  }
  return (currentIndex + 1) % tracks.length;
}

function getPrevIndex() {
  if (!tracks.length) return -1;
  const activeEl = getActiveElement();
  if (activeEl.currentTime > 3) {
    activeEl.currentTime = 0;
    return currentIndex;
  }
  return (currentIndex - 1 + tracks.length) % tracks.length;
}

function renderPlaylist() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = tracks.filter(
    (t) => !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)
  );

  trackCountEl.textContent = String(tracks.length);
  playlistItemsEl.innerHTML = "";

  if (filtered.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.style.cssText = "color:var(--muted);font-size:0.88rem;text-align:center;padding:2rem 0.5rem;";
    emptyLi.textContent = tracks.length === 0
      ? "Playlist is empty. Click '+ Upload Media' to save music or video."
      : "No matching items found.";
    playlistItemsEl.appendChild(emptyLi);
    return;
  }

  filtered.forEach((track) => {
    const realIndex = tracks.findIndex((t) => t.id === track.id);
    const li = document.createElement("li");
    li.className = `track-item ${realIndex === currentIndex ? "active" : ""}`;

    const badgeText = track.type === "video" ? "🎬 " : "🎵 ";
    const infoDiv = document.createElement("div");
    infoDiv.className = "track-item-info";
    infoDiv.innerHTML = `
      <div class="track-item-title">${badgeText}${track.id}. ${track.title}</div>
      <div class="track-item-artist">${track.artist}</div>
    `;

    const rightBox = document.createElement("div");
    rightBox.style.display = "flex";
    rightBox.style.alignItems = "center";
    rightBox.style.gap = "0.5rem";

    const durSpan = document.createElement("span");
    durSpan.className = "track-item-dur";
    durSpan.textContent = track.durationLabel;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.title = "Delete from saved playlist";
    delBtn.setAttribute("aria-label", `Remove ${track.title}`);
    delBtn.textContent = "✕";
    delBtn.style.cssText =
      "border:none;background:transparent;color:var(--muted);cursor:pointer;font-size:0.85rem;padding:0.15rem 0.3rem;";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeTrack(realIndex);
    });

    rightBox.appendChild(durSpan);
    rightBox.appendChild(delBtn);

    li.appendChild(infoDiv);
    li.appendChild(rightBox);

    li.addEventListener("click", () => loadTrack(realIndex, true));
    playlistItemsEl.appendChild(li);
  });
}

["loadedmetadata", "loadeddata", "canplay", "playing"].forEach((evtName) => {
  videoPlayer.addEventListener(evtName, () => {
    if (tracks[currentIndex]?.type === "video") {
      revealVideoSurface();
    }
  });
});

videoPlayer.addEventListener("error", () => {
  if (tracks[currentIndex]?.type === "video") {
    videoPlayer.hidden = true;
    videoPlayer.style.display = "none";
    coverImg.hidden = false;
    coverImg.style.display = "block";
    setPlayingState(false);
    audioNotice.textContent = "Video frame could not be rendered in this browser.";
  }
});

[audioPlayer, videoPlayer].forEach((el) => {
  el.addEventListener("loadedmetadata", () => {
    if (currentIndex < 0 || getActiveElement() !== el) return;
    applyPlaybackSpeed();
    if (Number.isFinite(el.duration) && el.duration > 0) {
      const formattedDur = formatSeconds(el.duration);
      const track = tracks[currentIndex];
      track.durationLabel = formattedDur;
      if (track.dbKey) {
        updateMediaDurationInDB(track.dbKey, formattedDur);
      }
      totalDurationEl.textContent = formattedDur;
      renderPlaylist();
    }
  });

  el.addEventListener("timeupdate", () => {
    if (currentIndex < 0 || getActiveElement() !== el) return;
    if (el === videoPlayer) revealVideoSurface();
    if (!Number.isFinite(el.duration) || el.duration <= 0) return;
    const pct = (el.currentTime / el.duration) * 100;
    progressBar.value = String(pct);
    currentTimeEl.textContent = formatSeconds(el.currentTime);
  });

  el.addEventListener("ended", () => {
    if (currentIndex < 0 || getActiveElement() !== el || isLoopOne) return;
    if (isAutoplay) {
      loadTrack(getNextIndex(), true);
    } else {
      setPlayingState(false);
    }
  });
});

mediaUploadInput.addEventListener("change", (e) => {
  addUploadedFiles(e.target.files);
});

playPauseBtn.addEventListener("click", () => {
  if (isPlaying) pauseCurrentMedia();
  else playCurrentMedia();
});

nextBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  loadTrack(getNextIndex(), true);
});

prevBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  const target = getPrevIndex();
  if (target === currentIndex && getActiveElement().currentTime === 0) {
    loadTrack(currentIndex, isPlaying);
  } else if (target !== currentIndex) {
    loadTrack(target, true);
  }
});

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
});

loopBtn.addEventListener("click", () => {
  isLoopOne = !isLoopOne;
  audioPlayer.loop = isLoopOne;
  videoPlayer.loop = isLoopOne;
  loopBtn.classList.toggle("active", isLoopOne);
});

autoplayToggle.addEventListener("click", () => {
  isAutoplay = !isAutoplay;
  autoplayToggle.classList.toggle("active", isAutoplay);
  autoplayToggle.setAttribute("aria-pressed", String(isAutoplay));
  autoplayToggle.textContent = `Autoplay: ${isAutoplay ? "ON" : "OFF"}`;
});

progressBar.addEventListener("input", () => {
  const activeEl = getActiveElement();
  if (!Number.isFinite(activeEl.duration) || activeEl.duration <= 0) return;
  const seekTime = (Number(progressBar.value) / 100) * activeEl.duration;
  activeEl.currentTime = seekTime;
  currentTimeEl.textContent = formatSeconds(seekTime);
});

function applyVolume(volDecimal) {
  const clamped = Math.max(0, Math.min(1, volDecimal));
  audioPlayer.volume = clamped;
  videoPlayer.volume = clamped;
  audioPlayer.muted = clamped === 0;
  videoPlayer.muted = clamped === 0;

  const pct = Math.round(clamped * 100);
  volumeSlider.value = String(pct);
  volumeLabel.textContent = `${pct}%`;
  muteBtn.textContent = pct === 0 ? "🔇" : pct < 50 ? "🔉" : "🔊";
}

volumeSlider.addEventListener("input", () => {
  const v = Number(volumeSlider.value) / 100;
  if (v > 0) lastVolume = v;
  applyVolume(v);
});

muteBtn.addEventListener("click", () => {
  if (audioPlayer.volume > 0) {
    lastVolume = audioPlayer.volume;
    applyVolume(0);
  } else {
    applyVolume(lastVolume || 0.8);
  }
});

speedSelect?.addEventListener("change", () => {
  applyPlaybackSpeed();
});

fullscreenBtn?.addEventListener("click", async () => {
  const target = isVideoActive()
    ? videoPlayer
    : document.querySelector(".player-card") || document.documentElement;
  try {
    if (!document.fullscreenElement) {
      await target.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    audioNotice.textContent = "Fullscreen mode is not available here.";
  }
});

pipBtn?.addEventListener("click", async () => {
  if (!isVideoActive()) {
    audioNotice.textContent = "Picture-in-Picture works with an active video.";
    return;
  }
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else if (document.pictureInPictureEnabled) {
      await videoPlayer.requestPictureInPicture();
    }
  } catch {
    audioNotice.textContent = "Unable to toggle Picture-in-Picture in this browser.";
  }
});

clearAllBtn?.addEventListener("click", async () => {
  if (!tracks.length) return;
  const confirmed = window.confirm("Remove all saved media items from the playlist and storage?");
  if (!confirmed) return;

  tracks.forEach((t) => {
    if (t.src) URL.revokeObjectURL(t.src);
  });
  tracks.length = 0;
  await clearAllMediaFromDB();
  showEmptyState();
  audioNotice.textContent = "All saved media items have been cleared.";
});

document.addEventListener("keydown", (e) => {
  const activeTag = document.activeElement?.tagName?.toLowerCase();
  if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") return;

  if (!tracks.length || currentIndex < 0) return;
  const activeEl = getActiveElement();
  if (!activeEl || !activeEl.src) return;

  if (e.code === "Space") {
    e.preventDefault();
    if (isPlaying) pauseCurrentMedia();
    else playCurrentMedia();
  } else if (e.code === "ArrowRight") {
    e.preventDefault();
    const nextTime = Math.min(
      Number.isFinite(activeEl.duration) ? activeEl.duration : activeEl.currentTime + 5,
      activeEl.currentTime + 5
    );
    activeEl.currentTime = nextTime;
    currentTimeEl.textContent = formatSeconds(nextTime);
  } else if (e.code === "ArrowLeft") {
    e.preventDefault();
    const prevTime = Math.max(0, activeEl.currentTime - 5);
    activeEl.currentTime = prevTime;
    currentTimeEl.textContent = formatSeconds(prevTime);
  } else if (e.key.toLowerCase() === "m") {
    e.preventDefault();
    muteBtn.click();
  }
});

playlistSearch.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderPlaylist();
});

themeToggle.addEventListener("click", () => {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
  html.setAttribute("data-theme", next);
  themeIcon.textContent = next === "light" ? "🌙" : "☀️";
  themeLabel.textContent = next === "light" ? "Dark" : "Light";
});

async function initPlayer() {
  applyVolume(0.8);
  applyPlaybackSpeed(1);
  try {
    await openMediaDB();
    const savedRecords = await getAllSavedMediaFromDB();
    if (savedRecords.length > 0) {
      savedRecords.forEach((rec, idx) => {
        if (rec && rec.blob) {
          tracks.push(
            createTrackEntry({
              dbKey: rec.id,
              type: rec.type || "audio",
              title: rec.title || "Saved Media",
              artist: rec.artist || "Saved • Playlist",
              durationLabel: rec.durationLabel || "--:--",
              blob: rec.blob,
              paletteIndex: rec.paletteIndex ?? idx
            })
          );
        }
      });
    }
  } catch {
    // Fallback to empty playlist if IndexedDB is unavailable
  }

  if (tracks.length > 0) {
    loadTrack(0, false);
    audioNotice.textContent = `Loaded ${tracks.length} saved ${
      tracks.length === 1 ? "item" : "items"
    } from storage.`;
  } else {
    showEmptyState();
  }
}

initPlayer();

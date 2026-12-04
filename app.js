
"use strict";

/* NOVA OS - Main application controller */

const NOVA_VERSION = "2026-12-04.1";
const $ = (selector, parent = document) => parent.querySelector(selector);

const apps = {
  files: { name: "NOVA File Explorer", icon: "📁" },
  notes: { name: "NOVA Notes", icon: "📝" },
  calculator: { name: "NOVA Calculator", icon: "🧮" },
  gallery: { name: "NOVA Gallery", icon: "🖼️" },
  media: { name: "NOVA Media Player", icon: "🎬" },
  pdf: { name: "NOVA PDF", icon: "📕" },
  youtube: { name: "NOVA YouTube", icon: "▶️" },
  arcade: { name: "NOVA Arcade", icon: "🎮" },
  widgets: { name: "NOVA Widgets", icon: "🌌" },
  settings: { name: "NOVA Control Center", icon: "⚙️" }
};

let nextWindowId = 1;
let topZ = 100;
const runningWindows = new Map();
const localFiles = [];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function notify(message) {
  const area = $("#notificationArea");
  const item = document.createElement("div");
  item.className = "notification";
  item.textContent = message;
  area.appendChild(item);
  setTimeout(() => item.remove(), 4000);
}

function saveData(key, value) {
  try {
    localStorage.setItem("nova_" + key, JSON.stringify(value));
  } catch (error) {
    notify("Could not save data. Device storage may be full.");
  }
}

function loadData(key, fallback) {
  try {
    const value = localStorage.getItem("nova_" + key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

/* Startup */

$("#bootContinue").addEventListener("click", () => {
  $("#bootScreen").classList.add("hidden");
  $("#desktop").classList.remove("hidden");
  notify("Welcome to NOVA OS.");
  openApp("widgets");
});

$("#startButton").addEventListener("click", () => {
  $("#startMenu").classList.toggle("hidden");
});

$("#startPower").addEventListener("click", () => {
  $("#startMenu").classList.add("hidden");
  if (confirm("Shut down NOVA OS?")) {
    $("#desktop").classList.add("hidden");
    $("#bootScreen").classList.remove("hidden");
  }
});

/* Desktop clock and date */

function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
  const date = now.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  $("#taskbarClock").textContent = time;
  $("#widgetClock").textContent = time;
  $("#widgetDate").textContent = date;
  $("#desktopDate").textContent = date;
}

updateClock();
setInterval(updateClock, 1000);

/* Window manager */

function openApp(appId) {
  if (!apps[appId]) return;

  $("#startMenu").classList.add("hidden");

  const id = nextWindowId++;
  const app = apps[appId];
  const windowElement = document.createElement("section");

  windowElement.className = "window";
  windowElement.dataset.windowId = id;
  windowElement.dataset.app = appId;
  windowElement.style.zIndex = ++topZ;

  windowElement.innerHTML = `
    <div class="window-header">
      <div class="window-title">${app.icon} ${app.name}</div>
      <div class="window-controls">
        <button data-action="minimize" title="Minimize">−</button>
        <button data-action="maximize" title="Maximize">□</button>
        <button data-action="close" title="Close">×</button>
      </div>
    </div>
    <div class="window-content">${getAppContent(appId)}</div>
  `;

  $("#windowLayer").appendChild(windowElement);
  runningWindows.set(id, { element: windowElement, appId });
  addTaskbarButton(id, appId);
  focusWindow(windowElement);
  setupWindow(windowElement);
  setupApp(appId, windowElement);
}

function focusWindow(element) {
  element.style.zIndex = ++topZ;
  document.querySelectorAll(".taskbar-app").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.windowId === element.dataset.windowId
    );
  });
}

function addTaskbarButton(id, appId) {
  const button = document.createElement("button");
  button.className = "taskbar-app active";
  button.dataset.windowId = id;
  button.title = apps[appId].name;
  button.textContent = apps[appId].icon;

  button.addEventListener("click", () => {
    const entry = runningWindows.get(id);
    if (!entry) return;

    const element = entry.element;
    if (element.classList.contains("minimized")) {
      element.classList.remove("minimized");
      focusWindow(element);
    } else if (Number(element.style.zIndex) === topZ) {
      element.classList.add("minimized");
    } else {
      focusWindow(element);
    }
  });

  $("#taskbarApps").appendChild(button);
}

function closeWindow(element) {
  const id = Number(element.dataset.windowId);
  element.remove();
  runningWindows.delete(id);
  $(`.taskbar-app[data-window-id="${id}"]`)?.remove();
}

function setupWindow(element) {
  const header = $(".window-header", element);
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originalLeft = 0;
  let originalTop = 0;

  element.addEventListener("pointerdown", () => focusWindow(element));

  header.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    if (element.classList.contains("maximized")) return;

    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    originalLeft = element.offsetLeft;
    originalTop = element.offsetTop;
    header.setPointerCapture(event.pointerId);
  });

  header.addEventListener("pointermove", event => {
    if (!dragging) return;
    element.style.left = `${Math.max(0, originalLeft + event.clientX - startX)}px`;
    element.style.top = `${Math.max(0, originalTop + event.clientY - startY)}px`;
  });

  header.addEventListener("pointerup", () => dragging = false);
  header.addEventListener("pointercancel", () => dragging = false);

  element.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const action = button.dataset.action;

    if (action === "close") closeWindow(element);
    if (action === "minimize") element.classList.add("minimized");

    if (action === "maximize") {
      element.classList.toggle("maximized");
      if (!element.classList.contains("maximized")) {
        element.style.left = "20%";
        element.style.top = "12%";
      }
    }
  });
}

/* Application screens */

function getAppContent(appId) {
  switch (appId) {
    case "files":
      return `
        <h2>NOVA File Explorer</h2>
        <p>Open files and folders using your device's file picker.</p>
        <button class="primary-button" data-command="open-files">Open Files</button>
        <button class="app-button" data-command="open-folder">Open Folder</button>
        <div id="fileList" class="file-list"></div>
      `;

    case "notes":
      return `
        <h2>NOVA Notes</h2>
        <input id="noteName" class="app-input" placeholder="Note name">
        <textarea id="noteText" class="app-textarea" placeholder="Start writing..."></textarea>
        <button class="primary-button" data-command="save-note">Save Note</button>
        <button class="app-button" data-command="load-note">Load Saved Note</button>
        <div id="noteStatus"></div>
      `;

    case "calculator":
      return `
        <h2>NOVA Calculator</h2>
        <input id="calcDisplay" class="calc-display" value="0" readonly>
        <div class="calc-grid">
          ${["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","C","+","(",")","⌫","="].map(key =>
            `<button data-calc="${key}">${key}</button>`
          ).join("")}
        </div>
      `;

    case "gallery":
      return `
        <h2>NOVA Gallery</h2>
        <button class="primary-button" data-command="open-images">Choose Images</button>
        <div id="galleryView" class="file-list"></div>
      `;

    case "media":
      return `
        <h2>NOVA Media Player</h2>
        <button class="primary-button" data-command="open-media">Choose Audio or Video</button>
        <div id="mediaView"></div>
      `;

    case "pdf":
      return `
        <h2>NOVA PDF</h2>
        <button class="primary-button" data-command="open-pdf">Open PDF</button>
        <div id="pdfView"></div>
      `;

    case "youtube":
      return `
        <h2>▶ NOVA YouTube</h2>
        <p>Paste a YouTube link to play it here, or search YouTube.</p>
        <input id="youtubeInput" class="app-input" placeholder="Paste a YouTube video URL">
        <button class="primary-button" data-command="play-youtube">Play Video</button>
        <input id="youtubeSearch" class="app-input" placeholder="Search YouTube">
        <button class="app-button" data-command="search-youtube">Search YouTube</button>
        <div id="youtubePlayer" class="video-frame"></div>
        <h3>Featured searches</h3>
        <div class="featured-videos">
          <button class="featured-video" data-search="space exploration"> <span>🚀</span>Space exploration</button>
          <button class="featured-video" data-search="technology"> <span>💻</span>Technology</button>
          <button class="featured-video" data-search="music"> <span>🎵</span>Music</button>
          <button class="featured-video" data-search="gaming"> <span>🎮</span>Gaming</button>
        </div>
        <h3>Watch History</h3>
        <div id="youtubeHistory" class="history-list"></div>
        <h3>My Playlists</h3>
        <input id="playlistName" class="app-input" placeholder="New playlist name">
        <button class="app-button" data-command="create-playlist">Create Playlist</button>
        <div id="playlistList" class="playlist-list"></div>
      `;

    case "arcade":
      return `
        <h2>NOVA Arcade</h2>
        <p>Your browser game launcher.</p>
        <input id="gameName" class="app-input" placeholder="Game name">
        <input id="gameURL" class="app-input" placeholder="Game URL (https://...)">
        <button class="primary-button" data-command="add-game">Add Game</button>
        <div id="gameList" class="file-list"></div>
      `;

    case "widgets":
      return `
        <h2>NOVA Widgets</h2>
        <p>Customize your desktop information.</p>
        <label>Weather city</label>
        <input id="weatherCity" class="app-input" placeholder="Enter city">
        <button class="primary-button" data-command="save-city">Save City</button>
        <p id="cityStatus"></p>
        <p>Weather data is not connected in this starter build. You can still save your city.</p>
      `;

    case "settings":
      return `
        <h2>NOVA Control Center</h2>
        <h3>Accent color</h3>
        <select id="accentChoice" class="app-select">
          <option value="#8b5cff">Galaxy Purple</option>
          <option value="#27d8ff">Holographic Blue</option>
          <option value="#ff58bd">Neon Pink</option>
          <option value="#55e6a5">Nova Green</option>
        </select>
        <h3>Wallpaper effects</h3>
        <label><input id="rainToggle" type="checkbox" checked> Animated rain</label><br>
        <label><input id="starsToggle" type="checkbox" checked> Moving stars</label><br>
        <button class="primary-button" data-command="save-settings">Apply Settings</button>
        <h3>System information</h3>
        <p>NOVA OS Version: ${NOVA_VERSION}</p>
        <button class="app-button" data-command="check-updates">Check for updates</button>
        <p id="updateStatus"></p>
      `;

    default:
      return "<p>Application unavailable.</p>";
  }
}

/* Set up each app after its window is created */

function setupApp(appId, windowElement) {
  if (appId === "notes") {
    const saved = loadData("notes", []);
    const latest = saved[saved.length - 1];
    if (latest) {
      $("#noteName", windowElement).value = latest.name;
      $("#noteText", windowElement).value = latest.text;
    }
  }

  if (appId === "youtube") {
    renderYoutubeHistory(windowElement);
    renderPlaylists(windowElement);
  }

  if (appId === "arcade") renderGames(windowElement);

  if (appId === "widgets") {
    $("#weatherCity", windowElement).value = loadData("weatherCity", "");
  }

  if (appId === "settings") {
    const settings = loadData("settings", {});
    $("#accentChoice", windowElement).value = settings.accent || "#8b5cff";
    $("#rainToggle", windowElement).checked = settings.rain !== false;
    $("#starsToggle", windowElement).checked = settings.stars !== false;
  }

  if (appId === "files") renderFiles(windowElement);
}

/* Commands shared by applications */

document.addEventListener("click", event => {
  const appButton = event.target.closest("[data-app]");
  if (appButton) {
    openApp(appButton.dataset.app);
    return;
  }

  const commandButton = event.target.closest("[data-command]");
  if (commandButton) {
    const windowElement = commandButton.closest(".window");
    if (windowElement) runCommand(commandButton.dataset.command, windowElement);
  }

  const calcButton = event.target.closest("[data-calc]");
  if (calcButton) calculatorPress(calcButton.dataset.calc, calcButton.closest(".window"));

  const featured = event.target.closest("[data-search]");
  if (featured) searchYouTube(featured.dataset.search);

  const historyButton = event.target.closest("[data-history-url]");
  if (historyButton) playYouTube(historyButton.dataset.historyUrl, historyButton.dataset.historyTitle);
});

function runCommand(command, windowElement) {
  switch (command) {
    case "open-files":
      $("#filePicker").click();
      break;

    case "open-folder":
      $("#folderPicker").click();
      break;

    case "open-images":
      $("#filePicker").accept = "image/*";
      $("#filePicker").click();
      break;

    case "open-media":
      $("#filePicker").accept = "audio/*,video/*";
      $("#filePicker").click();
      break;

    case "open-pdf":
      $("#filePicker").accept = ".pdf,application/pdf";
      $("#filePicker").click();
      break;

    case "save-note":
      saveNote(windowElement);
      break;

    case "load-note":
      loadNote(windowElement);
      break;

    case "play-youtube":
      playYouTube($("#youtubeInput", windowElement).value);
      break;

    case "search-youtube":
      searchYouTube($("#youtubeSearch", windowElement).value);
      break;

    case "create-playlist":
      createPlaylist(windowElement);
      break;

    case "add-game":
      addGame(windowElement);
      break;

    case "save-city":
      saveCity(windowElement);
      break;

    case "save-settings":
      saveSettings(windowElement);
      break;

    case "check-updates":
      checkForUpdates(true);
      break;
  }
}

/* Local file handling */

$("#filePicker").addEventListener("change", event => {
  handleSelectedFiles(Array.from(event.target.files));
  event.target.value = "";
  $("#filePicker").accept = "";
});

$("#folderPicker").addEventListener("change", event => {
  handleSelectedFiles(Array.from(event.target.files));
  event.target.value = "";
});

function handleSelectedFiles(files) {
  if (!files.length) return;

  files.forEach(file => {
    localFiles.push(file);
  });

  document.querySelectorAll(".window").forEach(windowElement => {
    const appId = windowElement.dataset.app;

    if (appId === "files") renderFiles(windowElement);
    if (appId === "gallery") renderGallery(windowElement, files);
    if (appId === "media") renderMedia(windowElement, files);
    if (appId === "pdf") renderPDF(windowElement, files);
  });

  notify(`${files.length} file(s) opened.`);
}

function renderFiles(windowElement) {
  const list = $("#fileList", windowElement);
  if (!list) return;

  list.innerHTML = localFiles.length
    ? localFiles.map((file, index) => `
      <div class="file-item">
        📄 ${escapeHTML(file.name)}
        <small> (${Math.round(file.size / 1024)} KB)</small>
        <button class="app-button" data-file-index="${index}">Open</button>
      </div>
    `).join("")
    : "<p>No files opened yet.</p>";
}

function renderGallery(windowElement, files) {
  const view = $("#galleryView", windowElement);
  if (!view) return;

  files.filter(file => file.type.startsWith("image/")).forEach(file => {
    const url = URL.createObjectURL(file);
    const image = document.createElement("img");
    image.src = url;
    image.alt = file.name;
    image.style.cssText = "max-width:100%;max-height:220px;margin:8px;border-radius:10px;";
    image.title = file.name;
    view.appendChild(image);
  });
}

function renderMedia(windowElement, files) {
  const view = $("#mediaView", windowElement);
  if (!view) return;

  files.filter(file =>
    file.type.startsWith("audio/") || file.type.startsWith("video/")
  ).forEach(file => {
    const url = URL.createObjectURL(file);
    const player = document.createElement(
      file.type.startsWith("video/") ? "video" : "audio"
    );
    player.src = url;
    player.controls = true;
    player.style.cssText = "width:100%;max-height:260px;margin-top:12px;";
    view.appendChild(player);
  });
}

function renderPDF(windowElement, files) {
  const view = $("#pdfView", windowElement);
  if (!view) return;

  const file = files.find(item =>
    item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf")
  );

  if (!file) return;

  const url = URL.createObjectURL(file);
  view.innerHTML = `<p>${escapeHTML(file.name)}</p>`;
  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = "PDF document";
  frame.style.cssText = "width:100%;height:340px;border:0;background:white;";
  view.appendChild(frame);
}

document.addEventListener("click", event => {
  const openButton = event.target.closest("[data-file-index]");
  if (!openButton) return;

  const file = localFiles[Number(openButton.dataset.fileIndex)];
  if (!file) return;

  if (file.type.startsWith("image/")) {
    const url = URL.createObjectURL(file);
    window.open(url, "_blank", "noopener");
  } else if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    const url = URL.createObjectURL(file);
    window.open(url, "_blank", "noopener");
  } else {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  }
});

/* NOVA Notes */

function saveNote(windowElement) {
  const name = $("#noteName", windowElement).value.trim() || "Untitled";
  const text = $("#noteText", windowElement).value;
  const notes = loadData("notes", []);
  const existingIndex = notes.findIndex(note => note.name === name);

  if (existingIndex >= 0) notes[existingIndex] = { name, text };
  else notes.push({ name, text });

  saveData("notes", notes);
  $("#noteStatus", windowElement).textContent = "Saved on this device.";
  notify("Note saved.");
}

function loadNote(windowElement) {
  const notes = loadData("notes", []);
  if (!notes.length) {
    $("#noteStatus", windowElement).textContent = "No saved notes.";
    return;
  }

  const choices = notes.map(note => note.name).join("\n");
  const selected = prompt("Enter a saved note name:\n" + choices);
  const note = notes.find(item => item.name === selected);

  if (!note) return;
  $("#noteName", windowElement).value = note.name;
  $("#noteText", windowElement).value = note.text;
  $("#noteStatus", windowElement).textContent = "Note loaded.";
}

/* NOVA Calculator */

function calculatorPress(key, windowElement) {
  const display = $("#calcDisplay", windowElement);
  if (!display) return;

  if (key === "C") {
    display.value = "0";
    return;
  }

  if (key === "⌫") {
    display.value = display.value.slice(0, -1) || "0";
    return;
  }

  if (key === "=") {
    const expression = display.value
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-");

    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      display.value = "Error";
      return;
    }

    try {
      const result = Function('"use strict"; return (' + expression + ')')();
      display.value = Number.isFinite(result) ? String(result) : "Error";
    } catch {
      display.value = "Error";
    }
    return;
  }

  if (display.value === "0" || display.value === "Error") {
    display.value = key;
  } else {
    display.value += key;
  }
}

/* NOVA YouTube */

function getYouTubeId(input) {
  try {
    const url = new URL(input);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.slice(1);
    }
    if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2];
      if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2];
    }
  } catch {
    return null;
  }
  return null;
}

function playYouTube(input, title = "YouTube video") {
  const id = getYouTubeId(input);
  if (!id || !/^[\w-]{11}$/.test(id)) {
    notify("Please enter a valid YouTube video link.");
    return;
  }

  const player = document.querySelector(".window[data-app='youtube'] #youtubePlayer");
  if (!player) {
    notify("Open NOVA YouTube first.");
    return;
  }

  player.innerHTML = `
    <iframe
      src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}"
      title="YouTube video player"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowfullscreen>
    </iframe>
  `;

  const history = loadData("youtubeHistory", []);
  const videoURL = `https://www.youtube.com/watch?v=${id}`;
  const updated = [
    { title, url: videoURL, date: new Date().toLocaleString() },
    ...history.filter(item => item.url !== videoURL)
  ].slice(0, 30);

  saveData("youtubeHistory", updated);

  document.querySelectorAll(".window[data-app='youtube']").forEach(renderYoutubeHistory);
}

function searchYouTube(query) {
  const value = String(query || "").trim();
  if (!value) {
    notify("Enter something to search for.");
    return;
  }
  window.open(
    "https://www.youtube.com/results?search_query=" + encodeURIComponent(value),
    "_blank",
    "noopener"
  );
}

function renderYoutubeHistory(windowElement) {
  const list = $("#youtubeHistory", windowElement);
  if (!list) return;

  const history = loadData("youtubeHistory", []);
  list.innerHTML = history.length
    ? history.map(item => `
      <div class="history-item">
        <strong>${escapeHTML(item.title)}</strong>
        <div>${escapeHTML(item.date)}</div>
        <button class="app-button" data-history-url="${escapeHTML(item.url)}" data-history-title="${escapeHTML(item.title)}">Play again</button>
      </div>
    `).join("")
    : "<p>No watch history yet.</p>";
}

function createPlaylist(windowElement) {
  const nameInput = $("#playlistName", windowElement);
  const name = nameInput.value.trim();
  if (!name) return notify("Enter a playlist name.");

  const playlists = loadData("playlists", []);
  playlists.push({ name, videos: [] });
  saveData("playlists", playlists);
  nameInput.value = "";
  renderPlaylists(windowElement);
  notify("Playlist created.");
}

function renderPlaylists(windowElement) {
  const list = $("#playlistList", windowElement);
  if (!list) return;

  const playlists = loadData("playlists", []);
  list.innerHTML = playlists.length
    ? playlists.map((playlist, index) => `
      <div class="playlist-item">
        <strong>${escapeHTML(playlist.name)}</strong>
        <p>${playlist.videos.length} saved video(s)</p>
        <button class="app-button" data-add-current="${index}">Add current video</button>
        <button class="app-button" data-delete-playlist="${index}">Delete</button>
      </div>
    `).join("")
    : "<p>No playlists yet.</p>";
}

document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add-current]");
  if (addButton) {
    const playlists = loadData("playlists", []);
    const index = Number(addButton.dataset.addCurrent);
    const input = document.querySelector(".window[data-app='youtube'] #youtubeInput");
    const id = getYouTubeId(input?.value || "");

    if (!id || !playlists[index]) {
      notify("Paste a valid video link first.");
      return;
    }

    const url = `https://www.youtube.com/watch?v=${id}`;
    playlists[index].videos.push(url);
    saveData("playlists", playlists);
    document.querySelectorAll(".window[data-app='youtube']").forEach(renderPlaylists);
    notify("Video added to playlist.");
  }

  const deleteButton = event.target.closest("[data-delete-playlist]");
  if (deleteButton) {
    const playlists = loadData("playlists", []);
    playlists.splice(Number(deleteButton.dataset.deletePlaylist), 1);
    saveData("playlists", playlists);
    document.querySelectorAll(".window[data-app='youtube']").forEach(renderPlaylists);
  }
});

/* NOVA Arcade */

function addGame(windowElement) {
  const name = $("#gameName", windowElement).value.trim();
  const url = $("#gameURL", windowElement).value.trim();

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
  } catch {
    notify("Enter a valid game website URL.");
    return;
  }

  if (!name) return notify("Enter a game name.");

  const games = loadData("games", []);
  games.push({ name, url });
  saveData("games", games);
  $("#gameName", windowElement).value = "";
  $("#gameURL", windowElement).value = "";
  renderGames(windowElement);
  notify("Game added to NOVA Arcade.");
}

function renderGames(windowElement) {
  const list = $("#gameList", windowElement);
  if (!list) return;

  const games = loadData("games", []);
  list.innerHTML = games.length
    ? games.map((game, index) => `
      <div class="file-item">
        🎮 ${escapeHTML(game.name)}
        <button class="app-button" data-launch-game="${index}">Launch</button>
        <button class="app-button" data-remove-game="${index}">Remove</button>
      </div>
    `).join("")
    : "<p>No games added yet.</p>";
}

document.addEventListener("click", event => {
  const launch = event.target.closest("[data-launch-game]");
  if (launch) {
    const games = loadData("games", []);
    const game = games[Number(launch.dataset.launchGame)];
    if (game) window.open(game.url, "_blank", "noopener");
  }

  const remove = event.target.closest("[data-remove-game]");
  if (remove) {
    const games = loadData("games", []);
    games.splice(Number(remove.dataset.removeGame), 1);
    saveData("games", games);
    document.querySelectorAll(".window[data-app='arcade']").forEach(renderGames);
  }
});

/* Widgets and settings */

function saveCity(windowElement) {
  const city = $("#weatherCity", windowElement).value.trim();
  if (!city) return notify("Enter a city name.");
  saveData("weatherCity", city);
  $("#weatherText").textContent = city + " — weather not connected";
  $("#cityStatus", windowElement).textContent = "City saved on this device.";
}

function saveSettings(windowElement) {
  const settings = {
    accent: $("#accentChoice", windowElement).value,
    rain: $("#rainToggle", windowElement).checked,
    stars: $("#starsToggle", windowElement).checked
  };

  saveData("settings", settings);
  applySettings(settings);
  notify("NOVA settings saved.");
}

function applySettings(settings) {
  document.documentElement.style.setProperty("--accent", settings.accent);
  $(".rain").style.display = settings.rain ? "block" : "none";
  $(".stars").style.display = settings.stars ? "block" : "none";
}

applySettings(loadData("settings", {
  accent: "#8b5cff",
  rain: true,
  stars: true
}));

/* Version checking for GitHub Pages */

async function checkForUpdates(showMessage = false) {
  const status = document.querySelector(".window[data-app='settings'] #updateStatus");

  try {
    const response = await fetch("version.json?check=" + Date.now(), {
      cache: "no-store"
    });

    if (!response.ok) throw new Error("Version file unavailable.");

    const data = await response.json();
    if (!data.version) throw new Error("Version number missing.");

    const installed = localStorage.getItem("nova_installed_version");

    if (!installed) {
      localStorage.setItem("nova_installed_version", NOVA_VERSION);
    } else if (data.version !== installed) {
      if (status) status.textContent = "A new NOVA OS version is available.";
      if (!sessionStorage.getItem("nova_reloaded")) {
        sessionStorage.setItem("nova_reloaded", "yes");
        localStorage.setItem("nova_installed_version", data.version);
        location.reload();
        return;
      }
    } else if (showMessage && status) {
      status.textContent = "NOVA OS is up to date.";
    }
  } catch (error) {
    if (showMessage) {
      if (status) status.textContent = "Could not check updates. Try again later.";
      else notify("Update check unavailable.");
    }
  }
}

checkForUpdates(false);
setInterval(() => checkForUpdates(false), 45000);

/* Keyboard shortcuts */

document.addEventListener("keydown", event => {
  if (event.altKey && event.key === "Tab") {
    event.preventDefault();
    const windows = [...document.querySelectorAll(".window:not(.minimized)")];
    if (windows.length > 1) {
      const current = windows.sort((a, b) =>
        Number(b.style.zIndex) - Number(a.style.zIndex)
      );
      focusWindow(current[1]);
    }
  }

  if (event.key === "Escape") {
    $("#startMenu").classList.add("hidden");
  }
});

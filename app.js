
const $ = s => document.querySelector(s);

// ==========================================
// SYNTH OS STARTUP SYSTEM
// ==========================================

const startupFlow = $("#startupFlow");
const loadingScreen = $("#loadingScreen");
const welcomeScreen = $("#welcomeScreen");
const profileScreen = $("#profileScreen");

let chosenAvatar = "🕶️";

function showFlowScreen(screen) {
    [loadingScreen, welcomeScreen, profileScreen].forEach(s => {
        s.hidden = true;
    });

    screen.hidden = false;
}

function enterDesktop(name, avatar) {
    localStorage.setItem("synth-profile", JSON.stringify({
        name,
        avatar
    }));

    $("#menuProfileName").textContent = name;
    $("#menuAvatar").textContent = avatar;

    startupFlow.style.display = "none";
    $("#desktop").classList.add("ready");

    toast("Welcome to SYNTH OS, " + name);
}

function startProfileSetup() {
    const saved = localStorage.getItem("synth-profile");

    if (saved) {
        try {
            const p = JSON.parse(saved);

            $("#profileName").value = p.name || "";
            chosenAvatar = p.avatar || "🕶️";
            $("#profileAvatar").textContent = chosenAvatar;
        } catch {}
    }

    showFlowScreen(profileScreen);
}

// Skip startup animation
$("#skipBoot").addEventListener("click", () => {
    clearTimeout(window.synthBootTimer);
    showFlowScreen(welcomeScreen);
});

// Welcome screen
$("#welcomeContinue").onclick = startProfileSetup;

// Avatar selection
document.querySelectorAll(".avatar-choice").forEach(button => {
    button.onclick = () => {
        chosenAvatar = button.dataset.avatar;
        $("#profileAvatar").textContent = chosenAvatar;
    };
});

// Create profile
$("#createProfile").onclick = () => {
    const name = $("#profileName").value.trim();

    if (!name) {
        $("#profileName").focus();
        toast("Enter a display name first");
        return;
    }

    enterDesktop(name, chosenAvatar);
};

$("#profileName").addEventListener("keydown", e => {
    if (e.key === "Enter") {
        $("#createProfile").click();
    }
});

// Automatic startup transition
window.synthBootTimer = setTimeout(() => {
    if (!loadingScreen.hidden) {
        showFlowScreen(welcomeScreen);
    }
}, 3400);


// ==========================================
// WINDOW AND START MENU SYSTEM
// ==========================================

const menu = $("#startMenu");
const win = $("#appWindow");
const body = $("#windowBody");
const title = $("#windowTitle");

const appNames = {
    files: "File Explorer",
    notes: "SYNTH Notes",
    calculator: "Calculator",
    gallery: "Gallery",
    media: "Media Player",
    pdf: "PDF Viewer",
    browser: "Browser",
    youtube: "SYNTH YouTube",
    games: "SYNTH Arcade",
    settings: "Control Center",
    widgets: "Desktop Widgets",
    system: "System Information",
    power: "Power"
};

// Notification message
function toast(message) {
    const t = $("#toast");

    t.textContent = message;
    t.style.display = "block";

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        t.style.display = "none";
    }, 2200);
}

// Start menu
function toggleMenu(force) {
    menu.classList.toggle(
        "open",
        force ?? !menu.classList.contains("open")
    );

    if (menu.classList.contains("open")) {
        $("#appSearch").focus();
    }
}


// ==========================================
// OPEN APPLICATIONS
// ==========================================

function openApp(id) {
    if (!appNames[id]) return;

    toggleMenu(false);

    title.textContent = "SYNTH OS / " + appNames[id];

    win.classList.add("open");
    win.dataset.app = id;

    const content = {

        files: `
            <h2>File Explorer</h2>
            <p>Choose a local file with your permission.</p>
            <input type="file" id="localFile" multiple>
            <p id="fileResult">No files selected.</p>
        `,

        notes: `
            <h2>SYNTH Notes</h2>
            <p>Your notes are saved in this browser on this device.</p>
            <textarea id="noteText" placeholder="Start writing..."></textarea>
            <p><button id="saveNote">Save note</button></p>
        `,

        calculator: `
            <h2 style="text-align:center">SYNTH Calculator</h2>

            <div class="calc">
                <input id="calcDisplay" readonly value="0">

                <button data-key="7">7</button>
                <button data-key="8">8</button>
                <button data-key="9">9</button>
                <button data-key="/">÷</button>

                <button data-key="4">4</button>
                <button data-key="5">5</button>
                <button data-key="6">6</button>
                <button data-key="*">×</button>

                <button data-key="1">1</button>
                <button data-key="2">2</button>
                <button data-key="3">3</button>
                <button data-key="-">−</button>

                <button data-key="C">C</button>
                <button data-key="0">0</button>
                <button data-key="=">=</button>
                <button data-key="+">+</button>
            </div>
        `,

        gallery: `
            <h2>Gallery</h2>
            <p>Open an image from your device.</p>
            <input type="file" id="imageFile" accept="image/*">
            <div id="imagePreview"></div>
        `,

        media: `
            <h2>Media Player</h2>
            <p>Select a local audio or video file.</p>
            <input type="file" id="mediaFile" accept="audio/*,video/*">
            <div id="mediaPreview"></div>
        `,

        pdf: `
            <h2>PDF Viewer</h2>
            <p>Select a PDF file.</p>
            <input type="file" id="pdfFile" accept="application/pdf">
        `,

        browser: `
            <h2>Browser</h2>
            <p>Open a website in a new tab.</p>

            <input
                id="siteUrl"
                placeholder="https://example.com"
                style="width:100%;padding:12px;background:#080e2b;color:white;border:1px solid #3c70b6;border-radius:8px"
            >

            <p><button id="goSite">Open website</button></p>
        `,

        youtube: `
            <div class="youtube-panel">

                <div>
                    <h2 style="margin:0 0 5px;color:#fff">
                        ▶ SYNTH
                        <span style="color:#ff526c">YouTube</span>
                    </h2>

                    <p class="youtube-help">
                        Search YouTube or paste a video link to watch it here.
                    </p>
                </div>

                <div class="youtube-row">
                    <input
                        class="youtube-input"
                        id="ytSearch"
                        placeholder="Search YouTube videos..."
                    >

                    <button class="youtube-action" id="ytSearchBtn">
                        Search
                    </button>
                </div>

                <div class="youtube-row">
                    <input
                        class="youtube-input"
                        id="ytUrl"
                        placeholder="Paste a YouTube video URL or video ID"
                    >

                    <button class="youtube-action" id="ytLoadBtn">
                        Watch
                    </button>
                </div>

                <div class="youtube-player" id="ytPlayer">
                    <div style="height:100%;display:grid;place-items:center;color:#8297c5;text-align:center;padding:20px">
                        Your video will appear here.
                    </div>
                </div>

                <div class="youtube-row">
                    <button
                        class="youtube-action"
                        id="ytDirectBtn"
                        hidden
                    >
                        Open video on YouTube
                    </button>
                </div>

                <div class="youtube-help" id="ytMessage">
                    For best embedded playback, open SYNTH OS from its HTTPS GitHub Pages address.
                </div>

            </div>
        `,

        games: `
            <h2>SYNTH Arcade</h2>

            <p>Choose an arcade game.</p>

            <div class="app-grid">
                <button class="app-tile" id="reactionGame">
                    <span class="glyph">⚡</span>
                    Neon Reflex
                </button>

                <button class="app-tile" id="diceGame">
                    <span class="glyph">🎲</span>
                    Dice Roll
                </button>
            </div>

            <p id="gameResult"></p>
        `,

        settings: `
            <h2>Control Center</h2>

            <p>Personalize your SYNTH OS desktop.</p>

            <label>
                Accent color
                <input type="color" id="accentColor" value="#29dcff">
            </label>

            <p>
                <label>
                    <input type="checkbox" id="rainCheck" checked>
                    Animated rain
                </label>
            </p>

            <p>
                <button id="wallpaperBtn">Restore city scene</button>
            </p>

            <p>
                <button id="switchProfile">Switch profile</button>
            </p>
        `,

        widgets: `
            <h2>Desktop Widgets</h2>
            <p>City clock, night-rain ambience, and system status are displayed on the desktop.</p>
            <p>Rain animation can be toggled from the taskbar.</p>
        `,

        system: `
            <h2>System Information</h2>
            <p><b>Edition:</b> SYNTH OS Preview 1.4</p>
            <p><b>Platform:</b> Browser-based desktop</p>
            <p><b>Storage:</b> Local browser storage</p>
            <p><b>Hosting:</b> Static GitHub Pages compatible</p>
        `,

        power: `
            <h2>Power</h2>
            <p>This is a browser simulation. It cannot shut down your actual computer.</p>
            <button id="sleepBtn">Simulate sleep</button>
        `
    };

    body.innerHTML = content[id] || "<p>Coming soon.</p>";

    wireApp(id);
}


// ==========================================
// APPLICATION FUNCTIONS
// ==========================================

function wireApp(id) {

    // NOTES
    if (id === "notes") {
        const n = $("#noteText");

        n.value = localStorage.getItem("synth-note") || "";

        $("#saveNote").onclick = () => {
            localStorage.setItem("synth-note", n.value);
            toast("Note saved on this device");
        };
    }

    // FILE EXPLORER
    if (id === "files") {
        $("#localFile").onchange = e => {
            $("#fileResult").textContent =
                [...e.target.files].map(f => f.name).join(", ") ||
                "No files selected.";
        };
    }

    // GALLERY
    if (id === "gallery") {
        $("#imageFile").onchange = e => {
            const f = e.target.files[0];

            if (!f) return;

            const u = URL.createObjectURL(f);

            $("#imagePreview").innerHTML = `
                <img
                    src="${u}"
                    style="max-width:100%;max-height:240px;margin-top:14px;border-radius:10px"
                >
            `;
        };
    }

    // MEDIA PLAYER
    if (id === "media") {
        $("#mediaFile").onchange = e => {
            const f = e.target.files[0];

            if (!f) return;

            const u = URL.createObjectURL(f);

            const el = document.createElement(
                f.type.startsWith("video") ? "video" : "audio"
            );

            el.src = u;
            el.controls = true;
            el.style.maxWidth = "100%";
            el.style.display = "block";
            el.style.marginTop = "12px";

            $("#mediaPreview").replaceChildren(el);
        };
    }

    // PDF VIEWER
    if (id === "pdf") {
        $("#pdfFile").onchange = e => {
            const f = e.target.files[0];

            if (f) {
                window.open(
                    URL.createObjectURL(f),
                    "_blank",
                    "noopener"
                );
            }
        };
    }

    // BROWSER
    if (id === "browser") {
        $("#goSite").onclick = () => {
            let u = $("#siteUrl").value.trim();

            if (!u) return;

            if (!/^https?:\/\//i.test(u)) {
                u = "https://" + u;
            }

            window.open(u, "_blank", "noopener");
        };
    }

    // ======================================
    // SYNTH YOUTUBE
    // ======================================

    if (id === "youtube") {

        let currentVideoUrl = "";

        // Search YouTube
        const search = () => {
            const q = $("#ytSearch").value.trim();

            if (!q) {
                toast("Enter something to search for");
                return;
            }

            const searchUrl =
                "https://www.youtube.com/results?" +
                new URLSearchParams({
                    search_query: q
                }).toString();

            window.open(searchUrl, "_blank", "noopener");
        };

        $("#ytSearchBtn").onclick = search;

        $("#ytSearch").addEventListener("keydown", e => {
            if (e.key === "Enter") search();
        });

        // Extract YouTube video ID
        function getVideoId(value) {
            const raw = value.trim();

            if (/^[A-Za-z0-9_-]{11}$/.test(raw)) {
                return raw;
            }

            try {
                const u = new URL(raw);

                if (
                    u.hostname === "youtu.be" ||
                    u.hostname.endsWith(".youtu.be")
                ) {
                    return u.pathname.split("/").filter(Boolean)[0] || "";
                }

                if (
                    u.hostname === "youtube.com" ||
                    u.hostname.endsWith(".youtube.com")
                ) {
                    if (u.pathname === "/watch") {
                        return u.searchParams.get("v") || "";
                    }

                    const parts = u.pathname.split("/").filter(Boolean);

                    if (["embed", "shorts", "live"].includes(parts[0])) {
                        return parts[1] || "";
                    }
                }

            } catch {}

            return "";
        }

        // Load embedded video
        const load = () => {
            const id = getVideoId($("#ytUrl").value);

            if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
                toast("That doesn't look like a valid YouTube video link");
                return;
            }

            currentVideoUrl =
                "https://www.youtube.com/watch?v=" +
                encodeURIComponent(id);

            const frame = document.createElement("iframe");

            const params = new URLSearchParams();

            // Send the website origin when hosted online.
            if (
                location.protocol === "https:" ||
                location.protocol === "http:"
            ) {
                params.set("origin", location.origin);
            }

            frame.src =
                "https://www.youtube.com/embed/" +
                encodeURIComponent(id) +
                (params.toString() ? "?" + params.toString() : "");

            frame.title = "YouTube video player";

            frame.allow =
                "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

            frame.referrerPolicy = "origin";
            frame.allowFullscreen = true;

            $("#ytPlayer").replaceChildren(frame);

            if (location.protocol === "file:") {
                $("#ytMessage").textContent =
                    "You're opening SYNTH OS directly from a ZIP. Local file pages may not provide the website referrer YouTube requires. Try opening SYNTH OS from its HTTPS GitHub Pages website.";
            } else {
                $("#ytMessage").textContent =
                    "If YouTube still shows Error 153, the browser or network may be blocking the required player request, or the video may not allow embedding.";
            }

            $("#ytDirectBtn").hidden = false;
        };

        $("#ytLoadBtn").onclick = load;

        $("#ytUrl").addEventListener("keydown", e => {
            if (e.key === "Enter") load();
        });

        // Direct YouTube fallback
        $("#ytDirectBtn").onclick = () => {
            if (currentVideoUrl) {
                window.open(
                    currentVideoUrl,
                    "_blank",
                    "noopener"
                );
            }
        };
    }

    // ======================================
    // CALCULATOR
    // ======================================

    if (id === "calculator") {
        let v = "";

        $("#appWindow").querySelectorAll("[data-key]").forEach(b => {

            b.onclick = () => {
                const k = b.dataset.key;

                if (k === "C") {
                    v = "";
                }

                else if (k === "=") {
                    try {
                        if (!/^[0-9+*/.() -]+$/.test(v)) {
                            throw 0;
                        }

                        v = String(
                            Function('"use strict";return (' + v + ')')()
                        );

                    } catch {
                        v = "Error";
                    }
                }

                else if (v === "Error") {
                    v = k;
                }

                else {
                    v += k;
                }

                $("#calcDisplay").value = v || "0";
            };

        });
    }

    // ======================================
    // SETTINGS
    // ======================================

    if (id === "settings") {

        const c = $("#accentColor");

        c.oninput = () => {
            document.documentElement.style.setProperty(
                "--cyan",
                c.value
            );

            document.documentElement.style.setProperty(
                "--line",
                c.value + "aa"
            );
        };

        $("#rainCheck").onchange = e => {
            $("#rain").style.display =
                e.target.checked ? "block" : "none";
        };

        $("#wallpaperBtn").onclick = () => {
            toast("City scene is already active");
        };

        $("#switchProfile").onclick = () => {
            win.classList.remove("open");
            startupFlow.style.display = "flex";
            startProfileSetup();
        };
    }

    // ======================================
    // ARCADE
    // ======================================

    if (id === "games") {

        if ($("#reactionGame")) {
            $("#reactionGame").onclick = () => {
                const r = Math.floor(Math.random() * 900) + 100;

                $("#gameResult").textContent =
                    "Neon Reflex score seed: " + r +
                    " — mini-game coming soon!";
            };
        }

        if ($("#diceGame")) {
            $("#diceGame").onclick = () => {
                $("#gameResult").textContent =
                    "You rolled a " +
                    (Math.floor(Math.random() * 6) + 1) +
                    "!";
            };
        }
    }

    // ======================================
    // POWER
    // ======================================

    if (id === "power") {
        $("#sleepBtn").onclick = () => {
            document.body.style.filter = "brightness(.15)";

            setTimeout(() => {
                document.body.style.filter = "";
            }, 1800);

            toast("Wake sequence complete");
        };
    }
}


// ==========================================
// TASKBAR AND WINDOW CONTROLS
// ==========================================

$("#startBtn").onclick = () => toggleMenu();

$("#close").onclick = () => {
    win.classList.remove("open");
};

$("#minimize").onclick = () => {
    win.classList.remove("open");
};

$("#maximize").onclick = () => {
    win.classList.toggle("maximized");
};

// Desktop, Start Menu, and taskbar app buttons
document.querySelectorAll("[data-app]").forEach(el => {
    el.addEventListener("click", () => {
        openApp(el.dataset.app);
    });
});

// Search applications
$("#appSearch").addEventListener("input", e => {
    const q = e.target.value.toLowerCase();

    document.querySelectorAll(".app-tile").forEach(tile => {
        tile.style.display =
            tile.textContent.toLowerCase().includes(q)
                ? "flex"
                : "none";
    });
});

// All apps
$("#allApps").onclick = () => {
    $("#appSearch").value = "";

    document.querySelectorAll(".app-tile").forEach(tile => {
        tile.style.display = "flex";
    });

    $("#appSearch").focus();
};

// Power shortcut
$("#powerBtn").onclick = () => openApp("power");

// Rain toggle
$("#rainToggle").onclick = () => {
    $("#rain").style.display =
        $("#rain").style.display === "none" ? "block" : "none";

    toast("Rain effect toggled");
};


// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================

document.addEventListener("keydown", e => {

    if (e.key === "Escape") {
        toggleMenu(false);
        win.classList.remove("open");
    }

    if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === " "
    ) {
        toggleMenu(true);
    }

});


// ==========================================
// LIVE CLOCK AND DATE
// ==========================================

function updateClock() {
    const d = new Date();

    const time = d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    const date = d.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    $("#clock").innerHTML = time + "<br>" + date;

    $("#widgetTime").textContent = time;
    $("#widgetDate").textContent = date;
}

updateClock();

setInterval(updateClock, 1000);

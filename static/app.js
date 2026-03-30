lucide.createIcons();

let isListening = false;
let isPlaying = false;
const video = document.getElementById("videoPlayer");

// UI Elements
const micBtn = document.getElementById("micBtn");
const micBtnText = document.getElementById("micBtnText");
const statusMsg = document.getElementById("statusMsg");
const log = document.getElementById("log");
const manualTextInput = document.getElementById("manualText");
const chipsContainer = document.getElementById("chipsContainer");
const emptyState = document.getElementById("emptyState");
const currentWordLabel = document.getElementById("currentWordLabel");
const fallbackOverlay = document.getElementById("fallbackText");

// Prevent Google translation popups
manualTextInput.setAttribute("translate", "no");
manualTextInput.setAttribute("spellcheck", "false");
manualTextInput.classList.add("notranslate");

function addLog(msg, type = "info") {
    const p = document.createElement("p");
    p.className = type === "error" ? "text-red-500" : "text-slate-500";
    p.innerText = `> ${msg}`;
    log.prepend(p);
}

function updateMicUI(on) {
    if (on) {
        micBtn.classList.replace("bg-indigo-600", "bg-red-500");
        micBtnText.innerText = "Stop Listening";
        statusMsg.innerText = "Listening...";
        statusMsg.classList.add("text-red-500");
    } else {
        micBtn.classList.replace("bg-red-500", "bg-indigo-600");
        micBtnText.innerText = "Start Listening";
        statusMsg.innerText = "Standby";
        statusMsg.classList.remove("text-red-500");
    }
}

// ================= CHIPS (Sequence Display) =================
function renderChips(signs) {
    if (!chipsContainer) return;
    chipsContainer.innerHTML = "";

    signs.forEach((s, index) => {
        const div = document.createElement("div");
        div.id = `chip-${index}`;
        div.className = "px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-600 shadow-sm transition-all";
        div.innerText = s.word;

        if (!s.video) {
            div.classList.add("opacity-40", "border-dashed", "border-red-200");
        }
        chipsContainer.appendChild(div);
    });
}

// ================= PROCESS =================
async function processManual() {
    const text = manualTextInput.value;
    if (!text.trim() || isPlaying) return;

    addLog(`Analyzing: "${text}"`);

    try {
        const res = await fetch("/nlp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });
        const data = await res.json();

        renderChips(data.signs);
        await playVideos(data.signs);
    } catch (err) {
        addLog("Server connection error", "error");
    }
}

// ================= VIDEO & OVERLAY LOGIC =================
async function playVideos(signs) {
    if (isPlaying) return;
    isPlaying = true;

    const duration = document.getElementById("timingSlider").value;
    if (emptyState) emptyState.style.display = "none";

    for (let i = 0; i < signs.length; i++) {
        const s = signs[i];
        const chip = document.getElementById(`chip-${i}`);

        // Update Labels
        if (currentWordLabel) {
            currentWordLabel.innerText = s.word;
            currentWordLabel.style.opacity = "1";
        }
        if (chip) chip.classList.add("chip-active");

        if (s.video) {
            // Video found: Hide text overlay and play
            fallbackOverlay.classList.add("hidden");
            video.style.display = "block";
            await playSingleVideo(s.video);
        } else {
            // Video missing: Show text overlay
            video.style.display = "none";
            fallbackOverlay.innerText = s.word;
            fallbackOverlay.classList.remove("hidden");

            await new Promise(r => setTimeout(r, duration));
            
            fallbackOverlay.classList.add("hidden");
            video.style.display = "block";
        }

        if (chip) chip.classList.remove("chip-active");
    }

    // 🔥 RESET SCREEN AFTER ALL WORDS
if (currentWordLabel) currentWordLabel.style.opacity = "0";

// stop video completely
video.pause();
video.src = "";

// hide overlay
fallbackOverlay.classList.add("hidden");

// show idle screen
if (emptyState) emptyState.style.display = "flex";

isPlaying = false;
}

function playSingleVideo(src) {
    return new Promise((resolve) => {
        video.src = src;
        video.onended = () => resolve();
        video.onerror = () => resolve();
        video.load();
        video.play().catch(() => resolve());
    });
}

// ================= CONTINUOUS SPEECH RECOGNITION =================
let recognition;
if (window.SpeechRecognition || window.webkitSpeechRecognition) {
    const SpeechLib = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechLib();
    
    recognition.continuous = true;     // 🔥 Keep listening
    recognition.interimResults = true;  // 🔥 Show text as you speak

    recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                manualTextInput.value = transcript;
                processManual(); // Process automatically when a sentence finishes
            } else {
                interimTranscript += transcript;
                manualTextInput.value = interimTranscript; // Live update
            }
        }
        document.getElementById("textOut").innerText = manualTextInput.value;
    };

    recognition.onend = () => {
        if (isListening) recognition.start(); // Auto-restart if toggle is on
    };
}

window.toggleMic = () => {
    if (!recognition) return alert("Speech not supported");
    isListening = !isListening;
    if (isListening) {
        recognition.start();
        updateMicUI(true);
        if (emptyState) emptyState.style.display = "none";
    } else {
        recognition.stop();
        updateMicUI(false);
    }
};

window.processManual = processManual;
window.clearText = () => { manualTextInput.value = ""; };
window.updateTimingLabel = (val) => {
    document.getElementById("timingVal").innerText = (val / 1000).toFixed(1) + "s";
};
const body = document.body;
const themeSelect = document.getElementById("themePreference");
const accentSelect = document.getElementById("accentStyle");
const compactMode = document.getElementById("compactMode");
const settingsPanel = document.getElementById("settingsPanel");
const settingsToggle = document.getElementById("settingsToggle");
const themeCycleBtn = document.getElementById("themeCycleBtn");

function applyTheme(value) {
    if (!value) {
        return;
    }
    body.dataset.theme = value;
    if (themeSelect) {
        themeSelect.value = value;
    }
}

function applyAccent(value) {
    if (!value) {
        return;
    }
    body.dataset.accent = value;
}

if (themeSelect) {
    themeSelect.addEventListener("change", (event) => applyTheme(event.target.value));
}

if (accentSelect) {
    accentSelect.addEventListener("change", (event) => applyAccent(event.target.value));
}

if (compactMode) {
    compactMode.addEventListener("change", () => {
        body.classList.toggle("compact-mode", compactMode.checked);
    });
}

if (settingsToggle && settingsPanel) {
    settingsToggle.addEventListener("click", () => {
        settingsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (themeCycleBtn) {
    const themeOrder = ["system", "light", "dark"];
    themeCycleBtn.addEventListener("click", () => {
        const currentTheme = body.dataset.theme || "system";
        const currentIndex = themeOrder.indexOf(currentTheme);
        const nextTheme = themeOrder[(currentIndex + 1) % themeOrder.length];
        applyTheme(nextTheme);
    });
}

applyTheme(body.dataset.theme || "system");
applyAccent(body.dataset.accent || "teal");

const chatbotOverlay = document.getElementById("chatbotOverlay");
const chatbotFab = document.getElementById("chatbotFab");
const chatbotClose = document.getElementById("chatbotClose");
const chatbotMinimize = document.getElementById("chatbotMinimize");
const chatbotInput = document.getElementById("chatbotInput");
const chatbotSend = document.getElementById("chatbotSend");
const chatbotMessages = document.getElementById("chatbotMessages");
const chatbotQuickActions = document.getElementById("chatbotQuickActions");

let chatbotState = "open";

function openChatbot() {
    if (!chatbotOverlay) return;
    chatbotOverlay.classList.remove("hidden", "minimized");
    chatbotOverlay.style.display = "";
    chatbotFab.classList.add("active");
    chatbotState = "open";
    if (chatbotInput) chatbotInput.focus();
}

function minimizeChatbot() {
    if (!chatbotOverlay) return;
    chatbotOverlay.classList.add("minimized");
    chatbotFab.classList.remove("active");
    chatbotState = "minimized";
}

function closeChatbot() {
    if (!chatbotOverlay) return;
    chatbotOverlay.classList.add("hidden");
    chatbotOverlay.style.display = "none";
    chatbotFab.classList.remove("active");
    chatbotState = "closed";
}

function restoreChatbot() {
    if (chatbotState === "closed") {
        openChatbot();
    } else if (chatbotState === "minimized") {
        openChatbot();
    }
}

if (chatbotFab) {
    chatbotFab.addEventListener("click", restoreChatbot);
}

if (chatbotClose) {
    chatbotClose.addEventListener("click", closeChatbot);
}

if (chatbotMinimize) {
    chatbotMinimize.addEventListener("click", minimizeChatbot);
}

function addMessage(text, sender) {
    if (!chatbotMessages) return;
    const wrapper = document.createElement("div");
    wrapper.className = "chatbot-message " + sender;
    const p = document.createElement("p");
    p.textContent = text;
    wrapper.appendChild(p);
    chatbotMessages.appendChild(wrapper);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function showLoading() {
    if (!chatbotMessages) return null;
    const typing = document.createElement("div");
    typing.className = "chatbot-message bot loading";
    const p = document.createElement("p");
    p.textContent = "Thinking…";
    typing.appendChild(p);
    chatbotMessages.appendChild(typing);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return typing;
}

function sendMessage(text) {
    if (!text || !text.trim()) return;
    addMessage(text.trim(), "user");
    if (chatbotInput) chatbotInput.value = "";

    const loading = showLoading();

    fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
    })
        .then((res) => {
            if (!res.ok) throw new Error("Server error");
            return res.json();
        })
        .then((data) => {
            if (loading && loading.parentNode) loading.parentNode.removeChild(loading);
            addMessage(data.response || "Sorry, I didn't get a response.", "bot");
        })
        .catch(() => {
            if (loading && loading.parentNode) loading.parentNode.removeChild(loading);
            addMessage("Oops! Something went wrong. Please check your connection and try again.", "bot");
        });
}

if (chatbotSend) {
    chatbotSend.addEventListener("click", () => {
        sendMessage(chatbotInput ? chatbotInput.value : "");
    });
}

if (chatbotInput) {
    chatbotInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            sendMessage(chatbotInput.value);
        }
    });
}

if (chatbotQuickActions) {
    chatbotQuickActions.addEventListener("click", (e) => {
        const btn = e.target.closest(".quick-btn");
        if (btn && btn.dataset.question) {
            sendMessage(btn.dataset.question);
        }
    });
}

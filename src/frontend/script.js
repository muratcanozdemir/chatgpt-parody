const chatWindow = document.getElementById('chat-window');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const modelSelect = document.getElementById('model-select');
const promptPanel = document.getElementById('prompt-panel');
const togglePromptBtn = document.getElementById('toggle-prompt');
const apiKeyInput = document.getElementById('api-key');
const systemPromptInput = document.getElementById('system-prompt');
const temperatureInput = document.getElementById('temperature');
const temperatureValue = document.getElementById('temperature-value');
const usernameInput = document.getElementById('username');

let messages = [];

function askForUsername() {
    let saved = localStorage.getItem('username');
    if (saved) {
        usernameInput.value = saved;
        return;
    }
    let uname = prompt("Choose your username (leave blank for random):") || ("user" + Math.floor(Math.random()*1000));
    usernameInput.value = uname;
    localStorage.setItem('username', uname);
}
askForUsername();

usernameInput.onchange = function() {
    localStorage.setItem('username', usernameInput.value || "user" + Math.floor(Math.random()*1000));
}

function addMessage(role, content) {
    const div = document.createElement('div');
    div.className = role;
    if (role === 'user') {
        div.textContent = usernameInput.value + ": " + content;
    } else {
        div.textContent = "Bot: " + content;
    }
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

temperatureInput.oninput = function() {
    temperatureValue.textContent = temperatureInput.value;
};

async function typeOutMessage(content) {
    const div = document.createElement('div');
    div.className = 'assistant';
    chatWindow.appendChild(div);
    let i = 0;
    while (i < content.length) {
        div.textContent = "Bot: " + content.slice(0, i+1);
        await new Promise(res => setTimeout(res, 10 + Math.random()*35));
        i++;
    }
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

sendBtn.onclick = async function() {
    const userMsg = chatInput.value.trim();
    if (!userMsg) return;
    addMessage('user', userMsg);
    messages.push({ role: "user", content: userMsg });

    sendBtn.disabled = true;
    chatInput.value = '';

    const model = modelSelect.value;
    const api_key = apiKeyInput.value;
    const system_prompt = systemPromptInput.value;
    const temperature = parseFloat(temperatureInput.value);
    const username = usernameInput.value || ("user" + Math.floor(Math.random()*1000));

    const resp = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, api_key, system_prompt, temperature, username })
    });
    const data = await resp.json();
    await typeOutMessage(data.reply);
    messages.push({ role: "assistant", content: data.reply });
    sendBtn.disabled = false;
};

chatInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") sendBtn.onclick();
});

// Prompt engineering panel toggle
togglePromptBtn.onclick = function() {
    promptPanel.style.display = (promptPanel.style.display === "none") ? "block" : "none";
};

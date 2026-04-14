// ============================================
// CONFIGURE SEU PIPELINE AQUI
// ============================================
const PIPELINE_URL = "/api";
const PIPELINE_APIKEY = "";
// ============================================

const SCENARIOS = [
  {
    title: "Cartão Clonado",
    icon: "🔒",
    color: "#ef4444",
    steps: [
      { q: "Oi, acho que clonaram meu cartão, vi umas compras estranhas", label: "1. Reportar" },
      { q: "Já bloqueei o cartão, como contesto as compras?", label: "2. Contestar" },
      { q: "Outra coisa, quero aumentar meu limite quando chegar o cartão novo", label: "3. Novo pedido" }
    ]
  },
  {
    title: "Pix & Limites",
    icon: "💸",
    color: "#10b981",
    steps: [
      { q: "Como faço um Pix pra alguém que só tem CPF?", label: "1. Dúvida Pix" },
      { q: "Qual meu limite de Pix à noite?", label: "2. Limite noturno" },
      { q: "Quero aumentar esse limite, como faço?", label: "3. Aumento" }
    ]
  },
  {
    title: "Dívida & Crédito",
    icon: "📊",
    color: "#f59e0b",
    steps: [
      { q: "Tô usando o cheque especial faz 3 meses, preciso de ajuda", label: "1. Problema" },
      { q: "Consigo renegociar essa dívida? Em quantas vezes?", label: "2. Renegociar" },
      { q: "Fechado, vou fazer pelo app. Depois disso posso pedir cartão de crédito?", label: "3. Novo produto" }
    ]
  },
  {
    title: "Conta Nova",
    icon: "📱",
    color: "#6366f1",
    steps: [
      { q: "Quero abrir uma conta digital, o que preciso?", label: "1. Requisitos" },
      { q: "Demora muito pra abrir? Preciso pra hoje", label: "2. Prazo" },
      { q: "Já abri, agora como faço meu primeiro Pix?", label: "3. Primeiro uso" }
    ]
  }
];

let messages = [];
let loading = false;

// ============================================
// TAB SWITCHING
// ============================================
function switchTab(tab) {
  document.getElementById("tab-chat").style.display = tab === "chat" ? "block" : "none";
  document.getElementById("tab-arquitetura").style.display = tab === "arquitetura" ? "block" : "none";
  document.getElementById("tab-cenarios").style.display = tab === "cenarios" ? "block" : "none";

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.classList.remove("active");
    if (btn.textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === tab) {
      btn.classList.add("active");
    }
  });
}

// ============================================
// CHAT
// ============================================
function getTime() {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function renderMessages() {
  var chatBox = document.getElementById("chatBox");
  var empty = document.getElementById("chatEmpty");

  if (messages.length === 0) {
    if (!empty) {
      chatBox.innerHTML = '<div class="chat-empty" id="chatEmpty"><div class="chat-empty-icon">🏦</div><div class="chat-empty-title">Assistente Bancário</div><div class="chat-empty-sub">Faça uma pergunta ou vá em <strong style="color:#a5b4fc">Cenários</strong> para testar fluxos completos com memória</div></div>';
    }
    return;
  }

  var html = "";
  for (var i = 0; i < messages.length; i++) {
    var msg = messages[i];
    var bubbleClass = msg.error ? "msg-bubble error" : "msg-bubble " + msg.role;
    var timeClass = "msg-time " + msg.role;

    html += '<div class="msg-row ' + msg.role + '">';
    html += '<div class="' + bubbleClass + '">';
    html += '<div class="msg-text">' + escapeHtml(msg.text) + '</div>';
    html += '<div class="' + timeClass + '">' + msg.time + '</div>';
    html += '</div></div>';
  }

  if (loading) {
    html += '<div class="typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>';
  }

  chatBox.innerHTML = html;
  chatBox.scrollTop = chatBox.scrollHeight;
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML.replace(/\n/g, "<br>");
}

async function sendQuestion(text) {
  if (loading) return;

  var input = document.getElementById("chatInput");
  var question = text || input.value.trim();
  if (!question) return;

  input.value = "";
  switchTab("chat");

  var customerId = document.getElementById("customerId").value.trim() || "demo_cliente_001";

  messages.push({ role: "user", text: question, time: getTime() });
  loading = true;
  renderMessages();

  try {
    var res = await fetch(PIPELINE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": PIPELINE_APIKEY },
      body: JSON.stringify({
       
          customer_id: customerId,
          question: question
        
      })
    });

    var data = await res.json();
    var answer = data.response || (data.body && (data.body.text || data.body.response)) || JSON.stringify(data);

    messages.push({ role: "assistant", text: answer, time: getTime() });
  } catch (err) {
    messages.push({
      role: "assistant",
      text: "Erro de conexão. Verifique se a URL do pipeline está configurada.\n\nPayload enviado:\n" + JSON.stringify({ body: { customer_id: customerId, question: question } }, null, 2),
      time: getTime(),
      error: true
    });
  }

  loading = false;
  renderMessages();
}

function clearChat() {
  messages = [];
  var rand = Math.random().toString(36).slice(2, 5);
  document.getElementById("customerId").value = "demo_cliente_" + rand;
  renderMessages();
}

// ============================================
// RENDER SCENARIOS
// ============================================
function renderScenarios() {
  var grid = document.getElementById("scenariosGrid");
  var html = "";

  for (var s = 0; s < SCENARIOS.length; s++) {
    var scenario = SCENARIOS[s];
    html += '<div class="scenario-card">';
    html += '<div class="scenario-header"><span class="scenario-icon">' + scenario.icon + '</span><span class="scenario-title">' + scenario.title + '</span></div>';

    for (var q = 0; q < scenario.steps.length; q++) {
      var step = scenario.steps[q];
      html += '<button class="scenario-btn" style="--accent:' + scenario.color + '" onclick="sendQuestion(\'' + step.q.replace(/'/g, "\\'") + '\')" onmouseenter="this.style.borderColor=\'' + scenario.color + '\';this.style.background=\'#1e1e2e\'" onmouseleave="this.style.borderColor=\'#1e1e2e\';this.style.background=\'#0a0a0f\'">';
      html += '<div class="scenario-step-label" style="color:' + scenario.color + '">' + step.label + '</div>';
      html += '<div class="scenario-step-text">' + step.q + '</div>';
      html += '</button>';
    }

    html += '</div>';
  }

  grid.innerHTML = html;
}

// ============================================
// INIT
// ============================================
renderScenarios();
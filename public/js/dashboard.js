// DevBank V2 - dashboard logic (avatar, saldo, transações, pix fake, export)

const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!user || !token) {
  alert("⚠️ Faça login primeiro");
  window.location.href = "index.html";
}

// Elements
const userNameEl = document.getElementById("user-name");
const saldoEl = document.getElementById("saldo");
const depositBtn = document.getElementById("depositar-btn");
const logoutBtn = document.getElementById("logout-btn");
const historyListEl = document.getElementById("history-list");
const pixForm = document.getElementById("pix-form");
const exportCsvBtn = document.getElementById("export-csv");
const clearHistoryBtn = document.getElementById("clear-history");

const avatarImg = document.getElementById("avatar-img");
const changeAvatarBtn = document.getElementById("change-avatar-btn");
const avatarInput = document.getElementById("avatar-input");

// Init UI
userNameEl.innerText = user.name || "Usuário";

// Load avatar
const avatarDataUrl = localStorage.getItem("avatar");
if (avatarDataUrl) avatarImg.src = avatarDataUrl;

// Balance and transactions
let saldo = parseFloat(localStorage.getItem("saldo")) || 0.0;
let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");

// Helpers
const formatCurrency = (n) => {
  // show with 2 decimals and comma for decimals (Brazil style)
  return `R$ ${Number(n).toFixed(2).replace('.', ',')}`;
};

const nowISO = () => new Date().toISOString();

const saveState = () => {
  localStorage.setItem("saldo", saldo);
  localStorage.setItem("transactions", JSON.stringify(transactions));
};

const addTransaction = (type, amount, description = "", meta = {}) => {
  const tx = {
    id: `${Date.now()}-${Math.floor(Math.random()*1000)}`,
    date: nowISO(),
    type, // "deposit" | "pix-out" | "pix-in"
    amount: Number(amount),
    description,
    meta
  };
  transactions.unshift(tx); // newest first
  saveState();
  renderHistory();
  atualizarSaldo();
};

// Render functions
const atualizarSaldo = () => {
  saldoEl.innerText = formatCurrency(saldo);
};

const renderHistory = () => {
  historyListEl.innerHTML = "";
  if (transactions.length === 0) {
    historyListEl.innerHTML = "<li class='empty'>Nenhuma transação ainda.</li>";
    return;
  }

  transactions.forEach(tx => {
    const li = document.createElement("li");
    li.className = "history-item " + (tx.type === "deposit" ? "in" : tx.type === "pix-in" ? "in" : "out");
    const date = new Date(tx.date).toLocaleString();
    const sign = tx.type === "deposit" || tx.type === "pix-in" ? "+" : "-";
    li.innerHTML = `
      <div class="h-left">
        <strong class="h-type">${tx.type}</strong>
        <small class="h-date">${date}</small>
        <div class="h-desc">${tx.description || (tx.meta.recipient ? ("Para: " + tx.meta.recipient) : "")}</div>
      </div>
      <div class="h-right">
        <div class="h-amount">${sign} ${formatCurrency(tx.amount)}</div>
        <button class="del-tx" data-id="${tx.id}" title="Apagar transação">✖</button>
      </div>
    `;
    historyListEl.appendChild(li);
  });

  // attach delete handlers
  document.querySelectorAll(".del-tx").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = btn.dataset.id;
      transactions = transactions.filter(t => t.id !== id);
      saveState();
      renderHistory();
      alert("Transação removida (local).");
    });
  });
};

// Initial render
atualizarSaldo();
renderHistory();

// Deposit flow
depositBtn.addEventListener("click", () => {
  const input = prompt("Digite o valor para depositar (ex: 50.00):");
  if (input === null) return;
  const valor = parseFloat(String(input).replace(",", "."));
  if (isNaN(valor) || valor <= 0) {
    alert("Valor inválido.");
    return;
  }
  saldo = Number((saldo + valor).toFixed(2));
  addTransaction("deposit", valor, "Depósito em conta");
  alert("Depósito realizado com sucesso!");
});

// PIX form (fake)
pixForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const recip = document.getElementById("pix-recipient").value.trim();
  const amountRaw = document.getElementById("pix-amount").value.trim().replace(",", ".");
  const note = document.getElementById("pix-note").value.trim();

  if (!recip) {
    alert("Preencha o destinatário.");
    return;
  }
  const valor = parseFloat(amountRaw);
  if (isNaN(valor) || valor <= 0) {
    alert("Valor inválido.");
    return;
  }
  if (valor > saldo) {
    alert("Saldo insuficiente.");
    return;
  }

  // Simula envio: subtrai do usuário e adiciona transação "pix-out"
  saldo = Number((saldo - valor).toFixed(2));
  addTransaction("pix-out", valor, note || `PIX para ${recip}`, { recipient: recip });

  // Simula chegada do PIX para recebedor (opcional): add "pix-in" as separate tx to mimic system
  // Aqui só adicionamos uma transação local de confirmação para mostrar no histórico
  const inbound = {
    id: `${Date.now()+1}-${Math.floor(Math.random()*1000)}`,
    date: nowISO(),
    type: "pix-in",
    amount: Number(valor),
    description: `PIX recebido (simulado) para ${recip}`,
    meta: { recipient: recip }
  };
  // NOTA: não alteramos saldo para pix-in (porque não é realmente para este usuário). Só para demo, se quiser que pix-in aumente saldo, descomenta:
  // saldo = Number((saldo + valor).toFixed(2));
  transactions.unshift(inbound);
  saveState();
  renderHistory();

  alert(`PIX de ${formatCurrency(valor)} enviado para ${recip} (simulado).`);
  pixForm.reset();
});

// Avatar change
changeAvatarBtn.addEventListener("click", () => avatarInput.click());

avatarInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Escolha uma imagem válida.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    avatarImg.src = dataUrl;
    localStorage.setItem("avatar", dataUrl);
    alert("Avatar salvo!");
  };
  reader.readAsDataURL(file);
});

// Export CSV
exportCsvBtn.addEventListener("click", () => {
  if (transactions.length === 0) {
    alert("Nenhuma transação pra exportar.");
    return;
  }

  const rows = [
    ["id", "date", "type", "amount", "description", "meta"]
  ];
  transactions.slice().reverse().forEach(tx => {
    rows.push([
      tx.id,
      tx.date,
      tx.type,
      tx.amount,
      tx.description.replaceAll(",", " "),
      JSON.stringify(tx.meta).replaceAll(",", " ")
    ]);
  });

  const csvContent = rows.map(r => r.map(cell => `"${String(cell).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `devbank_transactions_${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  if (!confirm("Limpar todo o histórico de transações? (não tem volta)")) return;
  transactions = [];
  saveState();
  renderHistory();
  alert("Histórico limpo.");
});

// Logout
logoutBtn.addEventListener("click", () => {
  // keep some preferences? aqui vamos limpar tudo
  localStorage.clear();
  window.location.href = "index.html";
});

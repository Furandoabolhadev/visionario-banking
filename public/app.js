// URL do backend (confere seu PORT no .env)
const API_BASE = "http://localhost:5000/api";

const $ = id => document.getElementById(id);

// Elements
const formCreate = $('form-create');
const createMsg = $('create-msg');
const btnSaldo = $('btn-saldo');
const saldoCpf = $('saldo-cpf');
const saldoResult = $('saldo-result');
const btnDep = $('btn-dep');
const depCpf = $('dep-cpf');
const depValor = $('dep-valor');
const depMsg = $('dep-msg');
const btnSac = $('btn-sac');
const sacCpf = $('sac-cpf');
const sacValor = $('sac-valor');
const sacMsg = $('sac-msg');
const btnRefresh = $('btn-refresh');
const accountList = $('account-list');

const showMsg = (el, txt, ok=true) => {
  el.textContent = txt;
  el.style.color = ok ? '#bbf7d0' : '#ffb4b4';
  setTimeout(()=> el.textContent = '', 3500);
};

async function fetchJson(url, options = {}) {
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(()=> null);
    if (!res.ok) throw data || { message: 'Erro na requisição' };
    return data;
  } catch (err) {
    throw err;
  }
}

/* Create account */
formCreate.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = $('create-nome').value.trim();
  const cpf = $('create-cpf').value.trim();
  if (!nome || !cpf) return showMsg(createMsg, 'Preencha nome e CPF', false);

  try {
    const data = await fetchJson(`${API_BASE}/contas`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ nome, cpf })
    });
    showMsg(createMsg, `Conta criada — ID: ${data.id}`, true);
    $('create-nome').value = '';
    $('create-cpf').value = '';
    loadAccounts();
  } catch (err) {
    showMsg(createMsg, err.error || err.message || 'Erro', false);
  }
});

/* Consultar saldo */
btnSaldo.addEventListener('click', async () => {
  const cpf = saldoCpf.value.trim();
  if (!cpf) return showMsg(saldoResult, 'Coloca o CPF', false);
  try {
    const data = await fetchJson(`${API_BASE}/contas/${cpf}/saldo`);
    saldoResult.textContent = `R$ ${data.saldo.toFixed(2)}`;
  } catch (err) {
    saldoResult.textContent = err.error || err.message || 'Erro';
  }
});

/* Depositar */
btnDep.addEventListener('click', async () => {
  const cpf = depCpf.value.trim();
  const valor = Number(depValor.value);
  if (!cpf || !valor) return showMsg(depMsg, 'CPF e valor (maior que 0)', false);
  try {
    const data = await fetchJson(`${API_BASE}/contas/${cpf}/depositar`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ valor })
    });
    showMsg(depMsg, `Depósito OK — saldo: R$ ${data.saldo.toFixed(2)}`);
    depValor.value = '';
    loadAccounts();
  } catch (err) {
    showMsg(depMsg, err.error || err.message || 'Erro', false);
  }
});

/* Sacar */
btnSac.addEventListener('click', async () => {
  const cpf = sacCpf.value.trim();
  const valor = Number(sacValor.value);
  if (!cpf || !valor) return showMsg(sacMsg, 'CPF e valor (maior que 0)', false);
  try {
    const data = await fetchJson(`${API_BASE}/contas/${cpf}/sacar`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ valor })
    });
    showMsg(sacMsg, `Saque OK — saldo: R$ ${data.saldo.toFixed(2)}`);
    sacValor.value = '';
    loadAccounts();
  } catch (err) {
    showMsg(sacMsg, err.error || err.message || 'Erro', false);
  }
});

/* Load accounts to list (tentativa: server doesn't have list route; we will attempt to fetch known CPFs by brute force) */
async function loadAccounts(){
  // Se quiser uma rota /api/contas (listar) no backend, fica mais fácil.
  // Enquanto não tem, vamos mostrar instrução para visualizar saldo por CPF.
  accountList.innerHTML = '';
  accountList.innerHTML = `<li style="color:var(--muted)">Sem rota de listagem no backend — use "Consultar Saldo" para checar por CPF</li>`;
}

/* Refresh button */
btnRefresh.addEventListener('click', loadAccounts);

/* Inicial */
loadAccounts();

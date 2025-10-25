const loginBtn = document.getElementById('login-btn');
const username = document.getElementById('username');
const password = document.getElementById('password');
let isLogin = true;

const toggleMode = () => {
  isLogin = !isLogin;
  document.getElementById('toggle-text').innerText = isLogin
    ? 'Ainda não tem conta? Cadastre-se'
    : 'Já tem conta? Faça login';
  loginBtn.innerText = isLogin ? 'Entrar' : 'Cadastrar';
};

document.getElementById('toggle-text').addEventListener('click', toggleMode);

loginBtn.addEventListener('click', async () => {
  const user = username.value.trim();
  const pass = password.value.trim();

  if (!user || !pass) return alert('Preencha todos os campos');

  const endpoint = isLogin ? '/api/login' : '/api/cadastrar';
  const body = isLogin
    ? { usuario: user, senha: pass }
    : { usuario: user, senha: pass, nome: user };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (data.sucesso) {
    localStorage.setItem('conta', JSON.stringify(data.conta));
    window.location.href = '/dashboard.html';
  } else {
    alert(data.mensagem || 'Erro na operação.');
  }
});

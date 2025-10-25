document.getElementById("login-btn").addEventListener("click", async () => {
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();

  if (!user || !pass) {
    alert("Preencha todos os campos ⚠️");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user, password: pass }),
    });

    const data = await res.json();

    if (res.ok && data.success) {
      localStorage.setItem("user", JSON.stringify({ name: data.name }));
      localStorage.setItem("token", data.token);
      localStorage.setItem("saldo", "0");
      window.location.href = "./dashboard.html";
    } else {
      alert("Usuário ou senha incorretos 😢");
    }
  } catch (error) {
    console.error(error);
    alert("Erro de conexão com o servidor 😭");
  }
});

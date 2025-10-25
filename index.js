import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const USER = {
  email: "admin",
  password: "1234",
  name: "LAY MK"
};

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email === USER.email && password === USER.password) {
    return res.json({
      success: true,
      token: "devbank_token_123",
      name: USER.name
    });
  } else {
    return res.status(401).json({
      success: false,
      message: "Usuário ou senha inválidos."
    });
  }
});

app.listen(3000, () => {
  console.log("🔥 Servidor DevBank rodando na porta 3000");
});

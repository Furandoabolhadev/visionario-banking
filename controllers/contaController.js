import fs from 'fs';
const filePath = './models/contas.json';

const lerContas = () => {
  const data = fs.readFileSync(filePath);
  return JSON.parse(data);
};

const salvarContas = (contas) => {
  fs.writeFileSync(filePath, JSON.stringify(contas, null, 2));
};

export const login = (req, res) => {
  const { usuario, senha } = req.body;
  const contas = lerContas();

  const conta = contas.find(c => c.usuario === usuario && c.senha === senha);
  if (conta) return res.json({ sucesso: true, conta });
  return res.status(401).json({ sucesso: false, mensagem: 'Usuário ou senha incorretos.' });
};

export const cadastrar = (req, res) => {
  const { usuario, senha, nome } = req.body;
  const contas = lerContas();

  if (contas.find(c => c.usuario === usuario)) {
    return res.status(400).json({ sucesso: false, mensagem: 'Usuário já existe.' });
  }

  const novaConta = {
    id: contas.length + 1,
    usuario,
    senha,
    nome,
    saldo: 0
  };

  contas.push(novaConta);
  salvarContas(contas);
  res.json({ sucesso: true, conta: novaConta });
};

export const depositar = (req, res) => {
  const { id, valor } = req.body;
  const contas = lerContas();
  const conta = contas.find(c => c.id === id);

  if (!conta) return res.status(404).json({ sucesso: false, mensagem: 'Conta não encontrada.' });

  conta.saldo += valor;
  salvarContas(contas);
  res.json({ sucesso: true, conta });
};
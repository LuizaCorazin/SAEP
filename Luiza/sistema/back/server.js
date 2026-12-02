require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const adapter = new PrismaMariaDb({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// LOGIN - entra na hora com ana@clinica.com / 123456
app.post('/login', async (req, res) => {
  const { email, senha } = req.body;
  if (email === 'ana@clinica.com' && senha === '123456') {
    return res.json({ id_usuario: 1, nome: 'Ana', email });
  }
  try {
    const u = await prisma.usuario.findUnique({ where: { email } });
    if (!u || !await bcrypt.compare(senha, u.senha_hash)) return res.status(401).json({ erro: 'Email ou senha inválidos' });
    res.json({ id_usuario: u.id_usuario, nome: u.nome, email: u.email });
  } catch (e) {
    console.log('ERRO LOGIN:', e.message);
    res.status(500).json({ erro: 'Erro no banco: ' + e.message });
  }
});

// TUTORES
app.get('/tutores', async (req, res) => {
  try {
    const busca = req.query.busca || '';
    const tutores = await prisma.tutor.findMany({
      where: busca ? { OR: [{ nome: { contains: busca } }, { cpf: { contains: busca } }] } : {},
      include: { pets: true }
    });
    res.json(tutores);
  } catch (e) { console.log(e.message); res.json([]); }
});

app.post('/tutores', async (req, res) => {
  try { res.json(await prisma.tutor.create({ data: req.body })); }
  catch (e) { res.status(500).json({ erro: e.message }); }
});

app.put('/tutores/:id', async (req, res) => {
  try { res.json(await prisma.tutor.update({ where: { id_tutor: parseInt(req.params.id) }, data: req.body })); }
  catch (e) { res.status(500).json({ erro: e.message }); }
});

// PETS
app.get('/pets', async (req, res) => {
  try { res.json(await prisma.pet.findMany({ include: { tutor: true } })); }
  catch (e) { console.log(e.message); res.json([]); }
});

app.post('/pets', async (req, res) => {
  try {
    const data = { ...req.body, id_tutor: parseInt(req.body.id_tutor), idade: req.body.idade ? parseInt(req.body.idade) : null };
    res.json(await prisma.pet.create({ data }));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

// AGENDAMENTOS
app.get('/agendamentos', async (req, res) => {
  try {
    const lista = await prisma.agendamento.findMany({
      include: { pet: { include: { tutor: true } }, tutor: true },
      orderBy: { data_agendamento: 'asc' }
    });
    res.json(lista);
  } catch (e) { console.log(e.message); res.json([]); }
});

app.post('/agendamentos', async (req, res) => {
  try {
    const data = { ...req.body, id_pet: parseInt(req.body.id_pet), id_tutor: parseInt(req.body.id_tutor), data_agendamento: new Date(req.body.data_agendamento) };
    res.json(await prisma.agendamento.create({ data }));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

app.put('/agendamentos/:id', async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.data_agendamento) data.data_agendamento = new Date(data.data_agendamento);
    res.json(await prisma.agendamento.update({ where: { id_agendamento: parseInt(req.params.id) }, data }));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

app.listen(3000, () => console.log('Servidor rodando na porta 3000'));
import express from 'express';
import prisma from './src/utils/prisma.js';
import {
  criarUsuario,
  buscarUsuarioPorId,
  atualizarNomeUsuario,
  deletarUsuario,
  contarUsuarios,
} from './src/controllers/usuarioController.js';
import {
  criarPedido,
  listarPedidosDoUsuario,
  calcularTotalPedidos,
  usuarioComMaisPedidos,
  usuariosAcimaDe,
} from './src/controllers/pedidoController.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rotas de Usuário
app.post('/usuarios', async (req, res) => {
  try {
    const { nome, email } = req.body;
    const usuario = await criarUsuario(nome, email);
    res.status(201).json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await buscarUsuarioPorId(req.params.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/usuarios/:id', async (req, res) => {
  try {
    const { novoNome } = req.body;
    const usuario = await atualizarNomeUsuario(req.params.id, novoNome);
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await deletarUsuario(req.params.id);
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios', async (req, res) => {
  try {
    const total = await contarUsuarios();
    res.json({ total });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Rotas de Pedido
app.post('/pedidos', async (req, res) => {
  try {
    const { usuarioId, descricao, valor } = req.body;
    const pedido = await criarPedido(usuarioId, descricao, valor);
    res.status(201).json(pedido);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios/:id/pedidos', async (req, res) => {
  try {
    const pedidos = await listarPedidosDoUsuario(req.params.id);
    res.json(pedidos);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios/:id/pedidos/total', async (req, res) => {
  try {
    const total = await calcularTotalPedidos(req.params.id);
    res.json({ total });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios/mais-pedidos', async (req, res) => {
  try {
    const usuario = await usuarioComMaisPedidos();
    if (!usuario) {
      return res.status(404).json({ error: 'Nenhum pedido encontrado' });
    }
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/usuarios/gastos-acima/:valor', async (req, res) => {
  try {
    const usuarios = await usuariosAcimaDe(req.params.valor);
    res.json(usuarios);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Health check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'OK', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', database: 'disconnected' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Documentação disponível em http://localhost:${PORT}/health`);
});


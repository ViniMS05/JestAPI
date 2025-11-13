import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import prisma from "../src/utils/prisma.js";
import {
  criarPedido,
  listarPedidosDoUsuario,
  calcularTotalPedidos,
  usuarioComMaisPedidos,
  usuariosAcimaDe,
} from "../src/controllers/pedidoController.js";
import {
  criarUsuario,
  deletarUsuario,
} from "../src/controllers/usuarioController.js";

describe("Testes de Pedido", () => {
  let usuario1Id;
  let usuario2Id;
  let usuario3Id;

  beforeAll(async () => {
    // Limpar dados de teste
    await prisma.pedido.deleteMany();
    await prisma.usuario.deleteMany();

    const usuario1 = await criarUsuario("Usuario Teste 1", "teste1@email.com");
    const usuario2 = await criarUsuario("Usuario Teste 2", "teste2@email.com");
    const usuario3 = await criarUsuario("Usuario Teste 3", "teste3@email.com");

    usuario1Id = usuario1.id;
    usuario2Id = usuario2.id;
    usuario3Id = usuario3.id;
  });

  afterAll(async () => {
    // Limpar dados após os testes
    await prisma.pedido.deleteMany();
    await prisma.usuario.deleteMany();
    await prisma.$disconnect();
  });

  test("05°) Deve criar um pedido e vinculá-lo ao usuário corretamente", async () => {
    const descricao = "Notebook Dell";
    const valor = 3500.0;

    const pedido = await criarPedido(usuario1Id, descricao, valor);

    expect(pedido).toBeDefined();
    expect(pedido.id).toBeDefined();
    expect(pedido.descricao).toBe(descricao);
    expect(Number(pedido.valor)).toBe(valor);
    expect(pedido.usuarioId).toBe(usuario1Id);
    expect(pedido.usuario).toBeDefined();
    expect(pedido.usuario.id).toBe(usuario1Id);
    expect(pedido.usuario.nome).toBe("Usuario Teste 1");
  });

  test("05°) Deve lançar erro ao criar pedido para usuário inexistente", async () => {
    await expect(criarPedido(99999, "Produto Teste", 100.0)).rejects.toThrow(
      "Usuário com ID 99999 não encontrado"
    );
  });

  test("06°) Deve listar todos os pedidos de um usuário específico", async () => {
    // Limpar pedidos do usuário 2 antes de criar novos
    await prisma.pedido.deleteMany({ where: { usuarioId: usuario2Id } });
    
    // Criar múltiplos pedidos para o usuário
    await criarPedido(usuario2Id, "Mouse Logitech", 89.9);
    await criarPedido(usuario2Id, "Teclado Mecânico", 450.0);
    await criarPedido(usuario2Id, "Monitor LG", 1200.0);

    const pedidos = await listarPedidosDoUsuario(usuario2Id);

    expect(pedidos).toBeDefined();
    expect(Array.isArray(pedidos)).toBe(true);
    expect(pedidos.length).toBeGreaterThanOrEqual(3);

    // Verificar se todos os pedidos pertencem ao usuário correto
    pedidos.forEach((pedido) => {
      expect(pedido.usuarioId).toBe(usuario2Id);
      expect(pedido.usuario.id).toBe(usuario2Id);
    });
  });

  test("06°) Deve retornar array vazio para usuário sem pedidos", async () => {
    const pedidos = await listarPedidosDoUsuario(usuario3Id);

    expect(pedidos).toBeDefined();
    expect(Array.isArray(pedidos)).toBe(true);
    expect(pedidos.length).toBe(0);
  });

  test("07°) Deve calcular o total de pedidos de um usuário corretamente", async () => {
    // Limpar pedidos do usuário 2 e criar novos
    await prisma.pedido.deleteMany({ where: { usuarioId: usuario2Id } });

    await criarPedido(usuario2Id, "Produto 1", 100.0);
    await criarPedido(usuario2Id, "Produto 2", 250.5);
    await criarPedido(usuario2Id, "Produto 3", 149.5);

    const total = await calcularTotalPedidos(usuario2Id);

    expect(total).toBe(500.0); // 100 + 250.50 + 149.50
  });

  test("07°) Deve retornar 0 para usuário sem pedidos", async () => {
    const total = await calcularTotalPedidos(usuario3Id);

    expect(total).toBe(0);
  });

  test("09°) Deve retornar o usuário com mais pedidos", async () => {
    // Limpar todos os pedidos
    await prisma.pedido.deleteMany();

    // Garantir que os usuários existem
    const usuario1 = await prisma.usuario.findUnique({ where: { id: usuario1Id } });
    const usuario2 = await prisma.usuario.findUnique({ where: { id: usuario2Id } });
    const usuario3 = await prisma.usuario.findUnique({ where: { id: usuario3Id } });
    
    if (!usuario1) {
      const novoUsuario1 = await criarUsuario("Usuario Teste 1", "teste1@email.com");
      usuario1Id = novoUsuario1.id;
    }
    if (!usuario2) {
      const novoUsuario2 = await criarUsuario("Usuario Teste 2", "teste2@email.com");
      usuario2Id = novoUsuario2.id;
    }
    if (!usuario3) {
      const novoUsuario3 = await criarUsuario("Usuario Teste 3", "teste3@email.com");
      usuario3Id = novoUsuario3.id;
    }

    // Criar pedidos: usuario1 tem 3, usuario2 tem 5, usuario3 tem 1
    await criarPedido(usuario1Id, "Pedido 1", 100.0);
    await criarPedido(usuario1Id, "Pedido 2", 200.0);
    await criarPedido(usuario1Id, "Pedido 3", 300.0);

    await criarPedido(usuario2Id, "Pedido 4", 150.0);
    await criarPedido(usuario2Id, "Pedido 5", 250.0);
    await criarPedido(usuario2Id, "Pedido 6", 350.0);
    await criarPedido(usuario2Id, "Pedido 7", 450.0);
    await criarPedido(usuario2Id, "Pedido 8", 550.0);

    await criarPedido(usuario3Id, "Pedido 9", 100.0);

    const usuario = await usuarioComMaisPedidos();

    expect(usuario).toBeDefined();
    expect(usuario.id).toBe(usuario2Id);
    expect(usuario.pedidos.length).toBe(5);
  });

  test("09°) Deve retornar null quando não há pedidos no banco", async () => {
    await prisma.pedido.deleteMany();

    const usuario = await usuarioComMaisPedidos();

    expect(usuario).toBeNull();
  });

  test("10°) Deve retornar usuários que gastaram acima do valor informado", async () => {
    // Limpar pedidos
    await prisma.pedido.deleteMany();

    // Garantir que os usuários existem
    let u1Id = usuario1Id;
    let u2Id = usuario2Id;
    let u3Id = usuario3Id;
    
    const usuario1 = await prisma.usuario.findUnique({ where: { id: usuario1Id } });
    const usuario2 = await prisma.usuario.findUnique({ where: { id: usuario2Id } });
    const usuario3 = await prisma.usuario.findUnique({ where: { id: usuario3Id } });
    
    if (!usuario1) {
      const novoUsuario1 = await criarUsuario("Usuario Teste 1", "teste1@email.com");
      u1Id = novoUsuario1.id;
    }
    if (!usuario2) {
      const novoUsuario2 = await criarUsuario("Usuario Teste 2", "teste2@email.com");
      u2Id = novoUsuario2.id;
    }
    if (!usuario3) {
      const novoUsuario3 = await criarUsuario("Usuario Teste 3", "teste3@email.com");
      u3Id = novoUsuario3.id;
    }

    // Usuario1: total = 600 (100 + 200 + 300)
    await criarPedido(u1Id, "Produto A", 100.0);
    await criarPedido(u1Id, "Produto B", 200.0);
    await criarPedido(u1Id, "Produto C", 300.0);

    // Usuario2: total = 500 (250 + 250)
    await criarPedido(u2Id, "Produto D", 250.0);
    await criarPedido(u2Id, "Produto E", 250.0);

    // Usuario3: total = 50
    await criarPedido(u3Id, "Produto F", 50.0);

    // Buscar usuários que gastaram acima de 550
    const usuarios = await usuariosAcimaDe(550);

    expect(usuarios).toBeDefined();
    expect(Array.isArray(usuarios)).toBe(true);
    expect(usuarios.length).toBe(1);
    expect(usuarios[0].id).toBe(u1Id);

    // Verificar se realmente gastou mais que 550
    const totalUsuario1 = await calcularTotalPedidos(u1Id);
    expect(totalUsuario1).toBeGreaterThan(550);
  });

  test("10°) Deve retornar array vazio quando ninguém atende ao critério", async () => {
    // Limpar pedidos
    await prisma.pedido.deleteMany();

    // Garantir que os usuários existem
    let u1Id = usuario1Id;
    let u2Id = usuario2Id;
    
    const usuario1 = await prisma.usuario.findUnique({ where: { id: usuario1Id } });
    const usuario2 = await prisma.usuario.findUnique({ where: { id: usuario2Id } });
    
    if (!usuario1) {
      const novoUsuario1 = await criarUsuario("Usuario Teste 1", "teste1@email.com");
      u1Id = novoUsuario1.id;
    }
    if (!usuario2) {
      const novoUsuario2 = await criarUsuario("Usuario Teste 2", "teste2@email.com");
      u2Id = novoUsuario2.id;
    }

    // Criar pedidos pequenos
    await criarPedido(u1Id, "Produto Barato", 50.0);
    await criarPedido(u2Id, "Produto Barato 2", 100.0);

    // Buscar usuários que gastaram acima de 1000
    const usuarios = await usuariosAcimaDe(1000);

    expect(usuarios).toBeDefined();
    expect(Array.isArray(usuarios)).toBe(true);
    expect(usuarios.length).toBe(0);
  });
});

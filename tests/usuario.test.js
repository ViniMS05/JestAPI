import { describe, test, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import prisma from '../src/utils/prisma.js';
import {
  criarUsuario,
  buscarUsuarioPorId,
  atualizarNomeUsuario,
  deletarUsuario,
  contarUsuarios,
} from '../src/controllers/usuarioController.js';

describe('Testes de Usuário', () => {
  let usuarioTesteId;

  beforeAll(async () => {
    await prisma.pedido.deleteMany();
    await prisma.usuario.deleteMany();
  });

  afterAll(async () => {
    await prisma.pedido.deleteMany();
    await prisma.usuario.deleteMany();
    await prisma.$disconnect();
  });

  test('01°) Deve criar um usuário e retornar os dados corretamente', async () => {
    const nome = 'Teste Usuario';
    const email = 'teste@email.com';

    const usuario = await criarUsuario(nome, email);

    expect(usuario).toBeDefined();
    expect(usuario.id).toBeDefined();
    expect(usuario.nome).toBe(nome);
    expect(usuario.email).toBe(email);
    expect(usuario.createdAt).toBeDefined();

    const usuarioNoBanco = await prisma.usuario.findUnique({
      where: { id: usuario.id },
    });
    expect(usuarioNoBanco).toBeDefined();
    expect(usuarioNoBanco.nome).toBe(nome);
    expect(usuarioNoBanco.email).toBe(email);

    usuarioTesteId = usuario.id;
  });

  test('02°) Deve buscar um usuário por ID existente', async () => {
    const usuario = await buscarUsuarioPorId(usuarioTesteId);

    expect(usuario).toBeDefined();
    expect(usuario.id).toBe(usuarioTesteId);
    expect(usuario.nome).toBe('Teste Usuario');
    expect(usuario.email).toBe('teste@email.com');
  });

  test('02°) Deve retornar null para ID inexistente', async () => {
    const usuario = await buscarUsuarioPorId(99999);

    expect(usuario).toBeNull();
  });

  test('03°) Deve atualizar o nome do usuário corretamente', async () => {
    const novoNome = 'Usuario Atualizado';

    const usuarioAtualizado = await atualizarNomeUsuario(usuarioTesteId, novoNome);

    expect(usuarioAtualizado).toBeDefined();
    expect(usuarioAtualizado.nome).toBe(novoNome);
    expect(usuarioAtualizado.id).toBe(usuarioTesteId);

    // Verificar no banco
    const usuarioNoBanco = await prisma.usuario.findUnique({
      where: { id: usuarioTesteId },
    });
    expect(usuarioNoBanco.nome).toBe(novoNome);
  });

  test('03°) Deve lançar erro ao tentar atualizar usuário inexistente', async () => {
    await expect(
      atualizarNomeUsuario(99999, 'Nome Teste')
    ).rejects.toThrow('Usuário com ID 99999 não encontrado');
  });

  test('04°) Deve deletar um usuário corretamente', async () => {
    // Criar um usuário para deletar
    const usuarioParaDeletar = await criarUsuario('Usuario Deletar', 'deletar@email.com');
    const idParaDeletar = usuarioParaDeletar.id;

    // Deletar o usuário
    const usuarioDeletado = await deletarUsuario(idParaDeletar);

    expect(usuarioDeletado).toBeDefined();
    expect(usuarioDeletado.id).toBe(idParaDeletar);

    // Verificar que não existe mais no banco
    const usuarioNoBanco = await buscarUsuarioPorId(idParaDeletar);
    expect(usuarioNoBanco).toBeNull();
  });

  test('04°) Deve lançar erro ao tentar deletar usuário inexistente', async () => {
    await expect(
      deletarUsuario(99999)
    ).rejects.toThrow('Usuário com ID 99999 não encontrado');
  });

  test('08°) Deve contar o total de usuários corretamente', async () => {
    // Limpar e criar usuários de teste
    await prisma.pedido.deleteMany();
    await prisma.usuario.deleteMany();
    
    await criarUsuario('Usuario 1', 'user1@email.com');
    await criarUsuario('Usuario 2', 'user2@email.com');
    await criarUsuario('Usuario 3', 'user3@email.com');

    const total = await contarUsuarios();
    expect(total).toBe(3);

    // Deletar um e verificar
    const usuarios = await prisma.usuario.findMany();
    await deletarUsuario(usuarios[0].id);

    const novoTotal = await contarUsuarios();
    expect(novoTotal).toBe(2);
  });
});


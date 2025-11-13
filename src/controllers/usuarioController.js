import prisma from '../utils/prisma.js';

export async function criarUsuario(nome, email) {
  try {
    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
      },
    });
    return usuario;
  } catch (error) {
    throw new Error(`Erro ao criar usuário: ${error.message}`);
  }
}

export async function buscarUsuarioPorId(id) {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: {
        id: parseInt(id),
      },
    });
    return usuario;
  } catch (error) {
    throw new Error(`Erro ao buscar usuário: ${error.message}`);
  }
}

export async function atualizarNomeUsuario(id, novoNome) {
  try {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { id: parseInt(id) },
    });

    if (!usuarioExistente) {
      throw new Error(`Usuário com ID ${id} não encontrado`);
    }

    const usuario = await prisma.usuario.update({
      where: {
        id: parseInt(id),
      },
      data: {
        nome: novoNome,
      },
    });
    return usuario;
  } catch (error) {
    throw new Error(`Erro ao atualizar usuário: ${error.message}`);
  }
}

export async function deletarUsuario(id) {
  try {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { id: parseInt(id) },
    });

    if (!usuarioExistente) {
      throw new Error(`Usuário com ID ${id} não encontrado`);
    }

    const usuario = await prisma.usuario.delete({
      where: {
        id: parseInt(id),
      },
    });
    return usuario;
  } catch (error) {
    throw new Error(`Erro ao deletar usuário: ${error.message}`);
  }
}

export async function contarUsuarios() {
  try {
    const total = await prisma.usuario.count();
    return total;
  } catch (error) {
    throw new Error(`Erro ao contar usuários: ${error.message}`);
  }
}


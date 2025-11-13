import prisma from '../utils/prisma.js';

export async function criarPedido(usuarioId, descricao, valor) {
  try {
    // Verificar se o usuário existe
    const usuario = await prisma.usuario.findUnique({
      where: { id: parseInt(usuarioId) },
    });

    if (!usuario) {
      throw new Error(`Usuário com ID ${usuarioId} não encontrado`);
    }

    const pedido = await prisma.pedido.create({
      data: {
        usuarioId: parseInt(usuarioId),
        descricao,
        valor: parseFloat(valor),
      },
      include: {
        usuario: true,
      },
    });
    return pedido;
  } catch (error) {
    throw new Error(`Erro ao criar pedido: ${error.message}`);
  }
}

export async function listarPedidosDoUsuario(usuarioId) {
  try {
    const pedidos = await prisma.pedido.findMany({
      where: {
        usuarioId: parseInt(usuarioId),
      },
      include: {
        usuario: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return pedidos;
  } catch (error) {
    throw new Error(`Erro ao listar pedidos: ${error.message}`);
  }
}

export async function calcularTotalPedidos(usuarioId) {
  try {
    const pedidos = await prisma.pedido.findMany({
      where: {
        usuarioId: parseInt(usuarioId),
      },
      select: {
        valor: true,
      },
    });

    const total = pedidos.reduce((soma, pedido) => {
      return soma + Number(pedido.valor);
    }, 0);

    return total;
  } catch (error) {
    throw new Error(`Erro ao calcular total: ${error.message}`);
  }
}

export async function usuarioComMaisPedidos() {
  try {
    // Buscar todos os usuários com seus pedidos
    const usuarios = await prisma.usuario.findMany({
      include: {
        pedidos: true,
      },
    });

    if (usuarios.length === 0) {
      return null;
    }

    // Encontrar o usuário com mais pedidos
    let usuarioComMais = null;
    let maxPedidos = 0;

    for (const usuario of usuarios) {
      const quantidadePedidos = usuario.pedidos.length;
      if (quantidadePedidos > maxPedidos) {
        maxPedidos = quantidadePedidos;
        usuarioComMais = usuario;
      }
    }

    if (maxPedidos === 0) {
      return null;
    }

    return usuarioComMais;
  } catch (error) {
    throw new Error(`Erro ao buscar usuário com mais pedidos: ${error.message}`);
  }
}

export async function usuariosAcimaDe(valor) {
  try {
    const usuarios = await prisma.usuario.findMany({
      include: {
        pedidos: {
          select: {
            valor: true,
          },
        },
      },
    });

    const usuariosFiltrados = usuarios.filter((usuario) => {
      const totalGasto = usuario.pedidos.reduce((soma, pedido) => {
        return soma + Number(pedido.valor);
      }, 0);
      return totalGasto > parseFloat(valor);
    });

    return usuariosFiltrados.map(({ pedidos, ...usuario }) => usuario);
  } catch (error) {
    throw new Error(`Erro ao buscar usuários: ${error.message}`);
  }
}


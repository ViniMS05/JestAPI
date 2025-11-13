import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed");

  await prisma.pedido.deleteMany();
  await prisma.usuario.deleteMany();

  const usuarios = [];

  const nomes = [
    "João Silva",
    "Maria Santos",
    "Pedro Oliveira",
    "Ana Costa",
    "Carlos Souza",
    "Juliana Ferreira",
    "Roberto Alves",
    "Fernanda Lima",
    "Lucas Martins",
    "Patricia Rocha",
    "Marcos Pereira",
    "Camila Dias",
    "Rafael Barbosa",
    "Larissa Gomes",
    "Thiago Ribeiro",
    "Beatriz Carvalho",
    "Felipe Araujo",
    "Gabriela Nunes",
    "Bruno Mendes",
    "Isabela Castro",
  ];

  for (let i = 0; i < 20; i++) {
    const usuario = await prisma.usuario.create({
      data: {
        nome: nomes[i],
        email: `usuario${i + 1}@email.com`,
      },
    });
    usuarios.push(usuario);
  }

  const descricoes = [
    "Notebook Dell Inspiron",
    "Mouse Logitech",
    "Teclado Mecânico",
    'Monitor LG 27"',
    "Webcam HD 1080p",
    "Headset HyperX",
    "SSD 1TB Samsung",
    "Memória RAM 16GB",
    "Placa de Vídeo RTX 3060",
    "Fonte 600W",
    "Gabinete ATX",
    "Cooler CPU",
    "Mousepad RGB",
    "Hub USB 3.0",
    "Cabo HDMI",
    "Adaptador WiFi",
    "Pendrive 64GB",
    "HD Externo 2TB",
    "Impressora HP",
    "Scanner Epson",
  ];

  const valores = [
    3500.0, 89.9, 450.0, 1200.0, 250.0, 350.0, 550.0, 320.0, 2800.0, 450.0,
    300.0, 180.0, 120.0, 95.0, 45.0, 35.0, 55.0, 650.0, 850.0, 420.0,
  ];

  for (let i = 0; i < 20; i++) {
    const usuarioId = usuarios[i % usuarios.length].id;

    const pedido = await prisma.pedido.create({
      data: {
        usuarioId: usuarioId,
        descricao: descricoes[i],
        valor: valores[i],
      },
    });
  }

  console.log("\nSeed concluído");
}

main()
  .catch((e) => {
    console.error("Erro ao executar seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

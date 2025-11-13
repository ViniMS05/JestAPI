# 🚀 Guia de Instalação e Configuração do Projeto

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior)
- **MySQL** (versão 8.0 ou superior)
- **npm** ou **yarn**

## 🔧 Passo 1: Instalar Dependências

```bash
npm install
```

Isso instalará todas as dependências necessárias:
- `@prisma/client` - Cliente Prisma
- `express` - Framework web
- `jest` - Framework de testes
- `prisma` - CLI do Prisma

## 🗄️ Passo 2: Criar o Banco de Dados MySQL

### 2.1. Conectar ao MySQL

```bash
mysql -u root -p
```

### 2.2. Criar o Banco de Dados

```sql
CREATE DATABASE BancoJest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2.3. Verificar a Criação

```sql
SHOW DATABASES;
```

Você deve ver `BancoJest` na lista.

### 2.4. Sair do MySQL

```sql
EXIT;
```

## ⚙️ Passo 3: Configurar Variáveis de Ambiente

### 3.1. Criar Arquivo .env

Crie um arquivo `.env` na raiz do projeto:

```bash
touch .env
```

### 3.2. Configurar DATABASE_URL

Edite o arquivo `.env` e adicione:

```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/BancoJest?schema=public"
```

**Substitua:**
- `usuario` pelo seu usuário do MySQL (geralmente `root`)
- `senha` pela sua senha do MySQL

**Exemplo:**
```env
DATABASE_URL="mysql://root:minhasenha123@localhost:3306/BancoJest?schema=public"
```

## 🔨 Passo 4: Gerar Cliente Prisma

```bash
npm run prisma:generate
```

Este comando gera o cliente Prisma baseado no schema definido em `prisma/schema.prisma`.

## 📊 Passo 5: Executar Migrações

```bash
npm run prisma:migrate
```

Quando solicitado, dê um nome à migração (ex: `init`).

Este comando:
- Cria as tabelas `usuario` e `pedido` no banco de dados
- Estabelece o relacionamento entre elas
- Cria os índices necessários

## 🌱 Passo 6: Popular o Banco de Dados (Mock)

```bash
npm run prisma:seed
```

Este comando:
- Limpa dados existentes (se houver)
- Cria 20 usuários
- Cria 20 pedidos distribuídos entre os usuários

**Saída esperada:**
```
🌱 Iniciando seed do banco de dados...
✅ Usuário criado: João Silva (ID: 1)
✅ Usuário criado: Maria Santos (ID: 2)
...
✅ Pedido criado: Notebook Dell Inspiron - R$ 3500 (Usuário ID: 1)
✅ Pedido criado: Mouse Logitech - R$ 89.9 (Usuário ID: 2)
...
✨ Seed concluído com sucesso!
📊 Total de usuários: 20
📦 Total de pedidos: 20
```

## ✅ Passo 7: Verificar Instalação

### 7.1. Verificar Tabelas no MySQL

```bash
mysql -u root -p BancoJest
```

```sql
SHOW TABLES;
```

Você deve ver:
- `usuario`
- `pedido`

### 7.2. Verificar Dados

```sql
SELECT COUNT(*) as total_usuarios FROM usuario;
SELECT COUNT(*) as total_pedidos FROM pedido;
```

Deve retornar:
- `total_usuarios`: 20
- `total_pedidos`: 20

### 7.3. Executar Testes

```bash
npm test
```

Todos os testes devem passar.

## 🎯 Passo 8: Iniciar a API (Opcional)

```bash
npm run dev
```

A API estará disponível em `http://localhost:3000`

### Testar Health Check

```bash
curl http://localhost:3000/health
```

Resposta esperada:
```json
{
  "status": "OK",
  "database": "connected"
}
```

## 🔍 Passo 9: Explorar Dados (Opcional)

### Usar Prisma Studio

```bash
npm run prisma:studio
```

Isso abrirá uma interface web em `http://localhost:5555` onde você pode:
- Visualizar todos os dados
- Editar registros
- Criar novos registros
- Deletar registros

## 📝 Estrutura Final do Projeto

Após a instalação, sua estrutura deve estar assim:

```
JESTAPI/
├── prisma/
│   ├── schema.prisma          ✅ Schema do banco
│   └── seed.js                ✅ Script de mock
├── src/
│   ├── controllers/
│   │   ├── usuarioController.js   ✅ Funções de usuário
│   │   └── pedidoController.js    ✅ Funções de pedido
│   └── utils/
│       └── prisma.js              ✅ Cliente Prisma
├── tests/
│   ├── usuario.test.js         ✅ Testes de usuário
│   └── pedido.test.js          ✅ Testes de pedido
├── .env                        ✅ Configurações (não commitado)
├── .gitignore                  ✅ Arquivos ignorados
├── index.js                    ✅ Servidor Express
├── jest.config.js             ✅ Configuração Jest
├── package.json                ✅ Dependências
├── README.md                   ✅ Documentação principal
├── DOCUMENTACAO_MOCK.md        ✅ Documentação do mock
└── GUIA_INSTALACAO.md          ✅ Este guia
```

## 🐛 Solução de Problemas

### Erro: "Cannot find module '@prisma/client'"

```bash
npm install
npm run prisma:generate
```

### Erro: "Access denied for user"

Verifique:
1. Se o usuário e senha no `.env` estão corretos
2. Se o usuário tem permissão para acessar o banco `BancoJest`

### Erro: "Database 'BancoJest' doesn't exist"

Execute:
```sql
CREATE DATABASE BancoJest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Erro: "Table 'usuario' already exists"

Execute:
```bash
npm run prisma:migrate reset
```

**⚠️ Atenção**: Isso apagará todos os dados!

### Erro nos Testes: "Cannot use import statement outside a module"

Certifique-se de que o `package.json` contém:
```json
{
  "type": "module"
}
```

## 📚 Comandos Úteis

```bash
# Gerar cliente Prisma
npm run prisma:generate

# Criar nova migração
npm run prisma:migrate

# Popular banco (mock)
npm run prisma:seed

# Abrir Prisma Studio
npm run prisma:studio

# Executar testes
npm test

# Executar testes em modo watch
npm run test:watch

# Executar testes com cobertura
npm run test:coverage

# Iniciar servidor
npm run dev
```

## ✅ Checklist de Instalação

- [ ] Node.js instalado
- [ ] MySQL instalado e rodando
- [ ] Dependências instaladas (`npm install`)
- [ ] Banco de dados `BancoJest` criado
- [ ] Arquivo `.env` configurado
- [ ] Cliente Prisma gerado (`npm run prisma:generate`)
- [ ] Migrações executadas (`npm run prisma:migrate`)
- [ ] Banco populado com mock (`npm run prisma:seed`)
- [ ] Testes passando (`npm test`)
- [ ] API funcionando (`npm run dev`)

## 🎉 Pronto!

Se todos os passos foram concluídos com sucesso, seu projeto está configurado e pronto para uso!

---

**Data**: 22/10/2025  
**Versão**: 1.0.0


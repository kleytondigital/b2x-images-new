# B2X Bucket de Imagens

Sistema completo de bucket de imagens com upload drag & drop e autenticação.

## 🚀 Funcionalidades

- **Autenticação**: Sistema de login com sessão de 2 horas
- **Upload Drag & Drop**: Interface intuitiva para envio de imagens
- **Gerenciamento**: Visualizar, copiar URLs e deletar imagens
- **API RESTful**: Endpoints para integração
- **Interface Responsiva**: Design moderno e responsivo

## 🔐 Credenciais

- **Usuário**: `b2x`
- **Senha**: `b2x`
- **Sessão**: Expira em 2 horas

## 📦 Instalação

1. Clone o repositório:

```bash
git clone <repo-url>
cd b2x-images
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor:

```bash
npm start
```

4. Acesse: `http://localhost:3000`

## 🛠️ Tecnologias

- **Backend**: Node.js + Express
- **Frontend**: HTML5 + jQuery + Bootstrap
- **Upload**: Multer
- **Sessões**: Express-session
- **Autenticação**: Sessões com expiração

## 📁 Estrutura

```
b2x-images/
├── server.js          # Servidor principal
├── package.json       # Dependências
├── public/            # Arquivos estáticos
│   └── index.html     # Interface principal
└── uploads/           # Imagens enviadas (criada automaticamente)
```

## 🌐 API Endpoints

### Autenticação

- `POST /login` - Fazer login
- `POST /logout` - Fazer logout
- `GET /auth-status` - Verificar status da sessão

### Imagens

- `POST /upload` - Upload de imagens (autenticado)
- `GET /images` - Listar imagens (autenticado)
- `GET /image/:filename` - Servir imagem específica
- `DELETE /image/:filename` - Deletar imagem (autenticado)

## 🔧 Configurações

- **Limite de arquivo**: 5MB
- **Formatos suportados**: JPG, PNG, GIF, WebP
- **Upload simultâneo**: Até 10 arquivos
- **Porta**: 3000

## 🚦 Como usar

1. Acesse `http://localhost:3000`
2. Faça login com `b2x` / `b2x`
3. Arraste imagens para a área de upload ou clique para selecionar
4. Copie as URLs das imagens para uso externo
5. Gerencie suas imagens pelo painel

## 📝 Notas

- As imagens são salvas na pasta `uploads/`
- As URLs são acessíveis publicamente
- A sessão expira automaticamente em 2 horas
- Interface totalmente em português

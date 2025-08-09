const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3030;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração de sessões
app.use(session({
    secret: 'b2x-bucket-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // false para HTTP, true para HTTPS
        maxAge: 2 * 60 * 60 * 1000 // 2 horas em milissegundos
    }
}));

app.use(express.static('public'));

// Credenciais de login (em produção, usar banco de dados)
const USERS = {
    'b2x': '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // bcrypt hash of 'b2x'
};

// Middleware de autenticação
const requireAuth = (req, res, next) => {
    if (req.session && req.session.authenticated) {
        next();
    } else {
        res.status(401).json({ error: 'Acesso não autorizado. Faça login primeiro.' });
    }
};

// Criar pasta uploads se não existir
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configuração do Multer para upload
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb) {
        // Gerar nome único com timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});

// Filtro para aceitar apenas imagens
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipo de arquivo não permitido. Apenas imagens são aceitas.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limite
    }
});

// Rotas

// Página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rota de login
app.post('/login', async(req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Usuário e senha são obrigatórios' });
        }

        // Verificar se o usuário existe e a senha está correta
        if (username === 'b2x' && password === 'b2x') {
            req.session.authenticated = true;
            req.session.username = username;
            req.session.loginTime = new Date();

            res.json({
                message: 'Login realizado com sucesso',
                username: username,
                expiresIn: '2 horas'
            });
        } else {
            res.status(401).json({ error: 'Credenciais inválidas' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Erro no servidor: ' + error.message });
    }
});

// Rota de logout
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ error: 'Erro ao fazer logout' });
        } else {
            res.json({ message: 'Logout realizado com sucesso' });
        }
    });
});

// Verificar status de autenticação
app.get('/auth-status', (req, res) => {
    if (req.session && req.session.authenticated) {
        const loginTime = new Date(req.session.loginTime);
        const now = new Date();
        const timeLeft = (2 * 60 * 60 * 1000) - (now - loginTime); // 2 horas - tempo decorrido

        res.json({
            authenticated: true,
            username: req.session.username,
            loginTime: loginTime,
            timeLeft: Math.max(0, timeLeft)
        });
    } else {
        res.json({ authenticated: false });
    }
});

// Upload de imagens (múltiplas) - protegido por autenticação
app.post('/upload', requireAuth, upload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'Nenhuma imagem foi enviada' });
        }

        const uploadedFiles = req.files.map(file => ({
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            url: `${req.protocol}://${req.get('host')}/image/${file.filename}`
        }));

        res.json({
            message: 'Imagens enviadas com sucesso',
            files: uploadedFiles
        });
    } catch (error) {
        res.status(500).json({ error: 'Erro no servidor: ' + error.message });
    }
});

// Servir imagens
app.get('/image/:filename', (req, res) => {
    const filename = req.params.filename;
    const imagePath = path.join(__dirname, 'uploads', filename);

    // Verificar se o arquivo existe
    if (fs.existsSync(imagePath)) {
        res.sendFile(imagePath);
    } else {
        res.status(404).json({ error: 'Imagem não encontrada' });
    }
});

// Listar todas as imagens - protegido por autenticação
app.get('/images', requireAuth, (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        const images = files
            .filter(file => {
                const ext = path.extname(file).toLowerCase();
                return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
            })
            .map(file => {
                const filePath = path.join(uploadsDir, file);
                const stats = fs.statSync(filePath);
                return {
                    filename: file,
                    size: stats.size,
                    created: stats.birthtime,
                    url: `${req.protocol}://${req.get('host')}/image/${file}`
                };
            });

        res.json(images);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao listar imagens: ' + error.message });
    }
});

// Deletar imagem - protegido por autenticação
app.delete('/image/:filename', requireAuth, (req, res) => {
    try {
        const filename = req.params.filename;
        const imagePath = path.join(__dirname, 'uploads', filename);

        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            res.json({ message: 'Imagem deletada com sucesso' });
        } else {
            res.status(404).json({ error: 'Imagem não encontrada' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar imagem: ' + error.message });
    }
});

// Tratamento de erros do Multer
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'Arquivo muito grande. Máximo 5MB.' });
        }
    }
    res.status(500).json({ error: error.message });
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📁 Pasta de uploads: ${uploadsDir}`);
});
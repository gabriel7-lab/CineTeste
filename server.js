const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 3000;
const ARQUIVO_JSON = "albuns.json";
const pastaPublica = path.join(__dirname, "public");
const pastaAlbuns = path.join(pastaPublica, "albuns");

// Garante que a pasta public/albuns exista
if (!fs.existsSync(pastaAlbuns)) {
  fs.mkdirSync(pastaAlbuns, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.static(pastaPublica)); // Serve arquivos estáticos da pasta public

// Configuração do multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pastaAlbuns),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// Função para gerar código único de 4 dígitos
function gerarCodigoUnico(albuns) {
  const codigosExistentes = new Set(albuns.map(a => a.codigo));
  let codigo;
  do {
    codigo = Math.floor(1000 + Math.random() * 9000).toString();
  } while (codigosExistentes.has(codigo));
  return codigo;
}

// Lê os álbuns
function lerAlbuns() {
  try {
    const data = fs.readFileSync(ARQUIVO_JSON, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Salva os álbuns no JSON
function salvarAlbuns(albuns) {
  fs.writeFileSync(ARQUIVO_JSON, JSON.stringify(albuns, null, 2));
}

// Adicionar álbum
app.post("/adicionar-album", upload.single("arquivoAlbum"), (req, res) => {
  const { nomeCliente, nomeAlbum, dataPostagem } = req.body;
  const arquivoAlbum = req.file;

  if (!nomeCliente || !nomeAlbum || !dataPostagem || !arquivoAlbum) {
    return res.status(400).json({ sucesso: false, erro: "Dados incompletos." });
  }

  const albuns = lerAlbuns();
  const codigo = gerarCodigoUnico(albuns);

  const novoAlbum = {
    codigo,
    nomeCliente,
    nomeAlbum,
    dataPostagem,
    arquivo: arquivoAlbum.filename
  };

  albuns.push(novoAlbum);
  salvarAlbuns(albuns);

  res.json({ sucesso: true, codigo });
});

// Remover álbum
app.post("/remover-album", (req, res) => {
  const { codigo } = req.body;
  if (!codigo) return res.status(400).json({ sucesso: false, erro: "Código não informado." });

  let albuns = lerAlbuns();
  const album = albuns.find(a => a.codigo === codigo);

  if (!album) {
    return res.status(404).json({ sucesso: false, erro: "Álbum não encontrado." });
  }

  // Remove o arquivo do sistema
  const caminhoArquivo = path.join(pastaAlbuns, album.arquivo);
  if (fs.existsSync(caminhoArquivo)) fs.unlinkSync(caminhoArquivo);

  albuns = albuns.filter(a => a.codigo !== codigo);
  salvarAlbuns(albuns);

  res.json({ sucesso: true });
});

// Listar álbuns
app.get("/listar-albuns", (req, res) => {
  const albuns = lerAlbuns();
  res.json(albuns);
});

// Buscar álbum por código
app.get("/buscar-album/:codigo", (req, res) => {
  const { codigo } = req.params;
  const albuns = lerAlbuns();
  const album = albuns.find(a => a.codigo === codigo);

  if (album) {
    res.json(album);
  } else {
    res.status(404).json({ sucesso: false, erro: "Álbum não encontrado." });
  }
});

// Download do álbum
app.get("/baixar-album/:codigo", (req, res) => {
  const { codigo } = req.params;
  const albuns = lerAlbuns();
  const album = albuns.find(a => a.codigo === codigo);

  if (!album) {
    return res.status(404).json({ sucesso: false, erro: "Álbum não encontrado." });
  }

  const caminhoArquivo = path.join(pastaAlbuns, album.arquivo);
  if (!fs.existsSync(caminhoArquivo)) {
    return res.status(404).json({ sucesso: false, erro: "Arquivo não encontrado." });
  }

  res.download(caminhoArquivo, album.arquivo);
});

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

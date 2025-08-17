const fs = require("fs");
const path = require("path");

// Caminho para o arquivo JSON
const caminhoJSON = path.join(__dirname, "albuns.json");

try {
  // Lê o arquivo
  const dados = fs.readFileSync(caminhoJSON, "utf8");
  let albuns = JSON.parse(dados);

  // Filtra apenas álbuns com código válido
  albuns = albuns.filter(album => {
    return (
      typeof album.codigo === "number" &&
      !isNaN(album.codigo) &&
      album.nomeCliente &&
      album.nomeAlbum &&
      album.dataPostagem
    );
  });

  // Salva de volta no arquivo
  fs.writeFileSync(caminhoJSON, JSON.stringify(albuns, null, 2), "utf8");
  console.log("Álbuns inválidos removidos com sucesso!");
} catch (err) {
  console.error("Erro ao limpar albuns.json:", err.message);
}

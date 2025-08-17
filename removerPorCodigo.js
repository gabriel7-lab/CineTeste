const fs = require("fs");
const path = require("path");

const caminhoJSON = path.join(__dirname, "albuns.json");
const codigoParaRemover = 1747009932970; // <-- troque pelo código exato que deseja remover

try {
  const dados = fs.readFileSync(caminhoJSON, "utf8");
  let albuns = JSON.parse(dados);

  const totalAntes = albuns.length;

  albuns = albuns.filter(album => album.codigo !== codigoParaRemover);

  const totalDepois = albuns.length;

  if (totalAntes === totalDepois) {
    console.log(`Nenhum álbum com o código ${codigoParaRemover} foi encontrado.`);
  } else {
    fs.writeFileSync(caminhoJSON, JSON.stringify(albuns, null, 2), "utf8");
    console.log(`Álbum com código ${codigoParaRemover} removido com sucesso!`);
  }

} catch (err) {
  console.error("Erro ao remover álbum:", err.message);
}

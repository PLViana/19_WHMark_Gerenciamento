// URL local para rodar o backend PHP no XAMPP (ajuste o caminho da pasta se necessário):
const URL_BASE = "http://localhost/01_Projeto_WHMark/";

// URL original do servidor remoto (túnel Cloudflare) para testar depois:
// const URL_BASE = "https://texture-balanced-ordering-termination.trycloudflare.com/";

function API(ROTA) {
    return URL_BASE + ROTA.replace(/^\/+/, "");
}

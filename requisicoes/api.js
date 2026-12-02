const URL_BASE = "https://unmoral-karaoke-eel.ngrok-free.dev/";

function API(ROTA) {
    return URL_BASE + ROTA.replace(/^\/+/, "");
}

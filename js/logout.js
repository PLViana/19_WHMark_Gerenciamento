function SAIR() {
    localStorage.removeItem("loja");
    localStorage.removeItem("usuario");
    localStorage.removeItem("tema_ultimo");
    window.top.location = "index.html";
}

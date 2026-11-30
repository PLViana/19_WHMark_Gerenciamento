// Se já houver sessão válida no localStorage, vai direto para o painel
(function () {
    const USUARIO = typeof GET_USUARIO === "function" ? GET_USUARIO() : null;
    if (USUARIO && USUARIO.id) {
        window.location.replace("index.html");
    }
})();

function POST_LOGIN() {
    const FORM = $("#form_login");
    const CARREGAR = $("#carregar");

    $.ajax({
        url: API("api/comum/login.php"),
        type: "POST",
        data: FORM.serialize(),
        dataType: "json",

        beforeSend: function () {
            CARREGAR.removeClass("login-error").empty().append("<p>Entrando...</p>");
            FORM.find("button[type='submit']").prop("disabled", true);
        },

        success: function (RESPOSTA) {
            if (RESPOSTA.status === "sucesso" && RESPOSTA.dados) {
                localStorage.setItem("usuario", JSON.stringify(RESPOSTA.dados));
                CARREGAR.removeClass("login-error").text(RESPOSTA.mensagem || "Login realizado com sucesso!");
                window.location.href = "index.html";
            } else {
                CARREGAR.addClass("login-error").text(RESPOSTA.mensagem || "Não foi possível realizar o login.");
            }
        },

        error: function (XHR) {
            const RESPOSTA = XHR.responseJSON;
            CARREGAR.addClass("login-error").text(RESPOSTA?.mensagem || "Erro ao conectar com o servidor.");
        },

        complete: function () {
            FORM.find("button[type='submit']").prop("disabled", false);
        }
    });
}

$("#form_login").on("submit", function (EVENTO) {
    EVENTO.preventDefault();
    POST_LOGIN();
});

$("#toggleSenha").on("click", function () {
    const INPUT = $("#loginSenha");
    const TIPO = INPUT.attr("type") === "password" ? "text" : "password";
    INPUT.attr("type", TIPO);
});

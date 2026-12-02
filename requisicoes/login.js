// Se já houver sessão válida de vendedor no localStorage, vai direto para o painel
(function () {
    const USUARIO = typeof GET_USUARIO === "function" ? GET_USUARIO() : null;
    if (USUARIO && USUARIO.id && USUARIO.tipo === "vendedor") {
        window.location.replace("painel.html");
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
            CARREGAR.removeClass("login-error").empty().append("<p>Logando sua conta...</p>");
            FORM.find("button[type='submit']").prop("disabled", true);
        },

        success: function (RESPOSTA) {
            if (RESPOSTA.status === "sucesso" && RESPOSTA.dados) {
                if (RESPOSTA.dados.tipo !== "vendedor") {
                    CARREGAR.addClass("login-error").text("Acesso permitido apenas para vendedores.");
                    return;
                }

                localStorage.setItem("usuario", JSON.stringify(RESPOSTA.dados));
                CARREGAR.removeClass("login-error").text(RESPOSTA.mensagem || "Login realizado com sucesso!");

                setTimeout(function () {
                    window.location.href = "painel.html";
                }, 1000);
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

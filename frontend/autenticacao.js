
function verificarLogin() {
    const usuario = localStorage.getItem("usuarioLume");

    if (!usuario) {
        window.location.href = "login.html";
    }
}

function sair() {
    localStorage.removeItem("usuarioLume");
    window.location.href = "login.html";
}

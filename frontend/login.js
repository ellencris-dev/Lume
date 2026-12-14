
const API_USUARIOS = "http://localhost:8080/usuarios";

document.getElementById("formLogin").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dadosLogin = {
        email: document.getElementById("email").value.trim(),
        senha: document.getElementById("senha").value
    };

    try {
        const resposta = await fetch(`${API_USUARIOS}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosLogin)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.message || dados.mensagem || "E-mail ou senha incorretos.");
        }

        localStorage.setItem("usuarioLume", JSON.stringify(dados));

        window.location.href = "index.html";

    } catch (erro) {
        alert(erro.message);
    }
});

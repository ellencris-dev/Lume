
const API_USUARIOS = "http://localhost:8080/usuarios";

document.getElementById("formCadastro").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const usuario = {
        nome: document.getElementById("nome").value.trim(),
        email: document.getElementById("email").value.trim(),
        senha: document.getElementById("senha").value
    };

    const mensagem = document.getElementById("mensagem");

    try {
        const resposta = await fetch(`${API_USUARIOS}/cadastro`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(usuario)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.message || dados.mensagem || "Não foi possível realizar o cadastro.");
        }

        mensagem.textContent = "Conta criada com sucesso! Redirecionando...";
        mensagem.style.color = "green";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.style.color = "red";
    }
});

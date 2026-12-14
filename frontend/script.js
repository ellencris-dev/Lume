
const API = "http://localhost:8080/livros";

// IDENTIFICAR USUÁRIO LOGADO
function obterUsuario() {
    const dados = localStorage.getItem("usuarioLume");

    if (!dados) {
        window.location.href = "login.html";
        return null;
    }

    const usuario = JSON.parse(dados);

    if (!usuario.id) {
        alert("Não foi possível identificar seu usuário. Faça login novamente.");
        localStorage.removeItem("usuarioLume");
        window.location.href = "login.html";
        return null;
    }

    return usuario;
}

const usuarioLogado = obterUsuario();

if (!usuarioLogado) {
    throw new Error("Usuário não autenticado.");
}

const usuarioId = usuarioLogado.id;

function urlUsuario(url) {
    return `${url}${url.includes("?") ? "&" : "?"}usuarioId=${usuarioId}`;
}

// PRÉ-VISUALIZAÇÃO DA CAPA
const campoCapa = document.getElementById("capa");
const previewCapa = document.getElementById("previewCapa");
const textoPreview = document.getElementById("textoPreview");

campoCapa.addEventListener("change", () => {
    const arquivo = campoCapa.files[0];

    if (!arquivo) {
        previewCapa.hidden = true;
        textoPreview.hidden = false;
        return;
    }

    if (!arquivo.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem.");
        campoCapa.value = "";
        return;
    }

    if (arquivo.size > 2 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 2 MB.");
        campoCapa.value = "";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
        previewCapa.src = leitor.result;
        previewCapa.hidden = false;
        textoPreview.hidden = true;
    };

    leitor.readAsDataURL(arquivo);
});

// FUNÇÕES AUXILIARES
function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function formatarData(data) {
    if (!data) return "Não informada";

    const partes = data.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatarStatus(status) {
    const statusFormatados = {
        "QUERO_LER": "Quero ler",
        "LENDO": "Lendo",
        "CONCLUIDO": "Concluído"
    };

    return statusFormatados[status] || status;
}

// CARREGAR ESTANTE
async function carregarLivros() {
    const lista = document.getElementById("listaLivros");

    try {
        const resposta = await fetch(urlUsuario(API));

        if (!resposta.ok) throw new Error();

        const livros = await resposta.json();

        document.getElementById("totalLivros").textContent = livros.length;

        document.getElementById("livrosLendo").textContent =
            livros.filter(l => l.status === "LENDO").length;

        document.getElementById("livrosConcluidos").textContent =
            livros.filter(l => l.status === "CONCLUIDO").length;

        if (livros.length === 0) {
            lista.innerHTML = "<p>Sua estante está vazia. Cadastre seu primeiro livro!</p>";
            return;
        }

        lista.innerHTML = livros.map(livro => {
            const porcentagem = livro.totalPaginas > 0
                ? Math.min(100, Math.max(0,
                    livro.paginaAtual / livro.totalPaginas * 100))
                : 0;

            const estrelas = livro.avaliacao
                ? "⭐".repeat(livro.avaliacao)
                : "Ainda não avaliado";

            return `
                <article class="livro-card">

                    ${livro.capa
                        ? `<img src="${escapar(livro.capa)}" alt="Capa de ${escapar(livro.titulo)}">`
                        : `<div class="sem-capa">📖</div>`
                    }

                    <h3>${escapar(livro.titulo)}</h3>
                    <p>${escapar(livro.autor)}</p>
                    <p>${escapar(livro.genero)}</p>

                    <p>${livro.paginaAtual} de ${livro.totalPaginas} páginas</p>

                    <div class="progresso">
                        <div style="width: ${porcentagem}%"></div>
                    </div>

                    <p>${porcentagem.toFixed(0)}% concluído</p>
                    <p>Status: ${escapar(formatarStatus(livro.status))}</p>

                    <div class="detalhes-leitura">
                        <p><strong>Avaliação:</strong> ${estrelas}</p>
                        <p><strong>Reação:</strong> ${escapar(livro.reacao || "Não informada")}</p>
                        <p><strong>Início:</strong> ${formatarData(livro.dataInicio)}</p>
                        <p><strong>Término:</strong> ${formatarData(livro.dataTermino)}</p>
                        <p><strong>Frase favorita:</strong> ${escapar(livro.fraseFavorita || "Não informada")}</p>
                        <p><strong>Minha opinião:</strong> ${escapar(livro.anotacoes || "Nenhuma anotação")}</p>
                    </div>

                    <textarea
                        id="anotacoes-${livro.id}"
                        placeholder="Atualize suas impressões..."
                        rows="4"
                    >${escapar(livro.anotacoes || "")}</textarea>

                    <button class="botao" onclick="salvarAnotacoes(${livro.id})">
                        Salvar anotações
                    </button>

                    <div class="atualizar-leitura">
                        <input
                            type="number"
                            id="pagina-${livro.id}"
                            min="0"
                            max="${livro.totalPaginas}"
                            value="${livro.paginaAtual}"
                            placeholder="Página atual"
                        >

                        <button class="botao"
                            onclick="atualizarProgresso(${livro.id}, ${livro.totalPaginas})">
                            Atualizar leitura
                        </button>
                    </div>

                    <button class="botao botao-excluir"
                        onclick="excluirLivro(${livro.id})">
                        Excluir livro
                    </button>

                </article>
            `;
        }).join("");

    } catch (erro) {
        lista.innerHTML =
            "<p>Não foi possível carregar os livros. Verifique se o servidor está ligado.</p>";
    }
}

// ATUALIZAR PROGRESSO
async function atualizarProgresso(id, totalPaginas) {
    const campo = document.getElementById(`pagina-${id}`);
    const pagina = Number(campo.value);

    if (!Number.isInteger(pagina) || pagina < 0 || pagina > totalPaginas) {
        alert(`Informe uma página entre 0 e ${totalPaginas}.`);
        return;
    }

    try {
        const resposta = await fetch(
            urlUsuario(`${API}/${id}/progresso?pagina=${pagina}`),
            { method: "PUT" }
        );

        if (!resposta.ok) throw new Error();

        alert("Progresso atualizado com sucesso!");
        await carregarLivros();

    } catch (erro) {
        alert("Erro ao atualizar o progresso.");
    }
}

// SALVAR ANOTAÇÕES
async function salvarAnotacoes(id) {
    const campo = document.getElementById(`anotacoes-${id}`);

    try {
        const resposta = await fetch(urlUsuario(`${API}/${id}/anotacoes`), {
            method: "PUT",
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            },
            body: campo.value
        });

        if (!resposta.ok) throw new Error();

        alert("Anotações salvas com sucesso!");
        await carregarLivros();

    } catch (erro) {
        alert("Erro ao salvar as anotações.");
    }
}

// EXCLUIR LIVRO
async function excluirLivro(id) {
    const confirmar = confirm("Tem certeza que deseja excluir este livro?");

    if (!confirmar) return;

    try {
        const resposta = await fetch(urlUsuario(`${API}/${id}`), {
            method: "DELETE"
        });

        if (!resposta.ok) throw new Error();

        alert("Livro excluído com sucesso!");
        await carregarLivros();

    } catch (erro) {
        alert("Erro ao excluir o livro.");
    }
}

// CADASTRAR LIVRO
document.getElementById("formLivro").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const mensagem = document.getElementById("mensagem");
    const arquivo = campoCapa.files[0];

    try {
        let imagemBase64 = "";

        if (arquivo) {
            if (arquivo.size > 2 * 1024 * 1024) {
                throw new Error("A imagem deve ter no máximo 2 MB.");
            }

            imagemBase64 = await new Promise((resolve, reject) => {
                const leitor = new FileReader();

                leitor.onload = () => resolve(leitor.result);
                leitor.onerror = () => reject(new Error("Erro ao ler a imagem."));

                leitor.readAsDataURL(arquivo);
            });
        }

        const totalPaginas = Number(
            document.getElementById("totalPaginas").value
        );

        const dataInicio =
            document.getElementById("dataInicio").value || null;

        const dataTermino =
            document.getElementById("dataTermino").value || null;


            const livroConcluido = Boolean(dataTermino);

        const livro = {
            titulo: document.getElementById("titulo").value.trim(),
            autor: document.getElementById("autor").value.trim(),

            totalPaginas: totalPaginas,
            paginaAtual: livroConcluido ? totalPaginas : 0,

            genero: document.getElementById("genero").value.trim(),
            capa: imagemBase64,

            dataInicio: dataInicio,
            dataTermino: dataTermino,

            avaliacao: document.getElementById("avaliacao").value
                ? Number(document.getElementById("avaliacao").value)
                : null,

            reacao: document.getElementById("reacao").value,
            fraseFavorita: document.getElementById("fraseFavorita").value.trim(),
            anotacoes: document.getElementById("anotacoes").value.trim(),

            status: livroConcluido ? "CONCLUIDO" : "QUERO_LER"
        };

        if (livro.dataInicio && livro.dataTermino &&
            livro.dataTermino < livro.dataInicio) {
            throw new Error(
                "A data de término não pode ser anterior à data de início."
            );
        }

        const resposta = await fetch(urlUsuario(API), {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=utf-8"
            },
            body: JSON.stringify(livro)
        });

        if (!resposta.ok) {
            throw new Error("Erro ao cadastrar o livro.");
        }

        mensagem.textContent = "Livro adicionado à sua estante! ✨";
        mensagem.style.color = "green";

        evento.target.reset();

        previewCapa.hidden = true;
        previewCapa.src = "";
        textoPreview.hidden = false;

        await carregarLivros();

    } catch (erro) {
        mensagem.textContent =
            erro.message || "Erro ao cadastrar. Verifique o servidor.";

        mensagem.style.color = "red";
    }
});

carregarLivros();

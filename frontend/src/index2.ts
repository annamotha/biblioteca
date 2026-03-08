document.addEventListener("DOMContentLoaded", () => {
    carregarAutores();
    carregarListas();

    const btnSalvarLivro = document.getElementById("btnSalvarLivro") as HTMLButtonElement;
    
    btnSalvarLivro?.addEventListener("click", async () => {
        const payload = {
            titulo: (document.getElementById("tituloLivro") as HTMLInputElement).value,
            anoPublicacao: parseInt((document.getElementById("anoPublicacao") as HTMLInputElement).value),
            isbn: (document.getElementById("isbn") as HTMLInputElement).value,
            quantidade: parseInt((document.getElementById("quantidade") as HTMLInputElement).value),
            autorId: parseInt((document.getElementById("selectAutor") as HTMLSelectElement).value)
        };

        const response = await fetch("http://localhost:3000/livros", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("Livro cadastrado com sucesso!");
        }
    });

    const btnEmprestar = document.getElementById("btnEmprestar") as HTMLButtonElement;
    
    btnEmprestar?.addEventListener("click", async () => {
        const usuarioId = parseInt((document.getElementById("usuarioId") as HTMLInputElement).value);
        const livrosIdsRaw = (document.getElementById("livrosIds") as HTMLInputElement).value;
        const diasParaDevolucao = parseInt((document.getElementById("prazo") as HTMLInputElement).value);

        const livrosIds = livrosIdsRaw.split(",").map(id => parseInt(id.trim()));

        const response = await fetch("http://localhost:3000/emprestimos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuarioId, livrosIds, diasParaDevolucao })
        });

        const result = await response.json();
        alert(result.message || "Erro ao processar empréstimo");
    });

    const btnSalvarUsuario = document.getElementById("btnSalvarUsuario") as HTMLButtonElement;
    
    btnSalvarUsuario?.addEventListener("click", async () => {
        const payload = {
            nome: (document.getElementById("nomeUsuario") as HTMLInputElement).value,
            email: (document.getElementById("emailUsuario") as HTMLInputElement).value,
            telefone: (document.getElementById("telUsuario") as HTMLInputElement).value
        };
    
        const response = await fetch("http://localhost:3000/usuarios", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    
        if (response.ok) {
            alert("Usuário cadastrado!");
            carregarListas();
        }
    });

    carregarEmprestimos();
});

async function carregarListas() {
    const listaU = document.getElementById("listaUsuarios") as HTMLUListElement;
    const listaL = document.getElementById("listaLivros") as HTMLUListElement;

    // Busca Usuários
    const resU = await fetch("http://localhost:3000/usuarios");
    const usuarios = await resU.json();
    listaU.innerHTML = usuarios.map((u: any) => `<li>ID: ${u.id} - ${u.nome}</li>`).join("");

    // Busca Livros
    const resL = await fetch("http://localhost:3000/livros");
    const livros = await resL.json();
    listaL.innerHTML = livros.map((l: any) => 
        `<li>ID: ${l.id} - ${l.titulo} (${l.quantidadeDisponivel} un)</li>`
    ).join("");
}

async function carregarAutores() {
    const select = document.getElementById("selectAutor") as HTMLSelectElement;
    try {
        const response = await fetch("http://localhost:3000/autores");
        const autores = await response.json();

        autores.forEach((autor: any) => {
            const option = document.createElement("option");
            option.value = autor.id;
            option.textContent = autor.nome;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar autores:", error);
    }
}

async function carregarEmprestimos() {
    const lista = document.getElementById("listaEmprestimos") as HTMLUListElement;
    const res = await fetch("http://localhost:3000/emprestimos");
    const dados = await res.json();
    console.log( dados );

    lista.innerHTML = dados.map((e: any) => {
        const hoje = new Date();
        const prevista = new Date(e.dataPrevistaDevolucao);
        const estaAtrasado = hoje > prevista && e.status === 'emprestado';
        
        return `
            <li style="color: ${estaAtrasado ? 'red' : 'black'}">
                ID: ${e.id} | Usuário: ${e.usuario.nome} | 
                Status: ${estaAtrasado ? 'ATRASADO' : e.status}
                ${e.status === 'emprestado' ? `<button onclick="devolverLivro(${e.id})">Devolver</button>` : ''}
            </li>
        `;
    }).join("");
}

async function devolverLivro(id: number) {
    const res = await fetch(`http://localhost:3000/emprestimos/${id}/devolucao`, {
        method: "PATCH"
    });
    
    if (res.ok) {
        alert("Devolução registrada e estoque atualizado!");
        location.reload(); 
    }
}

(window as any).devolverLivro = devolverLivro;
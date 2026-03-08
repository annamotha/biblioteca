import express from "express";
import { AppDataSource } from "./data-source";
import { Pessoa } from "./entity/Pessoa";
import { Autor } from "./entity/Autor";
import { Livro } from "./entity/Livro";
import { Usuario } from "./entity/Usuario";
import { Emprestimo } from "./entity/Emprestimo";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "http://127.0.0.1:5500",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json());

AppDataSource.initialize()
  .then(() => {
    console.log("Banco conectado!");

    app.post("/pessoas", async (req, res) => {
      try {
        const { nome, idade } = req.body;
        if (!nome || !idade) {
          return res.status(400).json({ error: "nome e idade são obrigatórios" });
        }

        const pessoa = new Pessoa(nome, idade);
        await AppDataSource.manager.save(pessoa);

        return res.status(201).json({
          message: "Pessoa cadastrada com sucesso",
          pessoa: pessoa
        });

      } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Erro ao salvar pessoa" });
      }
    });

    app.post("/autores", async (req, res) => {
      try {
        const { nome, nacionalidade, dataNascimento } = req.body;
        const autor = new Autor(nome, nacionalidade, new Date(dataNascimento));
        await AppDataSource.manager.save(autor);
        return res.status(201).json(autor);
      } catch (error) {
        return res.status(500).json({ error: "Erro ao cadastrar autor" });
      }
    });

    app.get("/autores", async (req, res) => {
      try {
          const autores = await AppDataSource.manager.find(Autor);
          return res.json(autores);
      } catch (error) {
          return res.status(500).json({ error: "Erro ao buscar autores" });
      }
    });

    app.post("/livros", async (req, res) => {
      try {
        const { titulo, anoPublicacao, isbn, quantidade, autorId } = req.body;
        
        const autor = await AppDataSource.manager.findOneBy(Autor, { id: autorId });
        if (!autor) return res.status(404).json({ error: "Autor não encontrado" });

        const livro = new Livro(titulo, anoPublicacao, isbn, quantidade, autor);
        await AppDataSource.manager.save(livro);
        return res.status(201).json(livro);
      } catch (error) {
        return res.status(500).json({ error: "Erro ao cadastrar livro" });
      }
    });

    app.post("/emprestimos", async (req, res) => {
      try {
        const { usuarioId, livrosIds, diasParaDevolucao } = req.body;

        const usuario = await AppDataSource.manager.findOneBy(Usuario, { id: usuarioId });
        if (!usuario) return res.status(404).json({ error: "Usuário não encontrado" });

        const livros = await AppDataSource.manager.createQueryBuilder(Livro, "livro")
          .where("livro.id IN (:...ids)", { ids: livrosIds })
          .getMany();

        if (livros.length === 0) return res.status(400).json({ error: "Nenhum livro válido encontrado" });

        const dataPrevista = new Date();
        dataPrevista.setDate(dataPrevista.getDate() + (diasParaDevolucao || 7));

        const emprestimo = new Emprestimo(usuario, livros, dataPrevista);

        for (const livro of livros) {
          if (livro.quantidadeDisponivel > 0) {
            livro.quantidadeDisponivel -= 1;
            await AppDataSource.manager.save(livro);
          } else {
            return res.status(400).json({ error: `O livro ${livro.titulo} está esgotado.` });
          }
        }
        
        await AppDataSource.manager.save(emprestimo);

        return res.status(201).json({
          message: "Empréstimo registrado com sucesso!",
          detalhes: emprestimo
        });
      } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Erro ao processar empréstimo" });
      }
    });

    app.get("/emprestimos", async (req, res) => {
      try {
          const repoEmprestimo = AppDataSource.getRepository(Emprestimo);
          const emprestimos = await repoEmprestimo.find({
              relations: ["usuario", "livros"]
          });

          return res.json(emprestimos);
      } catch (error) {
          console.error("Erro ao buscar empréstimos:", error);
          return res.status(500).json({ error: "Erro interno ao buscar empréstimos" });
      }
  });

    app.patch("/emprestimos/:id/devolucao", async (req, res) => {
      const { id } = req.params;
      const repoEmprestimo = AppDataSource.getRepository(Emprestimo);
      
      const emprestimo = await repoEmprestimo.findOne({ 
        where: { id: Number(id) }, 
        relations: ["livros"] 
      });

      if (!emprestimo) return res.status(404).json({ error: "Empréstimo não encontrado" });

      emprestimo.status = "devolvido";
      emprestimo.dataDevolucao = new Date();
      await repoEmprestimo.save(emprestimo);

      for (const livro of emprestimo.livros) {
        livro.quantidadeDisponivel += 1;
        await AppDataSource.manager.save(livro);
      }

      return res.json({ message: "Livros devolvidos com sucesso!" });
    });

    app.get("/livros", async (req, res) => {
      const livros = await AppDataSource.manager.find(Livro, { relations: ["autor"] });
      return res.json(livros);
    });

    app.post("/usuarios", async (req, res) => {
        try {
            const { nome, email, telefone } = req.body;
            if (!nome || !email) return res.status(400).json({ error: "Nome e Email são obrigatórios" });

            const usuario = new Usuario(nome, email, telefone);
            await AppDataSource.manager.save(usuario);

            return res.status(201).json(usuario);
        } catch (error) {
            return res.status(500).json({ error: "Erro ao cadastrar usuário" });
        }
    });
-
    app.get("/usuarios", async (req, res) => {
        const usuarios = await AppDataSource.manager.find(Usuario);
        return res.json(usuarios);
    });

    app.listen(3000, () => {
      console.log("Servidor rodando em http://localhost:3000");
    });
  })
  .catch((error) => console.log(error));
import { Column, Entity, PrimaryGeneratedColumn, ManyToOne } from "typeorm";
import { Autor } from "./Autor";

@Entity("livros")
class Livro {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 150 })
    titulo: string;

    @Column()
    anoPublicacao: number;

    @Column({ unique: true })
    isbn: string;

    @Column({ default: 0 })
    quantidadeDisponivel: number;

    @ManyToOne(() => Autor, (autor) => autor.livros)
    autor: Autor;

    constructor(titulo: string, anoPublicacao: number, isbn: string, quantidade: number, autor: Autor) {
        this.titulo = titulo;
        this.anoPublicacao = anoPublicacao;
        this.isbn = isbn;
        this.quantidadeDisponivel = quantidade;
        this.autor = autor;
    }
}

export { Livro };
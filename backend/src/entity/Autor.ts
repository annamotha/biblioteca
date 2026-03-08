import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { Livro } from "./Livro";

@Entity("autores")
class Autor {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    nome: string;

    @Column({ length: 50 })
    nacionalidade: string;

    @Column({ type: "date" })
    dataNascimento: Date;

    @OneToMany(() => Livro, (livro) => livro.autor)
    livros: Livro[];

    constructor(nome: string, nacionalidade: string, dataNascimento: Date) {
        this.nome = nome;
        this.nacionalidade = nacionalidade;
        this.dataNascimento = dataNascimento;
    }
}

export { Autor };
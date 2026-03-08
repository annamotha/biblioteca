import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, ManyToMany, JoinTable } from "typeorm";
import { Usuario } from "./Usuario";
import { Livro } from "./Livro";

@Entity("emprestimos")
class Emprestimo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    dataEmprestimo: Date;

    @Column({ type: "date" })
    dataPrevistaDevolucao: Date;

    @Column({ type: "date", nullable: true })
    dataDevolucao: Date | null;

    @Column({ type: "enum", enum: ["emprestado", "devolvido", "atrasado"], default: "emprestado" })
    status: string;

    @ManyToOne(() => Usuario)
    usuario: Usuario;

    @ManyToMany(() => Livro)
    @JoinTable()
    livros: Livro[];

    constructor(usuario: Usuario, livros: Livro[], dataDevolucaoPrevista: Date) {
        this.usuario = usuario;
        this.livros = livros;
        this.dataPrevistaDevolucao = dataDevolucaoPrevista;
        this.status = "emprestado";
    }

    public registrarDevolucao(): void {
        this.dataDevolucao = new Date();
        this.status = "devolvido";
    }
}

export { Emprestimo };
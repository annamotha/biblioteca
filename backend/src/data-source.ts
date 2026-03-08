import "reflect-metadata"
import { DataSource } from "typeorm"
import { Pessoa } from "./entity/Pessoa"
import { Emprestimo } from "./entity/Emprestimo"
import { Autor } from "./entity/Autor"
import { Livro } from "./entity/Livro"
import { Usuario } from "./entity/Usuario"

export const AppDataSource = new DataSource({
    type: "mysql",
    host: "localhost",
    port: 3306,
    username: "root",
    password: "",
    database: "biblioteca",
    synchronize: true,
    logging: false,
    entities: [Pessoa, Autor, Emprestimo, Livro, Usuario],
    migrations: [],
    subscribers: [],
})

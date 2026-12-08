import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { User } from "./User";


@Entity("audits")
export class Audit {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: "bigint",
        transformer: {
            to: (value: number) => value,
            from: (value: string) => Number(value),
        },
    })
    timestamp: number;

    @Column({ type: "int" })
    imported: number;

    @Column({ type: "int" })
    skipped: number;

    @OneToMany(() => User, (user) => user.audit)
    users: User[];
}
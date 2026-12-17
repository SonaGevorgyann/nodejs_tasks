import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable } from "typeorm";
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

    @ManyToMany(() => User, (user) => user.audits)
    @JoinTable({
    name: "audit_users",
    joinColumn: { name: "auditId" },
    inverseJoinColumn: { name: "userId" },
})
    users: User[];
}
import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from "typeorm";
import { Audit } from "./Audit";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int", unique: true, nullable: true })
    externalId: number | null;

    @Column()
    name: string;

    @Column({ type: "varchar", nullable: true })
    picture: string | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: {
            to: (value: number | null) => value,
            from: (value: string | null) => (value === null ? null : Number(value)),
        },
    })
    timestamp: number | null;

    @ManyToMany(() => Audit, (audit) => audit.users)
    audits: Audit[];

}
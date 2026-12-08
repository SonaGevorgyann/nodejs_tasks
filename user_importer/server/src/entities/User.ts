import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Audit } from "./Audit";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id: number;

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

     @Column({ type: "int", nullable: true })
    auditId: number | null;

    @ManyToOne(() => Audit, (audit) => audit.users, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "auditId" })
    audit: Audit | null;
}
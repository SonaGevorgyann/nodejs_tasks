import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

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
}
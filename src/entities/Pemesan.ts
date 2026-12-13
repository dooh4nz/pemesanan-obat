import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Pesanan } from "./Pesanan";

@Entity("pemesan")
export class Pemesan {
  @PrimaryGeneratedColumn()
  id_pemesan!: number;

  @Column({ type: "varchar", length: 150 })
  nama_lengkap!: string;

  @Column({ type: "varchar", length: 25 })
  no_telepon!: string;

  @Column({ type: "text" })
  alamat!: string;

  @Column({ type: "text", nullable: true })
  catatan_resep!: string | null;

  @OneToMany(() => Pesanan, (pesanan) => pesanan.pemesan)
  pesanan!: Pesanan[];
}
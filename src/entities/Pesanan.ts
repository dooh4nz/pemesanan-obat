import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { Pemesan } from "./Pemesan";
import { DetailPesanan } from "./DetailPesanan";

@Entity("pesanan")
export class Pesanan {
  @PrimaryGeneratedColumn()
  id_pesanan!: number;

  @Column({ type: "varchar", length: 50, unique: true })
  kode_transaksi!: string;

  @Column({ type: "int" })
  id_pemesan!: number;

  @CreateDateColumn({ type: "timestamp" })
  tanggal_pesan!: Date;

  @Column({ type: "int" })
  total_bayar!: number;

  @Column({ type: "varchar", length: 30, default: "selesai" })
  status_pesanan!: string; // menunggu_pembayaran, diproses, selesai

  @ManyToOne(() => Pemesan, (pemesan) => pemesan.pesanan, {
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "id_pemesan" })
  pemesan!: Pemesan;

  @OneToMany(() => DetailPesanan, (detail) => detail.pesanan, {
    cascade: true,
  })
  detail_pesanan!: DetailPesanan[];
}
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Pesanan } from "./Pesanan";
import { Obat } from "./Obat";

@Entity("detail_pesanan")
export class DetailPesanan {
  @PrimaryGeneratedColumn()
  id_detail!: number;

  @Column({ type: "int" })
  id_pesanan!: number;

  @Column({ type: "int" })
  id_obat!: number;

  @Column({ type: "int" })
  jumlah!: number;

  @Column({ type: "int" })
  harga_saat_pesan!: number;

  @Column({ type: "int" })
  subtotal!: number;

  @ManyToOne(() => Pesanan, (pesanan) => pesanan.detail_pesanan, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "id_pesanan" })
  pesanan!: Pesanan;

  @ManyToOne(() => Obat, (obat) => obat.detail_pesanan, {
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "id_obat" })
  obat!: Obat;
}
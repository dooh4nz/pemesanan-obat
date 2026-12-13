import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { DetailPesanan } from "./DetailPesanan";

@Entity("obat")
export class Obat {
  @PrimaryGeneratedColumn()
  id_obat!: number;

  @Column({ type: "varchar", length: 50, unique: true })
  kode_obat!: string;

  @Column({ type: "varchar", length: 150 })
  nama_obat!: string;

  @Column({ type: "varchar", length: 50 })
  kategori!: string; // Obat Bebas, Obat Bebas Terbatas, Obat Keras/Resep

  @Column({ type: "varchar", length: 30 })
  satuan!: string; // strip, botol, tablet, box

  @Column({ type: "int" })
  harga_satuan!: number;

  @Column({ type: "int", default: 0 })
  stok!: number;

  @OneToMany(() => DetailPesanan, (detail) => detail.obat)
  detail_pesanan!: DetailPesanan[];
}
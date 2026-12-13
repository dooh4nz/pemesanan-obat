import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { Obat } from "../entities/Obat";
import { Pemesan } from "../entities/Pemesan";
import { Pesanan } from "../entities/Pesanan";
import { DetailPesanan } from "../entities/DetailPesanan";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "db_pemesanan_apotek",
  synchronize: true,
  logging: false,
  entities: [Obat, Pemesan, Pesanan, DetailPesanan],
});
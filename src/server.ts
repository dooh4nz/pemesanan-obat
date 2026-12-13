import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { AppDataSource } from "./config/database";
import { Obat } from "./entities/Obat";
import apotekRoutes from "./routes/apotekRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api", apotekRoutes);

async function seedInitialObat() {
  const obatRepo = AppDataSource.getRepository(Obat);
  const count = await obatRepo.count();
  if (count === 0) {
    const initialObat = obatRepo.create([
      {
        kode_obat: "OBT-001",
        nama_obat: "Paracetamol 500mg",
        kategori: "Obat Bebas",
        satuan: "strip",
        harga_satuan: 8000,
        stok: 50,
      },
      {
        kode_obat: "OBT-002",
        nama_obat: "OBH Combi Batuk Flu 100ml",
        kategori: "Obat Bebas Terbatas",
        satuan: "botol",
        harga_satuan: 22000,
        stok: 25,
      },
      {
        kode_obat: "OBT-003",
        nama_obat: "Amoxicillin 500mg",
        kategori: "Obat Keras/Resep",
        satuan: "strip",
        harga_satuan: 15000,
        stok: 30,
      },
      {
        kode_obat: "OBT-004",
        nama_obat: "Vitamin C 500mg IPI",
        kategori: "Obat Bebas",
        satuan: "botol",
        harga_satuan: 12000,
        stok: 40,
      },
    ]);
    await obatRepo.save(initialObat);
    console.log("Data master obat awal berhasil ditambahkan.");
  }
}

AppDataSource.initialize()
  .then(async () => {
    console.log("Database db_pemesanan_apotek berhasil terhubung!");
    await seedInitialObat();

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Gagal menghubungkan database:", error);
  });
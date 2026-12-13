import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { Obat } from "../entities/Obat";
import { Pemesan } from "../entities/Pemesan";
import { Pesanan } from "../entities/Pesanan";
import { DetailPesanan } from "../entities/DetailPesanan";

// 1. MANAJEMEN DATA OBAT
export const getAllObat = async (_req: Request, res: Response) => {
  try {
    const obatRepo = AppDataSource.getRepository(Obat);
    const data = await obatRepo.find({ order: { id_obat: "ASC" } });
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createObat = async (req: Request, res: Response) => {
  try {
    const { kode_obat, nama_obat, kategori, satuan, harga_satuan, stok } = req.body;

    if (!kode_obat?.trim() || !nama_obat?.trim() || !kategori || !satuan) {
      return res.status(400).json({
        success: false,
        message: "Kode obat, nama obat, kategori, dan satuan wajib diisi.",
      });
    }

    if (Number(harga_satuan) <= 0 || Number(stok) < 0) {
      return res.status(400).json({
        success: false,
        message: "Harga satuan harus lebih dari 0 dan stok minimal 0.",
      });
    }

    const obatRepo = AppDataSource.getRepository(Obat);
    const existing = await obatRepo.findOneBy({ kode_obat: kode_obat.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Kode obat '${kode_obat}' sudah digunakan.`,
      });
    }

    const newObat = obatRepo.create({
      kode_obat: kode_obat.trim(),
      nama_obat: nama_obat.trim(),
      kategori,
      satuan,
      harga_satuan: Number(harga_satuan),
      stok: Number(stok),
    });

    const saved = await obatRepo.save(newObat);
    res.status(201).json({
      success: true,
      message: "Data obat baru berhasil ditambahkan.",
      data: saved,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateObat = async (req: Request, res: Response) => {
  try {
    const id_obat = Number(req.params.id);
    const { nama_obat, kategori, satuan, harga_satuan, stok } = req.body;

    const obatRepo = AppDataSource.getRepository(Obat);
    const obat = await obatRepo.findOneBy({ id_obat });

    if (!obat) {
      return res.status(404).json({
        success: false,
        message: "Data obat tidak ditemukan.",
      });
    }

    if (harga_satuan !== undefined && Number(harga_satuan) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Harga satuan harus lebih dari 0.",
      });
    }

    if (stok !== undefined && Number(stok) < 0) {
      return res.status(400).json({
        success: false,
        message: "Stok tidak boleh negatif.",
      });
    }

    if (nama_obat) obat.nama_obat = nama_obat.trim();
    if (kategori) obat.kategori = kategori;
    if (satuan) obat.satuan = satuan;
    if (harga_satuan !== undefined) obat.harga_satuan = Number(harga_satuan);
    if (stok !== undefined) obat.stok = Number(stok);

    const updated = await obatRepo.save(obat);
    res.json({
      success: true,
      message: "Data master obat berhasil diperbarui.",
      data: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. DATA PEMESAN (PASIEN)
export const getAllPemesan = async (_req: Request, res: Response) => {
  try {
    const pemesanRepo = AppDataSource.getRepository(Pemesan);
    const data = await pemesanRepo.find({ order: { id_pemesan: "DESC" } });
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. TRANSAKSI PEMESANAN JSON & POTONG STOK OTOMATIS
export const createPesanan = async (req: Request, res: Response) => {
  try {
    const { pemesan, items, status_pesanan } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Keranjang pesanan minimal berisi 1 item obat.",
      });
    }

    if (!pemesan) {
      return res.status(400).json({
        success: false,
        message: "Data pemesan wajib diisi.",
      });
    }

    if (!pemesan.id_pemesan) {
      if (
        !pemesan.nama_lengkap?.trim() ||
        !pemesan.no_telepon?.trim() ||
        !pemesan.alamat?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Nama lengkap, nomor telepon, dan alamat pemesan wajib diisi.",
        });
      }
    }

    const result = await AppDataSource.transaction(async (manager) => {
      let dataPemesan: Pemesan;

      if (pemesan.id_pemesan) {
        const existingPemesan = await manager.findOneBy(Pemesan, {
          id_pemesan: Number(pemesan.id_pemesan),
        });
        if (!existingPemesan) {
          throw new Error("Data pemesan yang dipilih tidak ditemukan.");
        }
        if (pemesan.catatan_resep !== undefined) {
          existingPemesan.catatan_resep = pemesan.catatan_resep?.trim() || null;
          await manager.save(existingPemesan);
        }
        dataPemesan = existingPemesan;
      } else {
        const newPemesan = manager.create(Pemesan, {
          nama_lengkap: pemesan.nama_lengkap.trim(),
          no_telepon: pemesan.no_telepon.trim(),
          alamat: pemesan.alamat.trim(),
          catatan_resep: pemesan.catatan_resep?.trim() || null,
        });
        dataPemesan = await manager.save(newPemesan);
      }

      let totalBayar = 0;
      const detailEntities: DetailPesanan[] = [];

      for (const item of items) {
        const idObat = Number(item.id_obat);
        const jumlah = Number(item.jumlah);

        if (!idObat || isNaN(jumlah) || jumlah < 1) {
          throw new Error("Jumlah pemesanan setiap obat minimal 1 unit.");
        }

        const obat = await manager.findOneBy(Obat, { id_obat: idObat });
        if (!obat) {
          throw new Error(`Obat dengan ID ${idObat} tidak ditemukan.`);
        }

        if (jumlah > obat.stok) {
          throw new Error(
            `Stok '${obat.nama_obat}' tidak mencukupi (tersedia: ${obat.stok} ${obat.satuan}, diminta: ${jumlah}).`
          );
        }

        const hargaSaatPesan = obat.harga_satuan;
        const subtotal = hargaSaatPesan * jumlah;
        totalBayar += subtotal;

        obat.stok -= jumlah;
        await manager.save(obat);

        const detail = manager.create(DetailPesanan, {
          id_obat: obat.id_obat,
          jumlah,
          harga_saat_pesan: hargaSaatPesan,
          subtotal,
        });
        detailEntities.push(detail);
      }

      const kodeTransaksi = `TRX-${Date.now()}`;
      const pesananBaru = manager.create(Pesanan, {
        kode_transaksi: kodeTransaksi,
        id_pemesan: dataPemesan.id_pemesan,
        total_bayar: totalBayar,
        status_pesanan: status_pesanan || "selesai",
      });

      const savedPesanan = await manager.save(pesananBaru);

      for (const detail of detailEntities) {
        detail.id_pesanan = savedPesanan.id_pesanan;
      }
      await manager.save(DetailPesanan, detailEntities);

      return await manager.findOne(Pesanan, {
        where: { id_pesanan: savedPesanan.id_pesanan },
        relations: ["pemesan", "detail_pesanan", "detail_pesanan.obat"],
      });
    });

    res.status(201).json({
      success: true,
      message: "Transaksi pemesanan berhasil disimpan.",
      kode_transaksi: result?.kode_transaksi,
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Gagal memproses pesanan.",
    });
  }
};

export const getAllPesanan = async (_req: Request, res: Response) => {
  try {
    const pesananRepo = AppDataSource.getRepository(Pesanan);
    const data = await pesananRepo.find({
      relations: ["pemesan", "detail_pesanan", "detail_pesanan.obat"],
      order: { id_pesanan: "DESC" },
    });
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
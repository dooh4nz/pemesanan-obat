import { Router } from "express";
import {
  getAllObat,
  createObat,
  updateObat,
  getAllPemesan,
  createPesanan,
  getAllPesanan,
} from "../controllers/apotekController";

const router = Router();

router.get("/obat", getAllObat);
router.post("/obat", createObat);
router.put("/obat/:id", updateObat);

router.get("/pemesan", getAllPemesan);

router.get("/pesanan", getAllPesanan);
router.post("/pesanan", createPesanan);

export default router;
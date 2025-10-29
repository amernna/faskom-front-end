import express, { type Request, type Response } from "express";
import axios from "axios";

const router = express.Router();

router.get("/stock-data", async (_req: Request, res: Response) => {
  try {
    const API_URL = "https://mocki.io/v1/07af900f-edc9-418b-9eb7-56f2d4ac76c5";
    const response = await axios.get(API_URL);
    const data = response.data;

    res.status(200).json({
      message: "✅ Data grafik saham berhasil diambil",
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("❌ Gagal ambil data:", error);
    res.status(500).json({ error: "Gagal ambil data" });
  }
});

export default router;

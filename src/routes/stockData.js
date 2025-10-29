import express from "express";
import axios from "axios";
const router = express.Router();
router.get("/stock-data", async (_req, res) => {
    try {
        const API_URL = "https://mocki.io/v1/07af900f-edc9-418b-9eb7-56f2d4ac76c5";
        const response = await axios.get(API_URL);
        const rawData = response.data;
        const formattedData = rawData.map((item) => ({
            id: item.id,
            date: item.date,
            close: item.close,
        }));
        res.status(200).json({
            message: "✅ Data grafik saham berhasil diambil",
            count: formattedData.length,
            data: formattedData,
        });
    }
    catch (error) {
        console.error("❌ Gagal ambil data grafik saham:", error);
        res.status(500).json({ error: "Gagal ambil data grafik saham" });
    }
});
export default router;
//# sourceMappingURL=stockData.js.map
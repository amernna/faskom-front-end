import { Router } from "express";
import axios from "axios";
const router = Router();
router.post("/search-user", async (req, res) => {
    const { search } = req.body;
    if (!search)
        return res.status(400).json({ error: "search is required" });
    try {
        const response = await axios.post(process.env.MEVENT_SEARCH_URL, new URLSearchParams({
            cari: search,
            token: process.env.MEVENT_SEARCH_TOKEN,
        }), { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
        return res.json(response.data);
    }
    catch (err) {
        console.error("❌ Search user error:", err.message);
        return res.status(500).json({ error: "Failed to search user" });
    }
});
export default router;
//# sourceMappingURL=search.js.map
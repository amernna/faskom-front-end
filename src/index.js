import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import investorRouter from "./routes/investor.js";
import stockDataRouter from "./routes/stockData.js";
const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));
app.use("/api", investorRouter);
app.use("/api", stockDataRouter);
app.use("/api", investorRouter);
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});
app.use((err, req, res, next) => {
    console.error("❌ Internal Server Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
});
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map
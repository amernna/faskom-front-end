import { Router, type Request, type Response } from "express";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import csvParser from "csv-parser";
import fs from "fs";
import { Parser } from "json2csv";
import * as XLSX from "xlsx";
import axios from "axios";

const prisma = new PrismaClient();
const router = Router();

const upload = multer({ dest: "uploads/" });

type InvestorRow = {
  tanggal: string;
  nama: string;
  jumlah: string | number;
};

router.post("/investor-upload", upload.single("file"), async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: "File CSV wajib diupload" });

  const results: InvestorRow[] = [];

  try {
    fs.createReadStream(req.file.path)
      .pipe(csvParser())
      .on("data", (row: InvestorRow) => results.push(row))
      .on("end", async () => {
        for (const row of results) {
          await prisma.investorData.create({
            data: {
              tanggal: new Date(row.tanggal),
              nama: row.nama,
              jumlah: Number(row.jumlah),
            },
          });
        }

        if (!req.file?.path) return res.status(400).json({ error: "File CSV wajib diupload" });

        fs.createReadStream(req.file.path)

      });
  } catch (err) {
    console.error("❌ Upload CSV error:", err);
    res.status(500).json({ error: "Gagal upload CSV" });
  }
});

router.post("/investor-upload-excel", upload.single("file"), async (req: Request, res: Response) => {

  if (!req.file?.path) {
    return res.status(400).json({ error: "File Excel wajib diupload" });
  }

  const filePath = req.file.path;

  try {

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = sheetName ? workbook.Sheets[sheetName] : undefined;

    if (!worksheet) {
      return res.status(400).json({ error: "Sheet Excel tidak ditemukan" });
    }

    const sheet = XLSX.utils.sheet_to_json<InvestorRow>(worksheet);
    const investors = sheet.map((row) => ({
      tanggal: row.tanggal ? new Date(row.tanggal) : new Date(),
      nama: row.nama ?? "Unknown",
      jumlah: Number(row.jumlah ?? 0),
    }));

    await prisma.investorData.createMany({ data: investors });

    fs.unlinkSync(filePath);

    res.json({ message: "✅ Data investor (Excel) berhasil diupload", count: investors.length });
  } catch (err) {
    console.error("❌ Upload Excel error:", err);
    res.status(500).json({ error: "Gagal upload Excel" });
  }
});



router.get("/investor-data", async (req: Request, res: Response) => {
  try {
    const {
      from,
      to,
      page = "1",
      pageSize = "20",
      minJumlah,
      maxJumlah,
      search = ""
    } = req.query;

    const filters: any = {};

    if (from && to) {
      filters.tanggal = {
        gte: new Date(from as string),
        lte: new Date(to as string),
      };
    }

    if (minJumlah || maxJumlah) {
      filters.jumlah = {};
      if (minJumlah) filters.jumlah.gte = Number(minJumlah);
      if (maxJumlah) filters.jumlah.lte = Number(maxJumlah);
    }

    if (search) {
      filters.nama = { contains: String(search), mode: "insensitive" };
    }

    const skip = (Number(page) - 1) * Number(pageSize);
    const take = Number(pageSize);

    const data = await prisma.investorData.findMany({
      where: filters,
      skip,
      take,
      orderBy: { tanggal: "desc" },
    });

    const total = await prisma.investorData.count({ where: filters });

    res.json({
      data,
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        total,
        totalPages: Math.ceil(total / Number(pageSize)),
      },
    });
  } catch (err) {
    console.error("❌ Get data error:", err);
    res.status(500).json({ error: "Gagal ambil data investor" });
  }
});


router.get("/investor-analysis", async (req: Request, res: Response) => {
  try {
    let {
      tanggal1,
      tanggal2,
      limit = "40",
      page = "1",
      pageSize = "10",
      search = "",
      outstandingShare = "0",
      freeFloat = "0",
    } = req.query;

    const limitNum = Number(limit);
    const pageNum = Number(page);
    const pageSizeNum = Number(pageSize);
    const osNum = Number(outstandingShare);
    const ffNum = Number(freeFloat);

    const lastDates = await prisma.investorData.findMany({
      select: { tanggal: true },
      orderBy: { tanggal: "desc" },
      take: 2,
    });

    const defaultT2 = lastDates[0]?.tanggal || new Date();
    const defaultT1 = lastDates[1]?.tanggal || new Date(defaultT2.getTime() - 24 * 60 * 60 * 1000);

    const parseDate = (d: any, fallback: Date) => {
      if (!d) return fallback;
      const parsed = new Date(d as string);
      return isNaN(parsed.getTime()) ? fallback : parsed;
    };

    const t1 = parseDate(tanggal1, defaultT1);
    const t2 = parseDate(tanggal2, defaultT2);

    const prevDataRows = await prisma.investorData.groupBy({
      by: ["nama"],
      _sum: { jumlah: true },
      where: { tanggal: t1 },
    });
    const prevData: Record<string, number> = {};
    prevDataRows.forEach((r) => (prevData[r.nama] = r._sum.jumlah || 0));

    const currDataRows = await prisma.investorData.groupBy({
      by: ["nama"],
      _sum: { jumlah: true },
      where: { tanggal: t2 },
      orderBy: { _sum: { jumlah: "desc" } },
      take: limitNum,
    });
    const currData: Record<string, number> = {};
    currDataRows.forEach((r) => (currData[r.nama] = r._sum.jumlah || 0));

    const allNama = Array.from(new Set([...Object.keys(prevData), ...Object.keys(currData)]));

    const buyers: any[] = [];
    const sellers: any[] = [];
    const shareholders: any[] = [];

    const formatNumber = (n: number) => n.toLocaleString("id-ID");

    allNama.forEach((nama) => {
      if (search && !nama.toLowerCase().includes((search as string).toLowerCase())) return;

      const oldVal = prevData[nama] || 0;
      const newVal = currData[nama] || 0;
      const diff = newVal - oldVal;
      const percent = oldVal > 0 ? parseFloat(((diff / oldVal) * 100).toFixed(2)) : 100;

      const outstanding = osNum > 0 ? parseFloat(((newVal / osNum) * 100).toFixed(2)) : 0;
      const freefloat = ffNum > 0 ? parseFloat(((newVal / ffNum) * 100).toFixed(2)) : 0;

      if (diff > 0)
        buyers.push({
          nama,
          old: formatNumber(oldVal),
          new: formatNumber(newVal),
          diff,
          percent,
        });
      else if (diff < 0)
        sellers.push({
          nama,
          old: formatNumber(oldVal),
          new: formatNumber(newVal),
          diff,
          percent,
        });

      shareholders.push({
        nama,
        old: formatNumber(oldVal),
        new: formatNumber(newVal),
        diff,
        percent,
        outstanding: outstanding.toLocaleString("id-ID", { minimumFractionDigits: 2 }) + "%",
        freefloat: freefloat.toLocaleString("id-ID", { minimumFractionDigits: 2 }) + "%",
      });
    });

    const paginate = (arr: any[]) => {
      const start = (pageNum - 1) * pageSizeNum;
      return arr.slice(start, start + pageSizeNum);
    };

    buyers.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
    sellers.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
    shareholders.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

    res.json({
      buyers: paginate(buyers),
      sellers: paginate(sellers),
      shareholders: paginate(shareholders),
      fromDate: t1.toISOString().slice(0, 10),
      toDate: t2.toISOString().slice(0, 10),
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        totalBuyers: buyers.length,
        totalSellers: sellers.length,
        totalShareholders: shareholders.length,
        totalPagesBuyers: Math.ceil(buyers.length / pageSizeNum),
        totalPagesSellers: Math.ceil(sellers.length / pageSizeNum),
        totalPagesShareholders: Math.ceil(shareholders.length / pageSizeNum),
      },
    });
  } catch (err) {
    console.error("❌ Analysis error:", err);
    res.status(500).json({ error: "Gagal analisis data" });
  }
});


router.get("/investor-summary", async (_req: Request, res: Response) => {
  try {
    const totalInvestor = await prisma.investorData.count();
    const totalSharesAgg = await prisma.investorData.aggregate({
      _sum: { jumlah: true },
    });

    const top5 = await prisma.investorData.groupBy({
      by: ["nama"],
      _sum: { jumlah: true },
      orderBy: { _sum: { jumlah: "desc" } },
      take: 5,
    });

    res.json({
      totalInvestor,
      totalShares: totalSharesAgg._sum.jumlah || 0,
      top5,
    });
  } catch (err) {
    console.error("❌ Summary error:", err);
    res.status(500).json({ error: "Gagal ambil summary" });
  }
});

router.get("/investor-export", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.investorData.findMany({
      orderBy: { tanggal: "asc" },
    });

    const fields = ["tanggal", "nama", "jumlah"];
    const parser = new Parser({ fields });
    const csv = parser.parse(data);

    res.header("Content-Type", "text/csv");
    res.attachment("investor-data.csv");
    return res.send(csv);
  } catch (err) {
    console.error("❌ Export CSV error:", err);
    res.status(500).json({ error: "Gagal export data" });
  }
});

router.delete("/investor-data/:date", async (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    if (!date) return res.status(400).json({ error: "Tanggal wajib diisi" });

    const deleted = await prisma.investorData.deleteMany({ where: { tanggal: new Date(date) } });
    res.json({ message: "✅ Data dihapus", deleted: deleted.count });
  } catch (err) {
    console.error("❌ Hapus error:", err);
    res.status(500).json({ error: "Gagal hapus data" });
  }
});

router.delete("/investor-clear", async (_req: Request, res: Response) => {
  try {
    const deleted = await prisma.investorData.deleteMany({});
    res.json({ message: "✅ Semua data investor dihapus", deleted: deleted.count });
  } catch (err) {
    console.error("❌ Clear error:", err);
    res.status(500).json({ error: "Gagal clear data" });
  }
});
router.get("/stock-data", async (_req: Request, res: Response) => {
  try {
    const API_URL = "https://mocki.io/v1/07af900f-edc9-418b-9eb7-56f2d4ac76c5";

    const response = await axios.get(API_URL);
    const rawData = response.data;

    const formattedData = rawData.map((item: any) => ({
      id: item.id,
      date: item.date,
      close: item.close,
    }));

    res.status(200).json({
      message: "✅ Data grafik saham berhasil diambil",
      count: formattedData.length,
      data: formattedData,
    });
  } catch (error) {
    console.error("❌ Gagal ambil data grafik saham:", error);
    res.status(500).json({ error: "Gagal ambil data grafik saham" });
  }
});

export default router;

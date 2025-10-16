import { Router } from "express";
import type { Request, Response } from "express";
import axios from "axios";
import type { User } from "@prisma/client";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const router = Router();

router.post("/request-otp", async (req: Request, res: Response) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "phone is required" });

  try {
    const response = await axios.post(
      process.env.MEVENT_URL!,
      new URLSearchParams({
        token: process.env.TOKEN_MEVENT!,
        nohp: phone,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    return res.json(response.data);
  } catch (err: any) {
    console.error("❌ Request OTP error:", err.message);
    return res.status(500).json({ error: "Failed to request OTP" });
  }
});

router.post("/confirm-otp", async (req: Request, res: Response) => {
  const { phone, otp } = req.body;
  if (!phone || !otp)
    return res.status(400).json({ error: "phone and otp are required" });

  try {
    const response = await axios.post(
      process.env.MEVENT_URL!,
      new URLSearchParams({
        token: process.env.TOKEN_MEVENT!,
        username: phone,
        passw: otp,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const result = response.data;

    if (result.login === "ok") {
      let user: User | null = await prisma.user.findUnique({
        where: { phone },
      });

      if (!user) {
        user = await prisma.user.create({
          data: { phone, role: "APPROVED" }, // default role
        });
      }

      if (!user) {
        return res.status(500).json({ error: "User creation failed" });
      }

      const token = jwt.sign(
        { sub: user.id, phone: user.phone, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: "24h" }
      );

      return res.json({ success: true, user, token });
    } else {
      return res
        .status(401)
        .json({ success: false, message: "OTP invalid", result });
    }
  } catch (err: any) {
    console.error("❌ Confirm OTP error:", err.message);
    return res.status(500).json({ error: "Failed to confirm OTP" });
  }
});

export default router;

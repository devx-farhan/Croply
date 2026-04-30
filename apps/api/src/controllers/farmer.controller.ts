import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { uploadToR2 } from "../lib/r2.js";
import { signToken } from "../lib/jwt.js";
import { loginSchema, signupSchema } from "../validators/farmer.validator.js";

export async function signup(req: Request, res: Response): Promise<void> {
  console.log("[farmer/signup] Request received", {
    fields: Object.keys(req.body),
    hasFile: !!req.file,
    ip: req.ip,
  });

  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[farmer/signup] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { fullName, email, phone, password, locality, district, state, pincode } = parsed.data;

  try {
    console.log("[farmer/signup] Checking for existing account:", email);
    const existing = await prisma.farmer.findUnique({ where: { email } });
    if (existing) {
      console.log("[farmer/signup] Email already registered:", email);
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    let profilePicUrl: string | undefined;
    if (req.file) {
      console.log("[farmer/signup] Uploading profile pic", {
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
      profilePicUrl = await uploadToR2(
        req.file.buffer,
        req.file.mimetype,
        "profile-pics",
        req.file.originalname
      );
      console.log("[farmer/signup] Profile pic uploaded:", profilePicUrl);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    console.log("[farmer/signup] Creating farmer record for:", email);
    const farmer = await prisma.farmer.create({
      data: { fullName, email, phone, passwordHash, profilePicUrl, locality, district, state, pincode },
    });

    const { passwordHash: _ph, ...safeFarmer } = farmer;
    console.log("[farmer/signup] Farmer created successfully, id:", farmer.id);

    res.status(201).json({ farmer: safeFarmer });
  } catch (err) {
    console.error("[farmer/signup] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { id: farmerId },
      select: {
        id: true, fullName: true, email: true, phone: true,
        profilePicUrl: true, locality: true, district: true,
        state: true, pincode: true,
      },
    });
    if (!farmer) {
      res.status(404).json({ error: "Farmer not found" });
      return;
    }
    res.json({ farmer });
  } catch (err) {
    console.error("[farmer/getMe] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  console.log("[farmer/login] Request received", { email: req.body?.email, ip: req.ip });

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[farmer/login] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const farmer = await prisma.farmer.findUnique({ where: { email } });
    if (!farmer) {
      console.log("[farmer/login] No account found for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, farmer.passwordHash);
    if (!valid) {
      console.log("[farmer/login] Wrong password for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = signToken({ sub: farmer.id, email: farmer.email, role: "farmer" });
    const { passwordHash: _ph, ...safeFarmer } = farmer;

    console.log("[farmer/login] Login successful, id:", farmer.id);
    res.status(200).json({ token, farmer: safeFarmer });
  } catch (err) {
    console.error("[farmer/login] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

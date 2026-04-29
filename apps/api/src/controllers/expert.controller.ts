import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { uploadToR2 } from "../lib/r2.js";
import { signToken } from "../lib/jwt.js";
import { loginSchema, signupSchema } from "../validators/expert.validator.js";

export async function signup(req: Request, res: Response): Promise<void> {
  console.log("[signup] Request received", {
    fields: Object.keys(req.body),
    hasFile: !!req.file,
    ip: req.ip,
  });

  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[signup] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { fullName, email, phone, qualification, yearsOfExp, password, locality, district, state, pincode } = parsed.data;

  try {
    console.log("[signup] Checking for existing account:", email);
    const existing = await prisma.expert.findUnique({ where: { email } });
    if (existing) {
      console.log("[signup] Email already registered:", email);
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    let profilePicUrl: string | undefined;
    if (req.file) {
      console.log("[signup] Uploading profile pic", {
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
      profilePicUrl = await uploadToR2(
        req.file.buffer,
        req.file.mimetype,
        "profile-pics",
        req.file.originalname
      );
      console.log("[signup] Profile pic uploaded:", profilePicUrl);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    console.log("[signup] Creating expert record for:", email);
    const expert = await prisma.expert.create({
      data: { fullName, email, phone, qualification, yearsOfExp, passwordHash, profilePicUrl, locality, district, state, pincode },
    });

    const { passwordHash: _ph, ...safeExpert } = expert;
    console.log("[signup] Expert created successfully, id:", expert.id);

    res.status(201).json({ expert: safeExpert });
  } catch (err) {
    console.error("[signup] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  console.log("[login] Request received", { email: req.body?.email, ip: req.ip });

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[login] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (!expert) {
      console.log("[login] No account found for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, expert.passwordHash);
    if (!valid) {
      console.log("[login] Wrong password for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = signToken({ sub: expert.id, email: expert.email });
    const { passwordHash: _ph, ...safeExpert } = expert;

    console.log("[login] Login successful, id:", expert.id);
    res.status(200).json({ token, expert: safeExpert });
  } catch (err) {
    console.error("[login] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

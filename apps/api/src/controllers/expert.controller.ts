import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { uploadToR2 } from "../lib/r2.js";
import { signToken } from "../lib/jwt.js";
import { loginSchema, signupSchema, updateProfileSchema } from "../validators/expert.validator.js";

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

  const { fullName, email, phone, qualification, domain, yearsOfExp, visitRate, callRate, password, locality, district, state, pincode } = parsed.data;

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
      data: { fullName, email, phone, qualification, domain, yearsOfExp, visitRate, callRate, passwordHash, profilePicUrl, locality, district, state, pincode },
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

    const token = signToken({ sub: expert.id, email: expert.email, role: "expert" });
    const { passwordHash: _ph, ...safeExpert } = expert;

    console.log("[login] Login successful, id:", expert.id);
    res.status(200).json({ token, expert: safeExpert });
  } catch (err) {
    console.error("[login] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: {
        id: true, fullName: true, email: true, phone: true,
        qualification: true, domain: true, yearsOfExp: true,
        visitRate: true, callRate: true, profilePicUrl: true,
        locality: true, district: true, state: true, pincode: true,
      },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    res.json({ expert });
  } catch (err) {
    console.error("[getMe] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    const expert = await prisma.expert.update({
      where: { id: expertId },
      data: parsed.data,
      select: {
        id: true, fullName: true, email: true, phone: true,
        qualification: true, domain: true, yearsOfExp: true,
        visitRate: true, callRate: true, profilePicUrl: true,
        locality: true, district: true, state: true, pincode: true,
      },
    });
    console.log("[updateProfile] Updated expert:", expertId);
    res.json({ expert });
  } catch (err) {
    console.error("[updateProfile] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

const EXPERT_SELECT = {
  id: true,
  fullName: true,
  domain: true,
  qualification: true,
  yearsOfExp: true,
  visitRate: true,
  callRate: true,
  profilePicUrl: true,
} as const;

export async function listExperts(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const { domain } = req.query;
  const domainFilter = domain && typeof domain === "string" ? { domain } : {};

  try {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) {
      res.status(404).json({ error: "Farmer not found" });
      return;
    }

    // Level 1: exact pincode match
    let experts = await prisma.expert.findMany({
      where: { pincode: farmer.pincode, ...domainFilter },
      select: EXPERT_SELECT,
    });

    // Level 2: same district fallback
    if (experts.length === 0) {
      experts = await prisma.expert.findMany({
        where: { district: farmer.district, ...domainFilter },
        select: EXPERT_SELECT,
      });
    }

    // Level 3: same state fallback
    if (experts.length === 0) {
      experts = await prisma.expert.findMany({
        where: { state: farmer.state, ...domainFilter },
        select: EXPERT_SELECT,
      });
    }

    res.json({ experts });
  } catch (err) {
    console.error("[listExperts] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

const EXPERT_DETAIL_SELECT = {
  id: true,
  fullName: true,
  domain: true,
  qualification: true,
  yearsOfExp: true,
  visitRate: true,
  callRate: true,
  profilePicUrl: true,
  phone: true,
  locality: true,
  district: true,
  state: true,
  pincode: true,
} as const;

export async function getExpert(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  try {
    const expert = await prisma.expert.findUnique({ where: { id }, select: EXPERT_DETAIL_SELECT });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    res.json({ expert });
  } catch (err) {
    console.error("[getExpert] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

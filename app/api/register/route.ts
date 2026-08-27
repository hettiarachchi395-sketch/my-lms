import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    // 1. Fields සියල්ල තියෙනවාදැයි පරීක්ෂා කිරීම
    if (!name || !email || !password) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // 2. මේ Email එකෙන් කලින් User කෙනෙක් Register වී ඇත්දැයි බලමු
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return new NextResponse("Email already exists", { status: 400 });
    }

    // 3. Password එක Encrypt (Hash) කිරීම
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. අලුත් User ව Database එකේ Create කිරීම
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[REGISTER_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
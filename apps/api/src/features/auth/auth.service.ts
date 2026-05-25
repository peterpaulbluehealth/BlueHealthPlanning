import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";

interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export async function findOrCreateUserByGoogle({
  googleId,
  email,
  name,
  avatarUrl,
}: GoogleProfile) {
  const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;
  if (allowedDomain) {
    const emailDomain = email.split("@")[1];
    if (emailDomain !== allowedDomain) {
      throw new AppError(403, "FORBIDDEN", `Only @${allowedDomain} email addresses are allowed`);
    }
  }

  // Try to find by googleId first, then by email
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
    include: { staffProfile: true },
  });

  if (user) {
    // Update existing user
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleId,
        name,
        avatarUrl: avatarUrl ?? undefined,
      },
      include: { staffProfile: true },
    });
  } else {
    // Create new user
    user = await prisma.user.create({
      data: {
        googleId,
        email,
        name,
        avatarUrl: avatarUrl ?? undefined,
        role: "FRONT_DESK",
        isActive: true,
      },
      include: { staffProfile: true },
    });
  }

  // Ensure StaffProfile exists
  if (!user.staffProfile) {
    await prisma.staffProfile.create({
      data: {
        userId: user.id,
        contractType: "FIXED_FULL_TIME",
        maxHoursPerWeek: 40,
        holidayBalance: 0,
        holidayAccrued: 0,
      },
    });
    user = await prisma.user.findUnique({
      where: { id: user.id },
      include: { staffProfile: true },
    }) as NonNullable<typeof user>;
  }

  return user;
}

export async function findUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { staffProfile: true },
  });
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");
  return user;
}

export async function devLogin(email: string) {
  if (process.env.NODE_ENV !== "development") {
    throw new AppError(403, "FORBIDDEN", "Dev login only available in development");
  }
  const user = await prisma.user.findUnique({
    where: { email },
    include: { staffProfile: true },
  });
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");
  return user;
}

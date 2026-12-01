
import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = process.env.SESSION_SECRET;

if (!secretKey) {
  throw new Error("SESSION_SECRET belum diatur di file .env");
}

const encodedKey = new TextEncoder().encode(secretKey);

const MEMBER_COOKIE_NAME = "perpustid_session";
const STAFF_COOKIE_NAME = "perpustid_petugas_session";

const SESSION_DURATION = 60 * 60 * 24 * 7;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

// ===============================
// SESSION ANGGOTA
// ===============================

export async function createSession(anggotaId: number) {
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION * 1000
  );

  const token = await new SignJWT({ anggotaId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);

  const cookieStore = await cookies();

  cookieStore.set(MEMBER_COOKIE_NAME, token, {
    ...cookieOptions,
    expires: expiresAt,
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.anggotaId !== "number" ||
      !Number.isInteger(payload.anggotaId) ||
      payload.anggotaId <= 0
    ) {
      return null;
    }

    return {
      anggotaId: payload.anggotaId,
    };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();

  cookieStore.set(MEMBER_COOKIE_NAME, "", {
    ...cookieOptions,
    expires: new Date(0),
  });
}

// ===============================
// SESSION PETUGAS
// ===============================

export async function createPetugasSession(
  petugasId: number
) {
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION * 1000
  );

  const token = await new SignJWT({ petugasId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);

  const cookieStore = await cookies();

  cookieStore.set(STAFF_COOKIE_NAME, token, {
    ...cookieOptions,
    expires: expiresAt,
  });
}

export async function getPetugasSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(STAFF_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.petugasId !== "number" ||
      !Number.isInteger(payload.petugasId) ||
      payload.petugasId <= 0
    ) {
      return null;
    }

    return {
      petugasId: payload.petugasId,
    };
  } catch {
    return null;
  }
}

export async function deletePetugasSession() {
  const cookieStore = await cookies();

  cookieStore.set(STAFF_COOKIE_NAME, "", {
    ...cookieOptions,
    expires: new Date(0),
  });
}


"use server";

import { deletePetugasSession } from "@/lib/session";
import { redirect } from "next/navigation";

export async function logoutPetugas() {
  await deletePetugasSession();
  redirect("/petugas/login");
}

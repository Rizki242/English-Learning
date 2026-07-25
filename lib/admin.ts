import { auth } from "@clerk/nextjs/server";

/**
 * Daftar user id Clerk yang boleh membuka panel admin, dibaca dari
 * CLERK_ADMIN_IDS (dipisah koma). Kosongkan berarti tidak ada yang bisa masuk.
 */
const adminIds = (process.env.CLERK_ADMIN_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

export const getIsAdmin = async () => {
  const { userId } = await auth();

  if (!userId) return false;

  return adminIds.includes(userId);
};

import Stripe from "stripe";

// apiVersion sengaja tidak di-hardcode: SDK v22 memakai versi API bawaannya,
// dan menuliskan string versi lama justru membuat type-check gagal.
export const stripe = new Stripe(process.env.STRIPE_API_KEY!, {
  typescript: true,
});

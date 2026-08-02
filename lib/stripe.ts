import Stripe from "stripe";

// apiVersion sengaja tidak di-hardcode: SDK v22 memakai versi API bawaannya,
// dan menuliskan string versi lama justru membuat type-check gagal.

let instance: Stripe | null = null;

const getStripe = () => {
  if (!instance) instance = new Stripe(process.env.STRIPE_API_KEY!, { typescript: true });
  return instance;
};

/**
 * Dibungkus Proxy supaya klien Stripe baru dibuat saat benar-benar dipakai
 * (server action / webhook), bukan saat module ini di-import. Tanpa ini,
 * `next build` gagal collect page data untuk semua route yang mengimpor
 * file ini kalau STRIPE_API_KEY belum diisi -- padahal keynya cuma
 * dibutuhkan saat request sungguhan masuk.
 */
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop, receiver) {
    return Reflect.get(getStripe(), prop, receiver);
  },
});

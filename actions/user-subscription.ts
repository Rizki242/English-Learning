"use server";

import { auth, currentUser } from "@clerk/nextjs/server";

import { getUserSubscription } from "@/db/queries";
import { stripe } from "@/lib/stripe";
import { PRO_PRICE_IN_CENTS } from "@/constants";

const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL}/shop`;

/**
 * Mengembalikan URL Stripe yang harus dibuka user:
 * - sudah berlangganan -> Billing Portal (untuk kelola/berhenti)
 * - belum              -> Checkout Session
 */
export const createStripeUrl = async () => {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) throw new Error("Harus login terlebih dahulu.");

  const userSubscription = await getUserSubscription();

  if (userSubscription && userSubscription.stripeCustomerId) {
    const stripeSession = await stripe.billingPortal.sessions.create({
      customer: userSubscription.stripeCustomerId,
      return_url: returnUrl,
    });

    return { data: stripeSession.url };
  }

  const stripeSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: user.emailAddresses[0]?.emailAddress,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "USD",
          product_data: {
            name: "Lingo Pro",
            description: "Nyawa tak terbatas",
          },
          unit_amount: PRO_PRICE_IN_CENTS,
          recurring: { interval: "month" },
        },
      },
    ],
    // userId dibawa lewat metadata karena webhook Stripe tidak tahu sesi Clerk.
    metadata: { userId },
    success_url: returnUrl,
    cancel_url: returnUrl,
  });

  return { data: stripeSession.url };
};

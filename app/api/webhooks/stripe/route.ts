import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

import db from "@/db/drizzle";
import { userSubscription } from "@/db/schema";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  // Signature Stripe dihitung dari body mentah, jadi jangan pakai req.json().
  const body = await req.text();
  const signature = (await headers()).get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return new NextResponse("Webhook error: signature tidak valid", {
      status: 400,
    });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  // Pembayaran pertama: catat langganan baru.
  if (event.type === "checkout.session.completed") {
    const subscription = await stripe.subscriptions.retrieve(
      session.subscription as string
    );

    if (!session.metadata?.userId) {
      return new NextResponse("User id tidak ditemukan di metadata", {
        status: 400,
      });
    }

    const item = subscription.items.data[0];

    await db.insert(userSubscription).values({
      userId: session.metadata.userId,
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: subscription.customer as string,
      stripePriceId: item.price.id,
      stripeCurrentPeriodEnd: new Date(item.current_period_end * 1000),
    });
  }

  // Perpanjangan bulanan: cukup majukan tanggal berakhirnya.
  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object as Stripe.Invoice;
    const subscriptionId = invoice.lines.data[0]?.subscription;

    if (typeof subscriptionId !== "string") {
      return new NextResponse(null, { status: 200 });
    }

    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const item = subscription.items.data[0];

    await db
      .update(userSubscription)
      .set({
        stripePriceId: item.price.id,
        stripeCurrentPeriodEnd: new Date(item.current_period_end * 1000),
      })
      .where(eq(userSubscription.stripeSubscriptionId, subscription.id));
  }

  return new NextResponse(null, { status: 200 });
}

"use client";

import Image from "next/image";
import { useTransition } from "react";
import { toast } from "sonner";

import { refillHearts } from "@/actions/user-progress";
import { createStripeUrl } from "@/actions/user-subscription";
import { Button } from "@/components/ui/button";
import { MAX_HEARTS, POINTS_TO_REFILL } from "@/constants";

type Props = {
  hearts: number;
  points: number;
  hasActiveSubscription: boolean;
};

export const Items = ({ hearts, points, hasActiveSubscription }: Props) => {
  const [pending, startTransition] = useTransition();

  const onRefillHearts = () => {
    if (pending || hearts === MAX_HEARTS || points < POINTS_TO_REFILL) return;

    startTransition(() => {
      refillHearts().catch(() => toast.error("Gagal mengisi nyawa."));
    });
  };

  const onUpgrade = () => {
    startTransition(() => {
      createStripeUrl()
        .then((response) => {
          // Redirect penuh, bukan router.push, karena tujuannya domain Stripe.
          if (response.data) window.location.href = response.data;
        })
        .catch(() => toast.error("Gagal membuka halaman pembayaran."));
    });
  };

  return (
    <ul className="w-full">
      <li className="flex w-full items-center gap-x-4 border-t-2 p-4">
        <Image src="/heart.svg" alt="Nyawa" height={60} width={60} />
        <div className="flex-1">
          <p className="text-base font-bold text-neutral-700 lg:text-xl">
            Isi ulang nyawa
          </p>
        </div>
        <Button
          onClick={onRefillHearts}
          disabled={pending || hearts === MAX_HEARTS || points < POINTS_TO_REFILL}
        >
          {hearts === MAX_HEARTS ? (
            "penuh"
          ) : (
            <div className="flex items-center">
              <Image src="/points.svg" alt="Poin" height={20} width={20} />
              <p className="ml-1">{POINTS_TO_REFILL}</p>
            </div>
          )}
        </Button>
      </li>
      <li className="flex w-full items-center gap-x-4 border-t-2 p-4">
        <Image src="/unlimited.svg" alt="Pro" height={60} width={60} />
        <div className="flex-1">
          <p className="text-base font-bold text-neutral-700 lg:text-xl">
            Nyawa tak terbatas
          </p>
        </div>
        <Button onClick={onUpgrade} disabled={pending}>
          {hasActiveSubscription ? "kelola" : "upgrade"}
        </Button>
      </li>
    </ul>
  );
};

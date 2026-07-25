import Image from "next/image";
import { InfinityIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  value: number;
  variant: "points" | "hearts";
  unlimited?: boolean;
};

/** Kartu ringkasan XP / sisa nyawa di layar akhir lesson. */
export const ResultCard = ({ value, variant, unlimited }: Props) => {
  const imageSrc = variant === "hearts" ? "/heart.svg" : "/points.svg";
  const label = variant === "hearts" ? "Sisa nyawa" : "Total XP";

  return (
    <div
      className={cn(
        "w-full rounded-2xl border-2",
        variant === "points" && "border-lingo-orange bg-lingo-orange",
        variant === "hearts" && "border-lingo-red bg-lingo-red"
      )}
    >
      <div
        className={cn(
          "rounded-t-xl p-1.5 text-center text-xs font-bold uppercase text-white",
          variant === "points" && "bg-lingo-orange",
          variant === "hearts" && "bg-lingo-red"
        )}
      >
        {label}
      </div>
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-white p-6 text-lg font-bold",
          variant === "points" && "text-lingo-orange",
          variant === "hearts" && "text-lingo-red"
        )}
      >
        <Image
          src={imageSrc}
          alt={label}
          height={30}
          width={30}
          className="mr-1.5"
        />
        {unlimited ? <InfinityIcon className="size-6 stroke-[3]" /> : value}
      </div>
    </div>
  );
};

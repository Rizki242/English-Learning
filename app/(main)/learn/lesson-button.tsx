"use client";

import Link from "next/link";
import { Check, Crown, Star } from "lucide-react";
import { CircularProgressbarWithChildren } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  id: number;
  index: number;
  totalCount: number;
  locked?: boolean;
  current?: boolean;
  percentage: number;
};

/** Jumlah tombol dalam satu putaran pola zig-zag. */
const CYCLE_LENGTH = 8;
/** Jarak horizontal maksimum dari garis tengah, dalam piksel. */
const MAX_INDENT = 120;

export const LessonButton = ({
  id,
  index,
  totalCount,
  locked,
  current,
  percentage,
}: Props) => {
  const cycleIndex = index % CYCLE_LENGTH;

  // Pola: turun ke kanan (0->2), balik ke tengah (2->4), lanjut ke kiri
  // (4->6), lalu kembali ke tengah (6->8). Hasilnya lintasan berkelok.
  let indentationLevel: number;

  if (cycleIndex <= 2) {
    indentationLevel = cycleIndex;
  } else if (cycleIndex <= 4) {
    indentationLevel = 4 - cycleIndex;
  } else if (cycleIndex <= 6) {
    indentationLevel = 4 - cycleIndex;
  } else {
    indentationLevel = cycleIndex - 8;
  }

  const rightPosition = indentationLevel * (MAX_INDENT / 2);

  const isFirst = index === 0;
  const isLast = index === totalCount;
  const isCompleted = !current && !locked;

  const Icon = isCompleted ? Check : isLast ? Crown : Star;
  const href = isCompleted ? `/lesson/${id}` : "/lesson";

  return (
    <Link
      href={href}
      aria-disabled={locked}
      style={{ pointerEvents: locked ? "none" : "auto" }}
    >
      <div
        className="relative"
        style={{
          right: `${rightPosition}px`,
          marginTop: isFirst && !isCompleted ? 60 : 24,
        }}
      >
        {current ? (
          <div className="relative h-[102px] w-[102px]">
            {/* Gelembung "Mulai" yang menandai lesson yang sedang berjalan. */}
            <div className="absolute -top-6 left-2.5 z-10 animate-bounce rounded-xl border-2 bg-white px-3 py-2.5 font-bold tracking-wide text-lingo-green">
              Mulai
              <div className="absolute -bottom-2 left-1/2 h-0 w-0 -translate-x-1/2 border-x-8 border-t-8 border-x-transparent" />
            </div>
            <CircularProgressbarWithChildren
              value={Number.isNaN(percentage) ? 0 : percentage}
              styles={{
                path: { stroke: "#4ade80" },
                trail: { stroke: "#e5e7eb" },
              }}
            >
              <Button
                size="rounded"
                variant="secondary"
                className="size-[70px] border-b-8"
              >
                <Icon className="size-10 fill-white stroke-white stroke-[3] text-white" />
              </Button>
            </CircularProgressbarWithChildren>
          </div>
        ) : (
          <Button
            size="rounded"
            variant={locked ? "locked" : "secondary"}
            className="size-[70px] border-b-8"
          >
            <Icon
              className={cn(
                "size-10 stroke-[3]",
                locked
                  ? "fill-neutral-400 stroke-neutral-400 text-neutral-400"
                  : "fill-white stroke-white text-white"
              )}
            />
          </Button>
        )}
      </div>
    </Link>
  );
};

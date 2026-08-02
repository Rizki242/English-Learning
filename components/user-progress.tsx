"use client";

import Image from "next/image";
import Link from "next/link";
import { Flame, InfinityIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useHeartsCountdown } from "@/hooks/use-hearts-countdown";
import { formatDuration } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

type Props = {
  activeCourse: { title: string; imageSrc: string };
  hearts: number;
  heartsLostAt: Date | null;
  points: number;
  streak: number;
  hasActiveSubscription: boolean;
};

/** Baris ringkasan di kanan atas: kursus aktif, streak, XP, dan sisa nyawa. */
export const UserProgress = ({
  activeCourse,
  hearts,
  heartsLostAt,
  points,
  streak,
  hasActiveSubscription,
}: Props) => {
  const remainingMs = useHeartsCountdown(heartsLostAt, hearts);

  return (
    <div className="flex w-full items-center justify-between gap-x-2">
      <Link href="/courses">
        <Button variant="ghost">
          <Image
            src={activeCourse.imageSrc}
            alt={activeCourse.title}
            className="rounded-md border"
            width={32}
            height={32}
          />
        </Button>
      </Link>
      <div
        className={cn(
          "flex items-center text-orange-500",
          streak === 0 && "text-muted-foreground"
        )}
        title={
          streak > 0
            ? `${streak} hari beruntun`
            : "Jawab satu challenge hari ini untuk mulai streak"
        }
      >
        <Flame className="mr-1 size-6 fill-current stroke-current" />
        <span className="text-base font-bold">{streak}</span>
      </div>
      <Link href="/shop">
        <Button variant="ghost" className="text-lingo-orange">
          <Image
            src="/points.svg"
            height={28}
            width={28}
            alt="Poin"
            className="mr-2"
          />
          {points}
        </Button>
      </Link>
      <Link href="/shop">
        <Button
          variant="ghost"
          className="text-lingo-red"
          title={
            remainingMs !== null
              ? `Nyawa berikutnya pulih dalam ${formatDuration(remainingMs)}`
              : undefined
          }
        >
          <Image
            src="/heart.svg"
            height={22}
            width={22}
            alt="Nyawa"
            className="mr-2"
          />
          {hasActiveSubscription ? (
            <InfinityIcon className="size-4 stroke-[3]" />
          ) : (
            hearts
          )}
        </Button>
      </Link>
    </div>
  );
};

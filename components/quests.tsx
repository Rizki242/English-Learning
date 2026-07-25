import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { quests } from "@/constants";

type Props = {
  points: number;
};

/** Ringkasan misi di kolom kanan; versi lengkapnya ada di /quests. */
export const Quests = ({ points }: Props) => {
  return (
    <div className="space-y-4 rounded-xl border-2 p-4">
      <div className="flex w-full items-center justify-between space-y-2">
        <h3 className="text-lg font-bold">Misi</h3>
        <Button asChild size="sm" variant="primaryOutline">
          <Link href="/quests">Lihat semua</Link>
        </Button>
      </div>
      <ul className="w-full space-y-4">
        {quests.map((quest) => {
          const progress = Math.min((points / quest.value) * 100, 100);

          return (
            <li className="flex w-full items-center gap-x-3" key={quest.title}>
              <Image src="/points.svg" alt="Poin" width={40} height={40} />
              <div className="flex w-full flex-col gap-y-2">
                <p className="text-sm font-bold text-lingo-text">{quest.title}</p>
                <Progress value={progress} className="h-3" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

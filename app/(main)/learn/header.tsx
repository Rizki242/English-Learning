import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  title: string;
};

export const Header = ({ title }: Props) => {
  return (
    <div className="sticky top-0 z-50 mb-5 flex items-center justify-between border-b-2 bg-white pb-3 text-lingo-text lg:z-50 lg:mt-[-28px] lg:pt-[28px]">
      <Link href="/courses">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="size-5 stroke-2 text-muted-foreground" />
        </Button>
      </Link>
      <h1 className="text-lg font-bold">{title}</h1>
      {/* Penyeimbang lebar tombol kiri supaya judul tetap di tengah. */}
      <div className="w-9" />
    </div>
  );
};

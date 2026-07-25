import Link from "next/link";
import { NotebookText } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  description: string;
};

export const UnitBanner = ({ title, description }: Props) => {
  return (
    <div className="flex w-full items-center justify-between rounded-xl bg-lingo-green p-5 text-white">
      <div className="space-y-2.5">
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-lg">{description}</p>
      </div>
      <Button
        asChild
        size="lg"
        variant="secondaryOutline"
        className="hidden border-2 border-white bg-transparent text-white hover:bg-white/20 xl:flex"
      >
        <Link href="/lesson">
          <NotebookText className="mr-2" />
          Lanjut
        </Link>
      </Button>
    </div>
  );
};

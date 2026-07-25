import Image from "next/image";
import Link from "next/link";
import { ClerkLoaded, ClerkLoading, UserButton } from "@clerk/nextjs";
import { Loader } from "lucide-react";

import { SidebarItem } from "@/components/sidebar-item";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export const Sidebar = ({ className }: Props) => {
  return (
    <div
      className={cn(
        "left-0 top-0 flex h-full flex-col border-r-2 px-4 lg:fixed lg:w-[256px]",
        className
      )}
    >
      <Link href="/learn" className="flex items-center gap-x-3 pt-8 pb-7 pl-4">
        <Image src="/mascot.svg" alt="Lingo" height={40} width={40} />
        <h1 className="text-2xl font-extrabold tracking-wide text-lingo-green">
          Lingo
        </h1>
      </Link>
      <div className="flex flex-1 flex-col gap-y-2">
        <SidebarItem label="Belajar" href="/learn" iconSrc="/learn.svg" />
        <SidebarItem
          label="Peringkat"
          href="/leaderboard"
          iconSrc="/leaderboard.svg"
        />
        <SidebarItem label="Misi" href="/quests" iconSrc="/quests.svg" />
        <SidebarItem label="Toko" href="/shop" iconSrc="/shop.svg" />
      </div>
      <div className="p-4">
        <ClerkLoading>
          <Loader className="size-5 animate-spin text-muted-foreground" />
        </ClerkLoading>
        <ClerkLoaded>
          <UserButton />
        </ClerkLoaded>
      </div>
    </div>
  );
};

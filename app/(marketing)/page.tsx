import Image from "next/image";

import { CtaButtons } from "./cta-buttons";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-(--breakpoint-lg) flex-col items-center gap-8 p-4 lg:flex-row">
      <div className="relative mb-8 size-60 lg:mb-0 lg:size-96">
        <Image src="/mascot.svg" alt="Maskot Lingo" fill priority />
      </div>
      <div className="flex flex-col items-center gap-y-8">
        <h1 className="max-w-[480px] text-center text-xl font-bold text-lingo-text lg:text-3xl">
          Belajar, berlatih, dan kuasai bahasa baru bersama Lingo.
        </h1>
        <CtaButtons />
      </div>
    </div>
  );
}

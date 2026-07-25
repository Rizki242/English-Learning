import Image from "next/image";

import { Button } from "@/components/ui/button";

const languages = [
  { title: "Spanyol", imageSrc: "/es.svg" },
  { title: "Italia", imageSrc: "/it.svg" },
  { title: "Prancis", imageSrc: "/fr.svg" },
  { title: "Jepang", imageSrc: "/jp.svg" },
];

export const Footer = () => {
  return (
    <footer className="hidden h-20 w-full border-t-2 border-slate-200 p-2 lg:block">
      <div className="mx-auto flex h-full max-w-(--breakpoint-lg) items-center justify-evenly">
        {languages.map((language) => (
          <Button key={language.title} size="lg" variant="ghost">
            <Image
              src={language.imageSrc}
              alt={language.title}
              height={32}
              width={40}
              className="mr-4 rounded-md"
            />
            {language.title}
          </Button>
        ))}
      </div>
    </footer>
  );
};

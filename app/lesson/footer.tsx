"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMedia } from "react-use";
import { CheckCircle, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  onCheck: () => void;
  status: "correct" | "wrong" | "none" | "completed";
  disabled?: boolean;
  lessonId?: number;
};

export const Footer = ({ onCheck, status, disabled, lessonId }: Props) => {
  const router = useRouter();
  const isMobile = useMedia("(max-width: 1024px)", false);

  // Enter berfungsi sebagai tombol "Periksa"/"Lanjut", seperti aplikasi aslinya.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      if (disabled) return;
      onCheck();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCheck, disabled]);

  return (
    <footer
      className={cn(
        "h-[100px] border-t-2 lg:h-[140px]",
        status === "correct" && "border-transparent bg-green-100",
        status === "wrong" && "border-transparent bg-rose-100"
      )}
    >
      <div className="mx-auto flex h-full max-w-[1140px] items-center justify-between px-6 lg:px-10">
        {status === "correct" && (
          <div className="flex items-center text-base font-bold text-green-500 lg:text-2xl">
            <CheckCircle className="mr-4 size-6 lg:size-10" />
            Benar sekali!
          </div>
        )}
        {status === "wrong" && (
          <div className="flex items-center text-base font-bold text-rose-500 lg:text-2xl">
            <XCircle className="mr-4 size-6 lg:size-10" />
            Coba lagi
          </div>
        )}
        {status === "completed" && (
          <Button
            variant="default"
            size={isMobile ? "sm" : "lg"}
            onClick={() => router.push(`/lesson/${lessonId}`)}
          >
            Ulangi lesson
          </Button>
        )}
        <Button
          disabled={disabled}
          className="ml-auto"
          onClick={onCheck}
          size={isMobile ? "sm" : "lg"}
          variant={status === "wrong" ? "danger" : "secondary"}
        >
          {status === "none" && "Periksa"}
          {status === "correct" && "Lanjut"}
          {status === "wrong" && "Coba lagi"}
          {status === "completed" && "Selesai"}
        </Button>
      </div>
    </footer>
  );
};

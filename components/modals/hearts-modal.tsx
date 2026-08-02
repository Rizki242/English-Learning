"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useHeartsCountdown } from "@/hooks/use-hearts-countdown";
import { formatDuration } from "@/lib/format-duration";
import { useHeartsModal } from "@/store/use-hearts-modal";

export const HeartsModal = () => {
  const router = useRouter();
  const { isOpen, close, heartsLostAt } = useHeartsModal();
  const remainingMs = useHeartsCountdown(heartsLostAt, 0);

  const onClick = () => {
    close();
    router.push("/shop");
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-5 flex w-full items-center justify-center">
            <Image src="/mascot_bad.svg" alt="Maskot" height={80} width={80} />
          </div>
          <DialogTitle className="text-center text-2xl font-bold">
            Nyawamu habis!
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            {remainingMs !== null ? (
              <>
                Nyawa berikutnya pulih dalam{" "}
                <span className="font-bold text-lingo-text">
                  {formatDuration(remainingMs)}
                </span>
                . Atau, berlangganan Pro untuk nyawa tak terbatas, atau tukar
                poinmu di toko sekarang.
              </>
            ) : (
              "Berlangganan Pro untuk nyawa tak terbatas, atau tukar poinmu di toko sekarang."
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mb-4">
          <div className="flex w-full flex-col gap-y-4">
            <Button variant="primary" size="lg" className="w-full" onClick={onClick}>
              Buka toko
            </Button>
            <Button
              variant="primaryOutline"
              size="lg"
              className="w-full"
              onClick={close}
            >
              Nanti saja
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

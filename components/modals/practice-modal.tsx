"use client";

import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePracticeModal } from "@/store/use-practice-modal";

export const PracticeModal = () => {
  const { isOpen, close } = usePracticeModal();

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-5 flex w-full items-center justify-center">
            <Image src="/heart.svg" alt="Nyawa" height={80} width={80} />
          </div>
          <DialogTitle className="text-center text-2xl font-bold">
            Sesi latihan
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Ulangi lesson yang sudah selesai untuk memulihkan nyawa dan poin.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mb-4">
          <div className="flex w-full flex-col gap-y-4">
            <Button variant="primary" size="lg" className="w-full" onClick={close}>
              Mengerti
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

"use client";

import Link from "next/link";
import {
  ClerkLoaded,
  ClerkLoading,
  SignInButton,
  SignUpButton,
  useAuth,
} from "@clerk/nextjs";
import { Loader } from "lucide-react";

import { Button } from "@/components/ui/button";

export const CtaButtons = () => {
  const { isSignedIn } = useAuth();

  return (
    <div className="flex w-full max-w-[330px] flex-col items-center gap-y-3">
      <ClerkLoading>
        <Loader className="size-5 animate-spin text-muted-foreground" />
      </ClerkLoading>
      <ClerkLoaded>
        {isSignedIn ? (
          <Button size="lg" variant="secondary" className="w-full" asChild>
            <Link href="/learn">Lanjut belajar</Link>
          </Button>
        ) : (
          <>
            <SignUpButton mode="modal">
              <Button size="lg" variant="secondary" className="w-full">
                Mulai sekarang
              </Button>
            </SignUpButton>
            <SignInButton mode="modal">
              <Button size="lg" variant="primaryOutline" className="w-full">
                Saya sudah punya akun
              </Button>
            </SignInButton>
          </>
        )}
      </ClerkLoaded>
    </div>
  );
};

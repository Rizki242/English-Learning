"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ClerkLoaded,
  ClerkLoading,
  SignInButton,
  UserButton,
  useAuth,
} from "@clerk/nextjs";
import { Loader } from "lucide-react";

import { Button } from "@/components/ui/button";

export const Header = () => {
  // Clerk 7 menghapus <SignedIn>/<SignedOut>. Penggantinya <Show> adalah server
  // component, jadi di sini dipakai useAuth() supaya tampilan langsung berubah
  // begitu user login lewat modal, tanpa perlu refresh halaman.
  const { isSignedIn } = useAuth();

  return (
    <header className="h-20 w-full border-b-2 border-slate-200 px-4">
      <div className="mx-auto flex h-full items-center justify-between lg:max-w-(--breakpoint-lg)">
        <Link href="/" className="flex items-center gap-x-3 pt-2 pb-1">
          <Image src="/mascot.svg" alt="Lingo" height={40} width={40} />
          <h1 className="text-2xl font-extrabold tracking-wide text-lingo-green">
            Lingo
          </h1>
        </Link>
        <ClerkLoading>
          <Loader className="size-5 animate-spin text-muted-foreground" />
        </ClerkLoading>
        <ClerkLoaded>
          {isSignedIn ? (
            <UserButton />
          ) : (
            <SignInButton mode="modal">
              <Button size="lg" variant="ghost">
                Masuk
              </Button>
            </SignInButton>
          )}
        </ClerkLoaded>
      </div>
    </header>
  );
};

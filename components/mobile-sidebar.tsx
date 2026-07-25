import { Menu } from "lucide-react";

import { Sidebar } from "@/components/sidebar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const MobileSidebar = () => {
  return (
    <Sheet>
      <SheetTrigger>
        <Menu className="text-white" />
      </SheetTrigger>
      <SheetContent className="z-50 p-0" side="left">
        {/* Radix mewajibkan judul untuk pembaca layar, tapi kita sembunyikan
            secara visual karena logo Lingo sudah tampil di dalam sidebar. */}
        <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
        <Sidebar />
      </SheetContent>
    </Sheet>
  );
};

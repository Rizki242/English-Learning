type Props = {
  children: React.ReactNode;
};

/** Kolom kanan yang ikut menempel saat halaman di-scroll (hanya di layar besar). */
export const StickyWrapper = ({ children }: Props) => {
  return (
    <div className="hidden w-[368px] shrink-0 lg:block">
      <div className="sticky top-6 flex min-h-[calc(100vh-48px)] flex-col gap-y-4">
        {children}
      </div>
    </div>
  );
};

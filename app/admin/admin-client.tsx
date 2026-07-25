"use client";

import dynamic from "next/dynamic";

// react-admin sepenuhnya berbasis browser (router & state sendiri), jadi harus
// dimuat tanpa SSR. `ssr: false` hanya boleh dipakai dari client component,
// karena itu wrapper tipis ini dipisahkan dari page.tsx yang server component.
const AdminApp = dynamic(() => import("./admin-app"), {
  ssr: false,
  loading: () => <p className="p-6 text-muted-foreground">Memuat panel admin…</p>,
});

export const AdminClient = () => <AdminApp />;

import { redirect } from "next/navigation";

import { getIsAdmin } from "@/lib/admin";

import { AdminClient } from "./admin-client";

const AdminPage = async () => {
  if (!(await getIsAdmin())) redirect("/");

  return <AdminClient />;
};

export default AdminPage;

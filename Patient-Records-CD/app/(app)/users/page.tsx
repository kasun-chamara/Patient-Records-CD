import { getSession } from "@/lib/auth/getSession";
import { redirect } from "next/navigation";
import UsersPage from "@/components/UsersPage";

export default async function UsersRoute() {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    redirect("/");
  }
  return <UsersPage />;
}

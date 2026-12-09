import AdminShell from "./AdminShell";

// Admin is auth + live API data — never statically prerender.
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}

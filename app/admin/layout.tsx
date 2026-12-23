import AdminNavigation from "./navigation";
import "./admin.css";
export const metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNavigation />
      {children}
    </>
  );
}

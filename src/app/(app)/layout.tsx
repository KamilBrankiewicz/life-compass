import { NavSidebar } from "@/components/nav-sidebar";
import { NavMobile } from "@/components/nav-mobile";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <NavSidebar />
      <main className="md:ml-60 pb-20 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6">{children}</div>
      </main>
      <NavMobile />
    </div>
  );
}

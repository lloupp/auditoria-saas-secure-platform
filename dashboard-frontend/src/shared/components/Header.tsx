'use client';

import { UserButton, OrganizationSwitcher } from "@clerk/nextjs";
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Header() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/" },
    { label: "Auditorias", href: "/audits" },
    { label: "Relatórios", href: "#" },
    { label: "Configurações", href: "#" },
  ];

  return (
    <header className="sticky top-0 z-50 flex h-[60px] items-center justify-between border-b border-[#1e2d3d] bg-[#0d1424]/80 px-8 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-[#00d4aa] to-[#0891b2] text-base shadow-[0_0_12px_#00d4aa40]">
          🛡️
        </div>
        <span className="text-base font-extrabold tracking-tight text-white">
          AuditoriaSaaS
        </span>
        <span className="rounded-full border border-[#00d4aa40] bg-[#00d4aa20] px-2 py-0.5 text-[0.65rem] font-semibold tracking-widest text-[#00d4aa]">
          BETA
        </span>
      </div>

      <nav className="flex gap-1">
        {navItems.map(({ label, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={label}
              href={href}
              className={`rounded-lg px-3.5 py-1.5 text-[0.85rem] font-medium transition-all ${
                isActive
                  ? "bg-[#00d4aa15] text-[#00d4aa]"
                  : "text-[#64748b] hover:bg-white/5 hover:text-white"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-4">
        <OrganizationSwitcher 
          hidePersonal={true}
          appearance={{
            elements: {
              rootBox: "flex items-center",
              organizationSwitcherTrigger: "text-zinc-400 hover:text-white transition-colors",
              organizationPreviewTextContainer: "text-white font-medium",
              organizationPreviewMainIdentifier: "text-white"
            }
          }}
        />
        <UserButton 
          appearance={{
            elements: {
              userButtonAvatarBox: "w-8 h-8 rounded-full border border-[#00d4aa40]"
            }
          }}
        />
      </div>
    </header>
  );
}

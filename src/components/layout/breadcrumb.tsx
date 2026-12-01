import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <div className="border-b border-slate-300 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5">
        <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#0F2544] hover:underline"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Início</span>
          </Link>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                {item.href && !isLast ? (
                  <Link href={item.href} className="font-medium text-[#0F2544] hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-800">{item.label}</span>
                )}
              </span>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

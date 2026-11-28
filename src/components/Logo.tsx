import Link from "next/link";
import { ListOrdered } from "lucide-react";
import { site } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white"><ListOrdered size={18} aria-hidden /></span>
      {site.name}
    </Link>
  );
}

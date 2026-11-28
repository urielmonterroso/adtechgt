import Link from "next/link";
import { Cpu } from "lucide-react";

interface LogoProps {
  inverted?: boolean;
}

export function Logo({ inverted = false }: LogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 focus:outline-none"
    >
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 ${
          inverted
            ? "border-zinc-700 bg-white text-zinc-950"
            : "border-zinc-800 bg-zinc-950 text-white"
        }`}
      >
        <Cpu className="h-5 w-5 text-blue-500" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            inverted ? "text-white" : "text-zinc-950"
          }`}
        >
          adtech<span className="text-blue-600">gt</span>
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-widest ${
            inverted ? "text-zinc-400" : "text-zinc-500"
          }`}
        >
          Tech Store
        </span>
      </div>
    </Link>
  );
}
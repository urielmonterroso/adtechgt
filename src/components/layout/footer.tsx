import Link from "next/link";
import { Lock } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export function Footer() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 text-zinc-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Marca */}
        <div className="space-y-3">
          <Logo inverted />
          <p className="max-w-xs text-sm text-zinc-400">
            Tienda en línea de tecnología en Guatemala. Hardware seleccionado,
            compra rápida sin registros y soporte directo.
          </p>
        </div>

        {/* Categorías */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Categorías
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href="/?categoria=Laptops#catalogo"
                className="transition-colors hover:text-white"
              >
                Laptops
              </Link>
            </li>
            <li>
              <Link
                href="/?categoria=Monitores#catalogo"
                className="transition-colors hover:text-white"
              >
                Monitores
              </Link>
            </li>
            <li>
              <Link
                href="/?categoria=Periféricos#catalogo"
                className="transition-colors hover:text-white"
              >
                Periféricos
              </Link>
            </li>
            <li>
              <Link
                href="/?categoria=Componentes#catalogo"
                className="transition-colors hover:text-white"
              >
                Componentes
              </Link>
            </li>
          </ul>
        </div>

        {/* Atención al cliente */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Atención y Pagos
          </h3>
          <ul className="space-y-2 text-sm">
            <li>Horario: Lunes a Sábado · 8:00 AM – 7:00 PM</li>
            <li>Pagos: Transferencia bancaria o depósito</li>
            {whatsappNumber && (
              <li>
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 transition-colors hover:text-blue-300"
                >
                  Escribir por WhatsApp →
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Línea inferior */}
      <div className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 adtechgt. Todos los derechos reservados.</p>

          <p className="text-xs font-medium text-zinc-400">
            Powered By:{" "}
            <span className="font-bold tracking-tight text-white">
              Everest Systems
            </span>
          </p>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <Lock className="h-3 w-3" />
            Administración
          </Link>
        </div>
      </div>
    </footer>
  );
}
import Link from "next/link";
import { ArrowRight, Cpu, ShieldCheck, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-800 bg-zinc-950 text-white">
      {/* Fondo sutil con cuadrícula tecnológica y brillo azul */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, #27272a 1px, transparent 1px), linear-gradient(to bottom, #27272a 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:items-center lg:px-8">
        {/* Columna izquierda: Copy y CTAs */}
        <div className="space-y-6 lg:col-span-7">
          <Badge
            variant="outline"
            className="border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300"
          >
            Hardware seleccionado · Stock en Guatemala
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
            Tecnología de alto rendimiento,{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              sin complicaciones.
            </span>
          </h1>

          <p className="max-w-xl text-base text-zinc-400 sm:text-lg">
            Laptops, monitores, componentes y periféricos curados para trabajo,
            creación y gaming. Haz tu pedido en minutos, sube tu boleta y recibe
            en la puerta de tu casa.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="#catalogo"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-full bg-blue-600 px-6 font-semibold text-white hover:bg-blue-500"
              )}
            >
              Explorar catálogo
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>

            <Link
              href="/?ofertas=true#catalogo"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "rounded-full border-zinc-700 bg-zinc-900/60 px-6 text-zinc-100 hover:bg-zinc-800 hover:text-white"
              )}
            >
              Ver ofertas
            </Link>
          </div>
        </div>

        {/* Columna derecha: Panel visual tipo ficha técnica */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-4">
              <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                adtechgt // compra directa
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Pedidos activos
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
                <Zap className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Sin cuentas ni contraseñas
                  </p>
                  <p className="text-xs text-zinc-400">
                    Agrega al carrito, llena tus datos de envío y confirma al instante.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Transferencia o depósito verificado
                  </p>
                  <p className="text-xs text-zinc-400">
                    Adjunta tu boleta en el checkout o coordina el pago directamente con nosotros.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
                <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Asesoría técnica real
                  </p>
                  <p className="text-xs text-zinc-400">
                    ¿Dudas de compatibilidad? Te ayudamos por WhatsApp antes y después de tu compra.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
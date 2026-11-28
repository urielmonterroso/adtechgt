import { Truck, ShieldCheck, Landmark, MessageCircle } from "lucide-react";

const ITEMS = [
  {
    icon: Truck,
    title: "Envíos a toda Guatemala",
    description: "Entrega rápida en capital y departamentos",
  },
  {
    icon: Landmark,
    title: "Transferencia o Depósito",
    description: "Sube tu boleta directo al confirmar",
  },
  {
    icon: ShieldCheck,
    title: "Garantía Local",
    description: "Equipos nuevos y respaldados",
  },
  {
    icon: MessageCircle,
    title: "Atención Directa",
    description: "Seguimiento personalizado por WhatsApp",
  },
];

export function TrustBar() {
  return (
    <section className="border-b border-zinc-200 bg-zinc-50/80">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {item.title}
                </p>
                <p className="text-xs text-zinc-500">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
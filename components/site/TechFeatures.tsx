import { Battery, Shield, Zap, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { battery: Battery, shield: Shield, zap: Zap };

type Feature = { icon: string; title: string; description: string };

export default function TechFeatures({ features }: { features: Feature[] }) {
  if (features.length === 0) return null;
  return (
    <section className="bg-soft py-12">
      <div className="container">
        <h2 className="mb-8 text-center text-2xl font-bold md:text-3xl">Công nghệ vượt trội</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((f, i) => {
            const Icon = ICONS[f.icon] ?? Zap;
            return (
              <div key={i} className="card p-6 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-mute">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

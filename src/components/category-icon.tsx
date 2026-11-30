import {
  Scale,
  Calculator,
  Laptop,
  Stethoscope,
  HardHat,
  Utensils,
  Briefcase,
  Car,
  Building2,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Scale,
  Calculator,
  Laptop,
  Stethoscope,
  HardHat,
  Utensils,
  Briefcase,
  Car,
  Building2,
};

export function CategoryIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const IconComp = (name && ICON_MAP[name]) || Building2;
  return <IconComp className={className} />;
}

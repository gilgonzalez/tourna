import { CheckCircle2, Clock3, FileText, Globe2, Rocket, Trophy } from "lucide-react";
import type { VariantProps } from "class-variance-authority";

import type { badgeVariants } from "@/components/ui/badge";

export const adminIcons = {
  dashboard: Rocket,
  tournaments: Trophy,
  draft: FileText,
  live: Globe2,
  completed: CheckCircle2,
  scheduled: Clock3,
};

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];

export function getTournamentStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "OPEN_REGISTRATION":
      return "accent";
    case "IN_PLAY":
      return "success";
    case "CLOSED_REGISTRATION":
      return "warning";
    case "CANCELED":
      return "danger";
    case "FINISHED":
      return "neutral";
    default:
      return "neutral";
  }
}

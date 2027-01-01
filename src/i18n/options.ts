import type { Messages } from "next-intl";

type Options = Messages["options"];

type OptionGroup = "type" | "status" | "scoreSystem" | "pickSystem" | "timeMethod";

type OptionLabel = {
  [Group in OptionGroup]: `options.${Group}.${keyof Options[Group] & string}`
}[OptionGroup];

// Valores do banco e a chave da tradução de cada um, usados nos filtros e nos ajustes do set
export const songSetOptions: Record<OptionGroup, readonly { value: string, label: OptionLabel }[]> = {
  type: [
    { value: "PRIVATE", label: "options.type.PRIVATE" },
    { value: "PUBLIC", label: "options.type.PUBLIC" }
  ],
  status: [
    { value: "RECRUITING", label: "options.status.RECRUITING" },
    { value: "ON_GOING", label: "options.status.ON_GOING" },
    { value: "PROCESSING", label: "options.status.PROCESSING" },
    { value: "FINISHED", label: "options.status.FINISHED" },
    { value: "PAUSED", label: "options.status.PAUSED" }
  ],
  scoreSystem: [
    { value: "SCORING", label: "options.scoreSystem.SCORING" },
    { value: "SCORING_AVERAGE", label: "options.scoreSystem.SCORING_AVERAGE" },
    { value: "RANKING", label: "options.scoreSystem.RANKING" }
  ],
  pickSystem: [
    { value: "HOST", label: "options.pickSystem.HOST" },
    { value: "PICKED_BY_PARTICIPANTS", label: "options.pickSystem.PICKED_BY_PARTICIPANTS" }
  ],
  timeMethod: [
    { value: "ALL_PARTICIPANTS", label: "options.timeMethod.ALL_PARTICIPANTS" },
    { value: "ONE_PARTICIPANT", label: "options.timeMethod.ONE_PARTICIPANT" },
    { value: "NO_ONE", label: "options.timeMethod.NO_ONE" }
  ]
};

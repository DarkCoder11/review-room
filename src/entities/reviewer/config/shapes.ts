export const CHAIR_STYLES = {
  standing: "-translate-y-3",
  seated: "",
  arriving: "motion-safe:animate-sit",
};

export type ChairPlace = keyof typeof CHAIR_STYLES;

export const SEAT_SHAPE =
  "M7.5 4a.5.5 0 0 1-.5-.5A3 3 0 0 1 10 .5h4a3 3 0 0 1 3 3 .5.5 0 0 1-.5.5z";

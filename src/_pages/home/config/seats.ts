export const SEATS_ON_FAR_SIDE = 2;

export const SEAT_SIDES = {
  far: "row-start-1 flex-col-reverse",
  // On the near side a chair faces the other way.
  near: "row-start-3 flex-col [&>span]:rotate-180",
};

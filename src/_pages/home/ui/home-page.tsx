import { HomeRoom } from "./home-room";
import { ReviewSteps } from "./review-steps";

export const HomePage = () => (
  <div className="grid gap-[clamp(3.5rem,8vw,7rem)] px-gutter">
    <HomeRoom />
    <ReviewSteps />
  </div>
);

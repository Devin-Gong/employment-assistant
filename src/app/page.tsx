import WorkbenchClient from "@/components/WorkbenchClient";
import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";

export default function HomePage() {
  return <WorkbenchClient profile={DEFAULT_PROFILE} cities={DEFAULT_CITIES} />;
}

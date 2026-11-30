import { permanentRedirect } from "next/navigation";
import { cityMetadata, ServiceCity } from "@/components/locations/ServicePages";
import { OLD_INDUSTRIES } from "@/lib/locations";

export const revalidate = 86400;
// About 19,000 pages: each renders on its first visit, then stays cached.
export const dynamicParams = true;

type Params = { params: Promise<{ state: string; city: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Params) {
  const { state, city } = await params;
  return cityMetadata("website-design", state, city);
}

export default async function Page({ params }: Params) {
  const { state, city } = await params;
  // Retired industry state page (/website-design/plumbers/michigan): `city` is the state.
  if (OLD_INDUSTRIES.includes(state)) permanentRedirect(`/website-design/${city}`);
  return <ServiceCity slug="website-design" state={state} city={city} />;
}

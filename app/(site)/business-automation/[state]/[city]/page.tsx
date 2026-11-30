import { cityMetadata, ServiceCity } from "@/components/locations/ServicePages";

export const revalidate = 86400;
// About 19,000 pages: each renders on its first visit, then stays cached.
export const dynamicParams = true;

type Params = { params: Promise<{ state: string; city: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Params) {
  const { state, city } = await params;
  return cityMetadata("business-automation", state, city);
}

export default async function Page({ params }: Params) {
  const { state, city } = await params;
  return <ServiceCity slug="business-automation" state={state} city={city} />;
}

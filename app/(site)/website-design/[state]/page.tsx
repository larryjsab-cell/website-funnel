import { permanentRedirect } from "next/navigation";
import { ServiceState, stateMetadata } from "@/components/locations/ServicePages";
import { OLD_INDUSTRIES } from "@/lib/locations";

export const revalidate = 86400;
export const dynamicParams = true;

type Params = { params: Promise<{ state: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Params) {
  return stateMetadata("website-design", (await params).state);
}

export default async function Page({ params }: Params) {
  const { state } = await params;
  // Retired industry hub (/website-design/plumbers).
  if (OLD_INDUSTRIES.includes(state)) permanentRedirect("/website-design");
  return <ServiceState slug="website-design" state={state} />;
}

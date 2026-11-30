import { ServiceState, stateMetadata } from "@/components/locations/ServicePages";

export const revalidate = 86400;
export const dynamicParams = true;

type Params = { params: Promise<{ state: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Params) {
  return stateMetadata("business-automation", (await params).state);
}

export default async function Page({ params }: Params) {
  return <ServiceState slug="business-automation" state={(await params).state} />;
}

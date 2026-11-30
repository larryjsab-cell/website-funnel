import { hubMetadata, ServiceHub } from "@/components/locations/ServicePages";

export const revalidate = 86400;

export function generateMetadata() {
  return hubMetadata("website-design");
}

export default function Page() {
  return <ServiceHub slug="website-design" />;
}

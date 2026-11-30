import { notFound, permanentRedirect } from "next/navigation";
import { OLD_INDUSTRIES } from "@/lib/locations";

type Params = { params: Promise<{ state: string; city: string; old: string }> };

/** Retired industry city pages: /website-design/plumbers/michigan/detroit -> /website-design/michigan/detroit. */
export default async function Page({ params }: Params) {
  const { state: industry, city: state, old: city } = await params;
  if (!OLD_INDUSTRIES.includes(industry)) notFound();
  permanentRedirect(`/website-design/${state}/${city}`);
}

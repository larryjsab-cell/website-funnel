import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityList } from "@/components/locations/CityList";
import { Block, IncludesList, IndustryCards, LocationCta, LocationHero, PlanStrip } from "@/components/locations/LocationParts";
import { LocationMap } from "@/components/locations/LocationMap";
import { FaqList } from "@/components/sections/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import {
  absolute,
  cityPath,
  faqItems,
  faqSchema,
  getIndustries,
  getStateCities,
  getStatePage,
  industryPath,
  LOCATIONS_PATH,
  locationsEnabled,
  pageTitle,
  statePath,
} from "@/lib/locations";
import { breadcrumbs } from "@/lib/schema";
import { site } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

type Params = { params: Promise<{ industry: string; state: string }> };

export function generateStaticParams() {
  return [];
}

async function load(params: Params["params"]) {
  if (!locationsEnabled()) return null;
  const { industry, state } = await params;
  return getStatePage(industry, state);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const page = await load(params);
  if (!page) return { title: "Page not found", robots: { index: false } };
  const url = absolute(statePath(page.industry_slug, page.state_slug));
  const title = pageTitle(page.meta_title);
  return {
    title: { absolute: title },
    description: page.meta_description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: site.business.name, locale: site.site.locale, url, title, description: page.meta_description },
    twitter: { card: "summary_large_image", title, description: page.meta_description },
  };
}

export default async function StateLocationPage({ params }: Params) {
  const page = await load(params);
  if (!page) notFound();

  const [industries, cities] = await Promise.all([getIndustries(), getStateCities(page.industry_slug, page.state_slug, page.city_count)]);
  const industry = industries.find((i) => i.slug === page.industry_slug);
  if (!industry) notFound();

  const location = "location_state";
  const path = statePath(industry.slug, page.state_slug);
  const others = industries.filter((i) => i.slug !== industry.slug);
  const trail = [
    { name: "Website design", href: LOCATIONS_PATH },
    { name: industry.name, href: industryPath(industry.slug) },
    { name: page.state_name },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "CollectionPage", "@id": `${absolute(path)}#webpage`, url: absolute(path), name: page.meta_title, description: page.meta_description, inLanguage: "en-US" },
            breadcrumbs([
              { name: "Website design", path: LOCATIONS_PATH },
              { name: industry.name, path: industryPath(industry.slug) },
              { name: page.state_name, path },
            ]),
          ],
        }}
      />
      <JsonLd data={faqSchema(page.faqs)} />

      <article>
        <LocationHero
          trail={trail}
          title={page.hero_title}
          intro={page.intro}
          location={location}
          aside={<LocationMap query={page.state_name} zoom={6} title={`Map of ${page.state_name}`} onInk />}
        />

        <Container className="grid gap-12 py-12 md:py-16">
          <Block
            id="cities"
            title={`${industry.label} website design in your ${page.state_name} city`}
            // The stored sentence has the bare count ("1081"); show it with a comma.
            lead={page.state_context.replace(String(page.city_count), page.city_count.toLocaleString("en-US"))}
          >
            <CityList
              label={`${page.state_name} cities`}
              links={cities.map((c) => ({ href: cityPath(industry.slug, page.state_slug, c.city_slug), text: c.city_name }))}
            />
          </Block>

          <Block id="includes" title={`What your ${industry.singular} website should include`}>
            <IncludesList items={industry.site_includes} />
          </Block>

          <Block id="plans" title="Simple monthly plans, no big design bill">
            <PlanStrip location={location} />
          </Block>

          <Block id="faq" title={`${industry.label} website questions in ${page.state_name}`}>
            <FaqList items={faqItems(page.faqs)} />
          </Block>

          {others.length > 0 && (
            <Block id="industries" title={`Other businesses we build websites for in ${page.state_name}`}>
              <IndustryCards cards={others.map((i) => ({ href: statePath(i.slug, page.state_slug), name: i.name, note: `in ${page.state_name}` }))} />
            </Block>
          )}
        </Container>
      </article>

      <LocationCta heading={`See a free demo of your ${industry.trade} website.`} location={location} />
    </>
  );
}

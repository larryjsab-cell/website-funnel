/**
 * The service location pages (hub, state, city), shared by /website-design and
 * /business-automation. Route files stay thin: they pass the service slug and params.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CityList } from "@/components/locations/CityList";
import { Block, IncludesList, IndustryCards, LinkGrid, LocationCta, LocationHero, PlanStrip } from "@/components/locations/LocationParts";
import { LocationMap } from "@/components/locations/LocationMap";
import { FaqList } from "@/components/sections/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import {
  absolute,
  cityPath,
  faqItems,
  faqSchema,
  getCityPage,
  getNearbyLinks,
  getService,
  getServices,
  getStateCities,
  getStatePage,
  getStatePages,
  locationsEnabled,
  pageTitle,
  servicePath,
  statePath,
  type Service,
  type ServiceSlug,
} from "@/lib/locations";
import { breadcrumbs, businessId } from "@/lib/schema";
import { site } from "@/lib/site";

function meta(path: string, base: string, description: string): Metadata {
  const url = absolute(path);
  const title = pageTitle(base);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: site.business.name, locale: site.site.locale, url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

const NOT_FOUND: Metadata = { title: "Page not found", robots: { index: false } };

/** The other service, for the cross-link card. */
async function otherService(service: ServiceSlug): Promise<Service | null> {
  return (await getServices()).find((s) => s.slug !== service) ?? null;
}

function serviceSchema(path: string, name: string, description: string, service: Service, area: object) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${absolute(path)}#webpage`, url: absolute(path), name, description, inLanguage: "en-US", about: { "@id": businessId } },
      {
        "@type": "Service",
        "@id": `${absolute(path)}#service`,
        name,
        serviceType: service.name,
        audience: { "@type": "BusinessAudience", audienceType: "Small businesses" },
        provider: { "@id": businessId },
        areaServed: area,
      },
    ],
  };
}

// ---------------------------------------------------------------- hub: /{service}

const HUB_INTRO: Record<ServiceSlug, string> = {
  "website-design":
    "Ryzon Automation designs, hosts and manages websites for small businesses in every US state. Sites are built for phones first, set up for local search and managed for you on a simple monthly plan, and you see a free demo before you pay anything.",
  "business-automation":
    "Ryzon Automation sets up business automations for small businesses in every US state: new inquiries recorded and answered, reminders sent, follow-ups tracked and a dashboard that shows what needs attention.",
};

export async function hubMetadata(slug: ServiceSlug): Promise<Metadata> {
  const service = locationsEnabled() ? await getService(slug) : null;
  if (!service) return NOT_FOUND;
  return meta(servicePath(slug), `${service.name} for Small Businesses`, `${HUB_INTRO[slug].slice(0, 157).replace(/\s+\S*$/, "")}…`);
}

export async function ServiceHub({ slug }: { slug: ServiceSlug }) {
  const service = locationsEnabled() ? await getService(slug) : null;
  if (!service) notFound();
  const [states, other] = await Promise.all([getStatePages(slug), otherService(slug)]);
  const location = `location_hub_${slug}`;
  const path = servicePath(slug);
  const title = `${service.name} for Small Businesses`;

  return (
    <>
      <JsonLd data={serviceSchema(path, title, HUB_INTRO[slug], service, { "@type": "Country", name: "United States" })} />
      <JsonLd data={{ "@context": "https://schema.org", ...breadcrumbs([{ name: service.name, path }]) }} />
      <article>
        <LocationHero trail={[{ name: service.name }]} title={title} intro={HUB_INTRO[slug]} location={location} />
        <Container className="grid gap-12 py-12 md:py-16">
          <Block id="states" title={`${service.name} in your state`}>
            <LinkGrid label="States" links={states.map((s) => ({ href: statePath(slug, s.state_slug), text: s.state_name }))} />
          </Block>
          <Block id="includes" title={`What ${service.noun} includes`}>
            <IncludesList items={service.includes} />
          </Block>
          <Block id="plans" title="Simple monthly plans, no big design bill">
            <PlanStrip location={location} />
          </Block>
          {other && (
            <Block id="also" title="Also from Ryzon Automation">
              <IndustryCards cards={[{ href: servicePath(other.slug), name: other.name, note: "Every state and city" }]} />
            </Block>
          )}
        </Container>
      </article>
      <LocationCta heading="See a free demo of your new website." location={location} />
    </>
  );
}

// ---------------------------------------------------------------- state: /{service}/{state}

export async function stateMetadata(slug: ServiceSlug, state: string): Promise<Metadata> {
  const page = locationsEnabled() ? await getStatePage(slug, state) : null;
  return page ? meta(statePath(slug, state), page.meta_title, page.meta_description) : NOT_FOUND;
}

export async function ServiceState({ slug, state }: { slug: ServiceSlug; state: string }) {
  const page = locationsEnabled() ? await getStatePage(slug, state) : null;
  if (!page) notFound();
  const [service, other, cities] = await Promise.all([getService(slug), otherService(slug), getStateCities(slug, state, page.city_count)]);
  if (!service) notFound();
  const location = `location_state_${slug}`;
  const path = statePath(slug, state);

  return (
    <>
      <JsonLd data={serviceSchema(path, page.meta_title, page.meta_description, service, { "@type": "State", name: page.state_name })} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbs([
            { name: service.name, path: servicePath(slug) },
            { name: page.state_name, path },
          ]),
        }}
      />
      <JsonLd data={faqSchema(page.faqs)} />
      <article>
        <LocationHero
          trail={[{ name: service.name, href: servicePath(slug) }, { name: page.state_name }]}
          title={page.hero_title}
          intro={page.intro}
          location={location}
          aside={<LocationMap query={page.state_name} zoom={6} title={`Map of ${page.state_name}`} onInk />}
        />
        <Container className="grid gap-12 py-12 md:py-16">
          <Block id="cities" title={`${service.name} in your ${page.state_name} city`} lead={page.state_context}>
            <CityList label={`${page.state_name} cities`} links={cities.map((c) => ({ href: cityPath(slug, state, c.city_slug), text: c.city_name }))} />
          </Block>
          <Block id="includes" title={`What ${service.noun} includes`}>
            <IncludesList items={service.includes} />
          </Block>
          <Block id="plans" title="Simple monthly plans, no big design bill">
            <PlanStrip location={location} />
          </Block>
          <Block id="faq" title={`${service.name} questions in ${page.state_name}`}>
            <FaqList items={faqItems(page.faqs)} />
          </Block>
          {other && (
            <Block id="also" title={`Also in ${page.state_name}`}>
              <IndustryCards cards={[{ href: statePath(other.slug, state), name: `${other.name} in ${page.state_name}`, note: "See every city" }]} />
            </Block>
          )}
        </Container>
      </article>
      <LocationCta heading={`See a free demo for your ${page.state_name} business.`} location={location} />
    </>
  );
}

// ---------------------------------------------------------------- city: /{service}/{state}/{city}

export async function cityMetadata(slug: ServiceSlug, state: string, city: string): Promise<Metadata> {
  const page = locationsEnabled() ? await getCityPage(slug, state, city) : null;
  return page ? meta(cityPath(slug, state, city), page.meta_title, page.meta_description) : NOT_FOUND;
}

export async function ServiceCity({ slug, state, city }: { slug: ServiceSlug; state: string; city: string }) {
  const page = locationsEnabled() ? await getCityPage(slug, state, city) : null;
  if (!page) notFound();
  const [service, other, nearby] = await Promise.all([getService(slug), otherService(slug), getNearbyLinks(page)]);
  if (!service) notFound();
  const location = `location_city_${slug}`;
  const path = cityPath(slug, state, city);
  const place = `${page.city_name}, ${page.state_code}`;

  return (
    <>
      <JsonLd
        data={serviceSchema(path, page.meta_title, page.meta_description, service, {
          "@type": "City",
          name: page.city_name,
          ...(page.lat != null && page.lng != null ? { geo: { "@type": "GeoCoordinates", latitude: page.lat, longitude: page.lng } } : {}),
          containedInPlace: { "@type": "State", name: page.state_name },
        })}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbs([
            { name: service.name, path: servicePath(slug) },
            { name: page.state_name, path: statePath(slug, state) },
            { name: page.city_name, path },
          ]),
        }}
      />
      <JsonLd data={faqSchema(page.faqs)} />
      <article>
        <LocationHero
          trail={[{ name: service.name, href: servicePath(slug) }, { name: page.state_name, href: statePath(slug, state) }, { name: page.city_name }]}
          title={`${service.name} in ${place}`}
          intro={page.unique_intro}
          location={location}
          aside={
            <LocationMap
              query={page.lat != null && page.lng != null ? `${page.lat},${page.lng}` : `${page.city_name}, ${page.state_name}`}
              zoom={12}
              title={`Map of ${place}`}
              onInk
            />
          }
        />
        <Container className="grid gap-12 py-12 md:py-16">
          <Block id="local" title={`${service.name} for ${page.city_name} small businesses`}>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="grid max-w-measure gap-4 text-lg lg:col-span-7">
                <p>{page.local_note}</p>
                <p>{page.city_context}</p>
              </div>
              <aside aria-labelledby="service-area-heading" className="rounded-card border-2 border-ink bg-surface p-5 shadow-hard lg:col-span-5">
                <h3 id="service-area-heading" className="font-display text-lg font-heavy !leading-[1.2] display-tight">
                  Near {page.city_name}
                </h3>
                <p className="mt-2 text-base">
                  {page.city_name} is in {page.area_label}. We also work with businesses in these nearby towns:
                </p>
                {nearby.length > 0 && (
                  <div className="mt-4">
                    <LinkGrid columns={2} label={`Nearby ${page.state_name} towns`} links={nearby.map((c) => ({ href: cityPath(slug, state, c.city_slug), text: c.city_name }))} />
                  </div>
                )}
                <p className="mt-4">
                  <Link href={statePath(slug, state)} prefetch={false} className="font-display text-sm font-bold underline underline-offset-4 display-ui hover:text-accent">
                    All {page.state_name} cities →
                  </Link>
                </p>
              </aside>
            </div>
          </Block>
          <Block id="includes" title={`What ${service.noun} in ${page.city_name} includes`}>
            <IncludesList items={service.includes} />
          </Block>
          <Block id="plans" title="Simple monthly plans, no big design bill">
            <PlanStrip location={location} />
          </Block>
          <Block id="faq" title={`${service.name} questions from ${page.city_name}`}>
            <FaqList items={faqItems(page.faqs)} />
          </Block>
          {other && (
            <Block id="also" title={`Also in ${page.city_name}`}>
              <IndustryCards cards={[{ href: cityPath(other.slug, state, city), name: `${other.name} in ${page.city_name}`, note: `For ${page.city_name} small businesses` }]} />
            </Block>
          )}
        </Container>
      </article>
      <LocationCta heading={`See a free demo for your ${page.city_name} business.`} location={location} />
    </>
  );
}

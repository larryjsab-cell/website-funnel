-- Service location pages: "Website Design in {city}, {ST}" and "Business Automation in
-- {city}, {ST}" for every city, plus a page per state. They replace the industry pages
-- (ryzon_landing_city_pages / _state_pages), whose URLs now redirect to the city's
-- website design page. Same model as before: one row per page, wording varied per page,
-- prices and the current offer from site.config.json, never stored here.
-- Rebuild:  select * from public.ryzon_landing_build_service_pages();   (or ('website-design'))

create table if not exists public.ryzon_landing_services (
  slug text primary key,                -- URL segment: /{slug}/{state}/{city}
  name text not null,                   -- "Website Design"
  noun text not null,                   -- "website design" (mid-sentence)
  pitch text not null,                  -- what we do, one sentence; {city} filled per page
  local_note text not null,             -- second paragraph; {city} {area} filled per page
  includes text[] not null,             -- what the service includes
  faqs jsonb not null,                  -- [{question, answer}] with {city} {state} {n0} {n1}
  sort int not null default 0,
  is_active boolean not null default true
);

create table if not exists public.ryzon_landing_service_pages (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null references public.ryzon_landing_services(slug) on update cascade,
  state_slug text not null,
  state_code text not null,
  state_name text not null,
  city_slug text not null,
  city_name text not null,
  county text,
  area_label text not null,
  lat numeric,
  lng numeric,
  nearby_cities text,
  unique_intro text not null,
  city_context text not null,
  local_note text not null,
  faqs jsonb not null,
  meta_title text not null,
  meta_description text not null,
  is_active boolean not null default true,
  seo_status text not null default 'generated',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (service_slug, state_slug, city_slug)
);
create index if not exists ryzon_landing_service_pages_state on public.ryzon_landing_service_pages (service_slug, state_slug, city_name);

create table if not exists public.ryzon_landing_service_state_pages (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null references public.ryzon_landing_services(slug) on update cascade,
  state_slug text not null,
  state_code text not null,
  state_name text not null,
  hero_title text not null,
  intro text not null,
  state_context text not null,
  city_count int not null default 0,
  faqs jsonb not null,
  meta_title text not null,
  meta_description text not null,
  is_active boolean not null default true,
  seo_status text not null default 'generated',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (service_slug, state_slug)
);

alter table public.ryzon_landing_services enable row level security;
alter table public.ryzon_landing_service_pages enable row level security;
alter table public.ryzon_landing_service_state_pages enable row level security;
drop policy if exists "Public reads active services" on public.ryzon_landing_services;
create policy "Public reads active services" on public.ryzon_landing_services for select to anon, authenticated using (is_active);
drop policy if exists "Public reads active service pages" on public.ryzon_landing_service_pages;
create policy "Public reads active service pages" on public.ryzon_landing_service_pages for select to anon, authenticated using (is_active);
drop policy if exists "Public reads active service state pages" on public.ryzon_landing_service_state_pages;
create policy "Public reads active service state pages" on public.ryzon_landing_service_state_pages for select to anon, authenticated using (is_active);
drop policy if exists "Admins write services" on public.ryzon_landing_services;
create policy "Admins write services" on public.ryzon_landing_services for all to authenticated using (public.ryzon_landing_is_admin()) with check (public.ryzon_landing_is_admin());
drop policy if exists "Admins write service pages" on public.ryzon_landing_service_pages;
create policy "Admins write service pages" on public.ryzon_landing_service_pages for all to authenticated using (public.ryzon_landing_is_admin()) with check (public.ryzon_landing_is_admin());
drop policy if exists "Admins write service state pages" on public.ryzon_landing_service_state_pages;
create policy "Admins write service state pages" on public.ryzon_landing_service_state_pages for all to authenticated using (public.ryzon_landing_is_admin()) with check (public.ryzon_landing_is_admin());
grant select on public.ryzon_landing_services, public.ryzon_landing_service_pages, public.ryzon_landing_service_state_pages to anon, authenticated;
grant insert, update, delete on public.ryzon_landing_services, public.ryzon_landing_service_pages, public.ryzon_landing_service_state_pages to authenticated;

insert into public.ryzon_landing_services (slug, name, noun, pitch, local_note, includes, faqs, sort) values
('website-design', 'Website Design', 'website design',
 'Ryzon Automation designs, hosts and manages professional websites for small businesses in {city}: fast on phones, set up for local search and built to turn visitors into calls and quote requests.',
 'Most customers in {city} find a local business by searching on their phone. A website that loads fast, names the towns you serve across {area}, shows a tap-to-call number on every page and gives each service its own page helps Google match your business to those searches and helps visitors decide to contact you.',
 array['Custom design for your business, mobile-first','A page for each service you offer','Service area page naming the towns you cover','Contact and quote request forms','On-page SEO: titles, descriptions and structured data','Analytics so you can see how visitors find you','Hosting, security and updates handled for you','A free design demo before you pay anything'],
 '[{"question":"How much does website design cost in {city}?","answer":"Ryzon Automation plans are a low monthly price with no large upfront design bill, and you see a free demo of your site before you pay anything. Current plans and prices are on our pricing page."},
   {"question":"How fast can I see my new website?","answer":"Request a free demo and we design a preview of your site, often ready as soon as the next day. You only pick a plan if you like it."},
   {"question":"Do you work with businesses in {city} in person?","answer":"We work online with small businesses across the US, including {city}, {n0} and {n1}. Ryzon Automation is based in Commerce Township, Michigan, and everything from the demo to launch is handled by email, phone and video."},
   {"question":"Will my website show up on Google?","answer":"Every site includes on-page SEO and analytics, so Google can understand your services and the area you serve. No one can guarantee rankings, but a fast, clear, well-built site gives your {city} business a strong start."},
   {"question":"Who owns the website?","answer":"We own and manage the site for the first year. After that, if you decide to leave, we export your site files and deliver them to you."}]', 1),
('business-automation', 'Business Automation', 'business automation',
 'Ryzon Automation sets up business automations for small businesses in {city}: new inquiries recorded and answered, reminders sent and follow-ups tracked, so routine admin stops eating your day.',
 'For a small business in {city}, the same tasks repeat every week: answering new inquiries, sending reminders, chasing follow-ups and copying details between tools. Automating the predictable steps keeps work moving and makes sure no customer is forgotten, while you stay in charge of the decisions that need a person.',
 array['New inquiries saved and acknowledged automatically','Instant alerts when a new request comes in','Follow-up and appointment reminders','Review requests after a finished job','Custom dashboards showing inquiries and website traffic','Connections between your website, email and the tools you already use','Set up and maintained for you','Included in the Growth and Complete plans'],
 '[{"question":"What can a small business in {city} automate?","answer":"The best first tasks happen often and follow the same steps: recording new inquiries, sending acknowledgments, reminders and follow-ups, and requesting reviews. Decisions, estimates and personal conversations stay with you."},
   {"question":"How much does business automation cost in {city}?","answer":"Business automations and custom dashboards are included in our Growth plan, alongside a professional website with SEO and analytics. Current plans and prices are on our pricing page."},
   {"question":"Do I need a new website to use your automations?","answer":"Automations work best when your website and forms are built to feed them, which is why they come with our website plans. Ask about your current setup when you request a free demo."},
   {"question":"Do you work with businesses in {city} in person?","answer":"We work online with small businesses across the US, including {city}, {n0} and {n1}. Ryzon Automation is based in Commerce Township, Michigan, and setup is handled by email, phone and video."},
   {"question":"Will automation replace my staff?","answer":"No. Automation handles repetitive steps so your team spends less time on admin and more time with customers."}]', 2)
on conflict (slug) do update set name = excluded.name, noun = excluded.noun, pitch = excluded.pitch, local_note = excluded.local_note,
  includes = excluded.includes, faqs = excluded.faqs, sort = excluded.sort;

-- Fills {city} {City} {ST} {state} {area} {n0} {n1} {n2} {svc} {Svc}.
create or replace function public.ryzon_landing_fill_service(t text, s public.ryzon_landing_services, l record)
returns text language plpgsql immutable as $$
begin
  return replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(t,
    '{City}', l.city_name), '{city}', l.city_name), '{ST}', coalesce(l.state_code, '')), '{state}', l.state_name),
    '{area}', l.area_label), '{n0}', l.n0), '{n1}', l.n1), '{n2}', l.n2), '{svc}', s.noun), '{Svc}', s.name);
end $$;

create or replace function public.ryzon_landing_build_service_pages(p_service text default null)
returns table (city_pages bigint, state_pages bigint)
language plpgsql
set search_path = public
as $$
begin
  -- Same place facts as the industry builder: county, else region / independent city /
  -- "the X area", else the state.
  create temp table loc on commit drop as
  with s as (
    select c.*, st.state_name,
      substring(c.city_context from '(?:^|\s)in (?:the )?((?:[A-Z][A-Za-z.''’‘-]*\s(?:(?:du|qui|de|la|le|of|des|del)\s)?){1,4}(?:County|Parish|Borough|Census Area))') county,
      substring(c.city_context from 'in (the (?:[A-Z][A-Za-z.''’‘-]*\s){1,6}region)') region,
      substring(c.city_context from 'in (the City of [A-Z][A-Za-z.''’‘ -]{1,40}?)[,.]') indep_city,
      substring(c.city_context from 'a community near ([A-Z][A-Za-z.''’‘ -]{1,40}?)[,.]') near
    from ryzon_landing_city_source c join ryzon_landing_state_source st using (state_slug)
  )
  select s.*, coalesce(s.county, s.region, s.indep_city, 'the ' || s.near || ' area', s.state_name) area_label,
    coalesce(nullif(split_part(coalesce(s.nearby_cities, ''), '|', 1), ''), 'nearby towns') n0,
    coalesce(nullif(split_part(coalesce(s.nearby_cities, ''), '|', 2), ''), 'the surrounding area') n1,
    coalesce(nullif(split_part(coalesce(s.nearby_cities, ''), '|', 3), ''), 'neighboring communities') n2
  from s;

  insert into ryzon_landing_service_pages as cp (service_slug, state_slug, state_code, state_name, city_slug, city_name, county, area_label, lat, lng,
    nearby_cities, unique_intro, city_context, local_note, faqs, meta_title, meta_description, seo_status, updated_at)
  select sv.slug, l.state_slug, l.state_code, l.state_name, l.city_slug, l.city_name, l.county, l.area_label, l.lat, l.lng, l.nearby_cities,
    ryzon_landing_fill_service((case sv.slug when 'website-design' then (array[
      'Website design in {city}, {ST} for small businesses that want more calls. We design, host and manage your site on a simple monthly plan, with no big upfront design bill.',
      'Need a new website for your {city} business? See a free demo of your site before you pay anything, then pick a monthly plan that fits.',
      'Your {city} customers search on their phones first. We build fast, professional websites that show up in local searches and make it easy to call you.',
      'Professional website design in {city}, {state}, without the large upfront invoice. You see your design first, and we handle hosting, updates and SEO.',
      'Small businesses in {city} win more work when their website answers the basics fast: what you do, where you work and how to reach you. That is what we build.',
      'Ryzon Automation builds websites for small businesses in {city} and across {state}: mobile-first, set up for local search and managed for you.',
      'Looking for a web designer in {city}, {ST}? We design a free preview of your new site, often ready as soon as the next day.',
      'A modern website for your {city} business, built for phones and local search, on a simple monthly plan, with a free demo first.',
      'From contractors to salons and shops, {city} businesses use our websites to get found, look professional and turn visits into calls.',
      'Website design for {city} small businesses that do not have time to manage a website. We build it, host it and keep it updated.',
      'Get a professional website for your {city} business without the hassle. We handle the design, setup and updates while you run the business.',
      'Your website does a lot of selling before a customer ever calls. We design sites for {city}, {ST} businesses that make that first impression count.'
    ]) else (array[
      'Business automation in {city}, {ST} for small businesses buried in admin. We automate inquiries, reminders and follow-ups so nothing slips.',
      'Spending your evenings on paperwork in {city}? We set up automations that record inquiries, send reminders and track follow-ups for you.',
      'Small businesses in {city} lose customers to slow replies and forgotten follow-ups. Our business automations make the routine steps happen on their own.',
      'Business automation for {city}, {state} small businesses: new requests answered, reminders sent and every lead tracked in one dashboard.',
      'Let routine tasks run themselves. Ryzon Automation builds automations and dashboards for small businesses in {city} and across {state}.',
      'From the first inquiry to the follow-up after the job, we automate the repetitive steps for {city} businesses so you can focus on the work.',
      'Looking for business automation in {city}, {ST}? We connect your website, email and tools so information moves without retyping.',
      'Automate the admin, keep the personal touch. We help {city} small businesses answer faster and stay organized.',
      'Missed calls, lost inquiries and late follow-ups cost {city} businesses work. Our automations catch them for you.',
      'Simple, practical business automation for {city}: acknowledgments, reminders, review requests and a dashboard that shows what needs attention.',
      'Business automation built for small teams in {city}. We set it up, maintain it and adjust it as your business changes.',
      'Your business in {city} should not depend on remembering every follow-up. We automate the predictable steps so customers hear back fast.'
    ]) end)[1 + abs(hashtext(sv.slug || l.state_slug || l.city_slug || 'intro')) % 12], sv, l),
    ryzon_landing_fill_service((array[
      '{city} is a community in {area}. We work with small businesses in {city} and nearby {n0}, {n1} and {n2}, all online, so getting started takes a short form and a free demo.',
      'Businesses in {city} often serve customers across {area}, from {n0} to {n1}. Your {svc} should reflect that, and ours is built around the area you actually serve.',
      'Whether your customers are in {city} itself or out toward {n0} and {n1}, the goal is the same: answer quickly, look professional and make the next step easy.'
    ])[1 + abs(hashtext(sv.slug || l.state_slug || l.city_slug || 'ctx')) % 3], sv, l),
    ryzon_landing_fill_service(sv.local_note, sv, l),
    (select jsonb_agg(jsonb_build_object('question', ryzon_landing_fill_service(f->>'question', sv, l), 'answer', ryzon_landing_fill_service(f->>'answer', sv, l))
       order by md5(sv.slug || l.city_slug || (f->>'question'))) from jsonb_array_elements(sv.faqs) f),
    ryzon_landing_fill_service('{Svc} in {city}, {ST}', sv, l),
    left(ryzon_landing_fill_service(case sv.slug when 'website-design'
      then 'Website design in {city}, {ST} for small businesses: mobile-first, set up for local search and managed for you. See a free design demo before you pay.'
      else 'Business automation in {city}, {ST}: inquiries answered, reminders sent and follow-ups tracked for small businesses. See what we can automate for you.' end, sv, l), 160),
    'generated', now()
  from ryzon_landing_services sv cross join loc l
  where sv.is_active and (p_service is null or sv.slug = p_service)
  on conflict (service_slug, state_slug, city_slug) do update set
    state_code = excluded.state_code, state_name = excluded.state_name, city_name = excluded.city_name, county = excluded.county,
    area_label = excluded.area_label, lat = excluded.lat, lng = excluded.lng, nearby_cities = excluded.nearby_cities,
    unique_intro = excluded.unique_intro, city_context = excluded.city_context, local_note = excluded.local_note, faqs = excluded.faqs,
    meta_title = excluded.meta_title, meta_description = excluded.meta_description, updated_at = now()
  where cp.seo_status = 'generated';

  insert into ryzon_landing_service_state_pages as sp (service_slug, state_slug, state_code, state_name, hero_title, intro, state_context, city_count, faqs,
    meta_title, meta_description, seo_status, updated_at)
  select sv.slug, st.state_slug, coalesce(st.state_code, ''), st.state_name,
    sv.name || ' in ' || st.state_name,
    case sv.slug when 'website-design'
      then 'Ryzon Automation designs, hosts and manages websites for small businesses across ' || st.state_name || '. Every site is built for phones first and set up for local search, and you see a free demo before you pay anything.'
      else 'Ryzon Automation sets up business automations for small businesses across ' || st.state_name || ': inquiries recorded and answered, reminders sent and follow-ups tracked, with a dashboard that shows what needs attention.' end,
    'We work with small businesses in ' || to_char(coalesce(cnt.n, 0), 'FM999,999') || ' ' || st.state_name || ' cities and towns. Find yours below, or request a free demo and we will build around the area you serve.',
    coalesce(cnt.n, 0),
    jsonb_build_array(
      jsonb_build_object('question', 'Do you offer ' || sv.noun || ' anywhere in ' || st.state_name || '?',
        'answer', 'Yes. Ryzon Automation works online with small businesses across the US, including every part of ' || st.state_name || '. Everything is handled by email, phone and video.'),
      jsonb_build_object('question', 'How do I get started?',
        'answer', 'Request a free demo with a short form. We design a preview of your new site, often ready as soon as the next day, and you only pick a plan if you like it.'),
      jsonb_build_object('question', case sv.slug when 'website-design' then 'Will my website target the towns I serve in ' || st.state_name || '?' else 'Which plan includes business automation?' end,
        'answer', case sv.slug when 'website-design' then 'Yes. We add a clear service area listing the cities and towns you cover, so customers and Google both know where you work.'
          else 'Business automations, custom dashboards and traffic tracking are included in our Growth plan. Current prices are on our pricing page.' end)),
    sv.name || ' in ' || st.state_name,
    left(case sv.slug when 'website-design'
      then 'Website design for small businesses in ' || st.state_name || ', built for phones and local search. See a free design demo before you pay.'
      else 'Business automation for small businesses in ' || st.state_name || ': inquiries, reminders and follow-ups handled for you.' end, 160),
    'generated', now()
  from ryzon_landing_services sv cross join ryzon_landing_state_source st
  left join (select state_slug, count(*)::int n from ryzon_landing_city_source group by 1) cnt on cnt.state_slug = st.state_slug
  where sv.is_active and (p_service is null or sv.slug = p_service) and coalesce(cnt.n, 0) > 0
  on conflict (service_slug, state_slug) do update set
    state_name = excluded.state_name, hero_title = excluded.hero_title, intro = excluded.intro, state_context = excluded.state_context,
    city_count = excluded.city_count, faqs = excluded.faqs, meta_title = excluded.meta_title, meta_description = excluded.meta_description, updated_at = now()
  where sp.seo_status = 'generated';

  return query select (select count(*) from ryzon_landing_service_pages), (select count(*) from ryzon_landing_service_state_pages);
end $$;

revoke all on function public.ryzon_landing_build_service_pages(text) from public, anon, authenticated;

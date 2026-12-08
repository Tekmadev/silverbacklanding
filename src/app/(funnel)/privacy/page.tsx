import type { Metadata } from "next";
import type { ReactNode } from "react";
import { QuoteForm } from "@/components/quote/quote-section";
import { SectionHeading } from "@/components/sections";
import { TrackedLink } from "@/components/tracked-link";
import { HERO_PAINT } from "@/config/media";
import { SITE, TEL_HREF } from "@/config/site";
import { getSiteData } from "@/lib/pricing";

/** Bump this whenever the policy text changes. */
const LAST_UPDATED = { iso: "2026-12-08", label: "December 8, 2026" };

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Silverback Auto Detailing collects, uses and protects your information when you visit book.silverbackdetail.com or ask for a quote.",
  alternates: { canonical: "/privacy" },
  // A page-level openGraph replaces the root one entirely, so repeat its defaults here.
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: SITE.name,
    title: "Privacy Policy | Silverback Auto Detailing",
    url: "/privacy",
    images: [{ url: HERO_PAINT.src, width: HERO_PAINT.width, height: HERO_PAINT.height, alt: HERO_PAINT.alt }],
  },
};

const SECTIONS = [
  { id: "who-we-are", title: "Who we are" },
  { id: "what-we-collect", title: "What we collect" },
  { id: "cookies", title: "Cookies and similar tools" },
  { id: "how-we-use-it", title: "How we use it" },
  { id: "ad-measurement", title: "Ad measurement with Google and Meta" },
  { id: "sharing", title: "Who we share it with" },
  { id: "retention", title: "How long we keep it" },
  { id: "security", title: "How we protect it" },
  { id: "your-choices", title: "Your choices and rights" },
  { id: "children", title: "Children" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const linkClass = "font-semibold text-paper underline decoration-mist underline-offset-4 hover:decoration-paper";

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={linkClass} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const title = SECTIONS.find((s) => s.id === id)!.title;
  return (
    <section aria-labelledby={id} className="border-t border-line pt-10">
      <h2 id={id} className="display text-[2rem] text-paper md:text-[2.5rem]">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed text-silver [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-mist">
        {children}
      </div>
    </section>
  );
}

export default async function PrivacyPage() {
  const { services } = await getSiteData();
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent("Privacy request")}`;

  return (
    <>
      <div className="mx-auto max-w-3xl px-4 pt-14 pb-16 md:px-6 md:pt-20">
        <p className="eyebrow text-mist">Legal</p>
        <h1 className="display mt-3 text-[3rem] text-paper md:text-[4.5rem]">Privacy policy</h1>
        <p className="mt-3 text-sm text-mist">
          Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>
        </p>

        <div className="mt-8 rounded-3xl border border-line bg-onyx p-6 md:p-7">
          <h2 className="eyebrow text-mist">The short version</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-silver marker:text-mist">
            <li>
              When you ask for a quote, we collect the services you pick, your vehicle and your phone number so we
              can send you a price.
            </li>
            <li>
              We use Google and Meta advertising tools to see which ads bring us customers. They use cookies, and
              when you tap to send a quote request they receive your phone number in a scrambled (hashed) form.
            </li>
            <li>We never sell your information.</li>
            <li>
              You can ask us at any time what we hold about you, or ask us to correct or delete it:{" "}
              <a href={mailto} className={`${linkClass} [overflow-wrap:anywhere]`}>
                {SITE.email}
              </a>
              .
            </li>
          </ul>
        </div>

        <nav aria-label="On this page" className="mt-10">
          <h2 className="eyebrow text-mist">On this page</h2>
          <ol className="mt-4 grid gap-x-6 gap-y-2 text-[0.9375rem] sm:grid-cols-2">
            {SECTIONS.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-silver underline-offset-4 hover:text-paper hover:underline">
                  <span className="tabular mr-2 text-mist">{index + 1}.</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12">
          <Section id="who-we-are">
            <p>
              This policy covers {SITE.url.replace("https://", "")}, the booking site of {SITE.name}, an auto
              detailing studio at {SITE.address.full}. In this policy, &ldquo;we&rdquo;, &ldquo;us&rdquo; and
              &ldquo;our&rdquo; mean {SITE.name}.
            </p>
            <p>
              We follow Canada&rsquo;s Personal Information Protection and Electronic Documents Act (PIPEDA). The
              owner of the business is responsible for how we handle personal information and is the person to
              contact with any privacy question (see <a href="#contact" className={linkClass}>Contact us</a>).
            </p>
          </Section>

          <Section id="what-we-collect">
            <h3 className="text-lg font-semibold text-paper">Information you give us</h3>
            <ul>
              <li>
                <strong className="text-paper">Quote requests.</strong> The services you pick, the vehicle you type in
                and your phone number. When you tap the button to get your quote, we save these details and tell
                Google and Meta a request was made, even if you don&rsquo;t send the WhatsApp message that opens
                next.
              </li>
              <li>
                <strong className="text-paper">What happens with your quote.</strong> We may note on your request
                whether we reached you, whether you booked and the final price of the job. We use this to see which
                ads and pages bring us paying customers. It stays in our own records and is not sent to Google or
                Meta.
              </li>
              <li>
                <strong className="text-paper">Calls, texts, WhatsApp and email.</strong> Your phone number or email
                address and anything you choose to tell us, such as photos of your vehicle or the time you&rsquo;d like
                to book.
              </li>
            </ul>
            <h3 className="pt-2 text-lg font-semibold text-paper">Information collected automatically</h3>
            <ul>
              <li>
                The pages you view and the buttons you tap on this site (call, WhatsApp, directions and the quote
                form).
              </li>
              <li>Your device type (mobile, tablet or desktop).</li>
              <li>The website that sent you here, if any.</li>
              <li>
                Ad and campaign details that are part of the link you arrived on, such as a Google or Facebook click
                ID and campaign tags (UTM parameters).
              </li>
              <li>
                A random visit ID that connects your actions within one visit. Your browser forgets it when you
                close the tab, but we save it with each action in our database. If you send a quote request, it is
                saved with your request too, which links that visit&rsquo;s activity to you.
              </li>
              <li>
                Your IP address and browser details, which our hosting provider uses to deliver the site and keep
                short-term server logs, and which our advertising partners receive as described below.
              </li>
            </ul>
            <p>
              We don&rsquo;t ask for your name, address or payment details on this site, and we don&rsquo;t store
              your IP address in our own database.
            </p>
          </Section>

          <Section id="cookies">
            <p>
              Our own code doesn&rsquo;t set cookies. It keeps the visit ID and ad details above in your
              browser&rsquo;s session storage, which is cleared when you close the tab, and sends them to our
              database with the actions they relate to.
            </p>
            <p>These third-party tools run on this site and may set cookies or similar identifiers:</p>
            <ul>
              <li>
                <strong className="text-paper">Google Tag Manager and Google Ads</strong>, to measure which ads lead
                to calls and quote requests, and to help show our ads to people who visited the site.
              </li>
              <li>
                <strong className="text-paper">Meta Pixel</strong> (Facebook and Instagram), for the same purposes on
                Meta&rsquo;s platforms.
              </li>
              <li>
                <strong className="text-paper">Elfsight</strong>, which shows our Google reviews. It loads only after
                you first scroll, tap, click or press a key, and it may store small settings in your browser, such
                as whether you closed the reviews badge.
              </li>
            </ul>
            <p>
              You can block or delete cookies in your browser settings. The site still works without them, and you
              can always call or message us directly.
            </p>
          </Section>

          <Section id="how-we-use-it">
            <ul>
              <li>To reply with your quote, answer your questions and book your appointment.</li>
              <li>To follow up on a quote you asked for. We don&rsquo;t send marketing messages or spam.</li>
              <li>To understand which ads, pages and offers bring in customers, so we spend our ad budget well.</li>
              <li>To keep the site working and secure, and to filter out spam and automated submissions.</li>
              <li>To keep business records and meet our legal obligations.</li>
            </ul>
            <p>
              While you browse, the cookies and tools described above are used for these purposes. When you send a
              quote request, you agree to these uses, including sharing a hashed copy of your phone number with
              Google and Meta (see <a href="#ad-measurement" className={linkClass}>Ad measurement with Google and Meta</a>).
              If you&rsquo;d rather not, call or message us directly instead. You can withdraw your consent at any
              time (see{" "}
              <a href="#your-choices" className={linkClass}>Your choices and rights</a>).
            </p>
          </Section>

          <Section id="ad-measurement">
            <p>
              Each time you load a page, our Google and Meta tools record the visit. When you tap to call us or open
              WhatsApp, the site also tells Google and Meta which of the two you chose, and when you tap for
              directions, it tells Google. These signals don&rsquo;t include your phone number, but like every
              request to Google and Meta, they carry your IP address, browser details and their cookie IDs.
            </p>
            <p>
              When you tap the button to send a quote request, the site also tells Google and Meta that a request was
              made, along with:
            </p>
            <ul>
              <li>the services you picked and their listed price;</li>
              <li>
                your phone number. Google&rsquo;s tag scrambles it with a one-way code (SHA-256 hashing) before it
                leaves your browser. Our server does the same before sending it to Meta, along with your IP address,
                browser details and Meta&rsquo;s cookie IDs.
              </li>
            </ul>
            <p>
              Google and Meta compare the hashed number with their own accounts to tell us, in totals, how many
              quote requests came from our ads. They don&rsquo;t send your number back to us, and we don&rsquo;t
              send your vehicle details to their ad tools.
            </p>
            <p>
              Google and Meta handle this information under their own policies. Depending on your settings with
              them, they may also use it to personalise the ads you see. Read how{" "}
              <ExternalLink href="https://policies.google.com/technologies/partner-sites">
                Google uses information from sites that use its services
              </ExternalLink>{" "}
              and{" "}
              <ExternalLink href="https://www.facebook.com/privacy/policy/">Meta&rsquo;s privacy policy</ExternalLink>.
            </p>
          </Section>

          <Section id="sharing">
            <p>
              We never sell or rent your personal information. We share it only with service providers that help us
              run the business and that must protect it:
            </p>
            <ul>
              <li>
                <strong className="text-paper">Vercel</strong>: hosts this website.
              </li>
              <li>
                <strong className="text-paper">Supabase</strong>: stores quote requests and site activity in our
                database.
              </li>
              <li>
                <strong className="text-paper">Google</strong>: Tag Manager and Google Ads (ad measurement).
              </li>
              <li>
                <strong className="text-paper">Meta</strong>: Meta Pixel and Conversions API (ad measurement), and
                WhatsApp, where you send us your quote request and we reply.
              </li>
              <li>
                <strong className="text-paper">Elfsight</strong>: shows our Google reviews on the site.
              </li>
              <li>
                <strong className="text-paper">Our web developer</strong>: builds and maintains this site and its
                database for us, and can access stored quote requests and site activity only to do that work.
              </li>
            </ul>
            <p>
              We may also share information if the law requires it, or to protect our rights or someone&rsquo;s
              safety.
            </p>
            <p>
              Some of these providers store or process information outside Canada, including in the United States.
              While it is there, it is subject to the laws of that country, and authorities there may be able to
              access it.
            </p>
          </Section>

          <Section id="retention">
            <p>
              We keep quote requests and messages only as long as we need them to serve you, follow up on your
              quote and keep normal business records. After that, we delete them or remove the details that
              identify you. Records of site activity don&rsquo;t contain your name or phone number, but if you send
              a quote request, the visit ID links that visit&rsquo;s activity to your request, and we treat it as part
              of your information, including when you ask us to delete it.
            </p>
            <p>You can ask us to delete your information sooner at any time.</p>
          </Section>

          <Section id="security">
            <p>
              The site uses encrypted connections (HTTPS). Quote requests are stored in a database that only our
              server can write to. Only our business and the web developer we hire to build and maintain this site
              can read them. No system is completely secure, but we
              work to protect your information from loss, misuse and unauthorized access.
            </p>
          </Section>

          <Section id="your-choices">
            <ul>
              <li>
                <strong className="text-paper">You don&rsquo;t have to use the quote form.</strong> You can call us at{" "}
                <TrackedLink kind="call" location="privacy" href={TEL_HREF} className={`${linkClass} tabular`}>
                  {SITE.phoneDisplay}
                </TrackedLink>{" "}
                or visit the studio instead.
              </li>
              <li>
                <strong className="text-paper">Access, correction and deletion.</strong> Ask us what personal
                information we hold about you, and ask us to correct or delete it. We&rsquo;ll respond within 30
                days.
              </li>
              <li>
                <strong className="text-paper">Withdraw consent.</strong> Tell us at any time and we&rsquo;ll stop
                using the information we hold about you, except where we must keep it by law. The ad tools on this
                site run in your browser, so to stop ad measurement, block cookies in your browser settings or use
                the ad settings below.
              </li>
              <li>
                <strong className="text-paper">Personalised ads.</strong> Manage them in{" "}
                <ExternalLink href="https://myadcenter.google.com/">Google My Ad Center</ExternalLink>, in{" "}
                <ExternalLink href="https://www.facebook.com/adpreferences/">Meta&rsquo;s ad preferences</ExternalLink>,
                or through <ExternalLink href="https://youradchoices.ca/">YourAdChoices Canada</ExternalLink>.
              </li>
            </ul>
            <p>
              If you aren&rsquo;t satisfied with our answer, you can contact the{" "}
              <ExternalLink href="https://www.priv.gc.ca/">Office of the Privacy Commissioner of Canada</ExternalLink>.
            </p>
          </Section>

          <Section id="children">
            <p>
              This site and our services are for vehicle owners and are not directed to children. We don&rsquo;t
              knowingly collect personal information from children.
            </p>
          </Section>

          <Section id="changes">
            <p>
              We may update this policy when our services or tools change. The date at the top shows when it last
              changed, and the current version is always on this page.
            </p>
          </Section>

          <Section id="contact">
            <p>For any privacy question or request, contact the owner:</p>
            <address className="space-y-1 not-italic">
              <span className="block font-semibold text-paper">{SITE.name}</span>
              <span className="block">{SITE.address.full}</span>
              <a href={mailto} className={`${linkClass} block w-fit [overflow-wrap:anywhere]`}>
                {SITE.email}
              </a>
              <TrackedLink
                kind="call"
                location="privacy_contact"
                href={TEL_HREF}
                className={`${linkClass} tabular block w-fit`}
              >
                {SITE.phoneDisplay}
              </TrackedLink>
            </address>
          </Section>
        </div>
      </div>

      <section aria-labelledby="quote-section-heading" className="border-t border-line">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-20 md:px-6 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <SectionHeading
            id="quote-section-heading"
            eyebrow="Ready when you are"
            title="Get your price on WhatsApp"
            intro="Tap one or more services, add your vehicle and number, and your quote request opens in WhatsApp with everything filled in."
          />
          <div id="quote">
            <QuoteForm services={services} headingLevel="h3" />
          </div>
        </div>
      </section>
    </>
  );
}

// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = "The Weekend Dugout";

// Brand rallying cry — the visible tagline (hero eyebrow, footer, social, og
// image). Short and punchy on purpose; "signal" means information, not a trade
// signal, so it stays clear of the no-advice line.
export const SITE_TAGLINE = "Cut the noise. Hone the signal.";

// Descriptive, keyword-bearing title for the <title>/og:title on the landing
// page — SEO leans on this while the tagline carries the vibe.
export const SITE_META_TITLE =
	"The Weekend Dugout — SEC filings & AI-trade news, decoded";

export const SITE_DESCRIPTION =
	"Every 8-K from the 14 companies that run the AI buildout, plus the headlines that matter — filtered, summarized in plain English, and delivered to your inbox.";

export const SITE_URL = "https://theweekenddugout.com";

// Legal entity behind the subscription product.
export const LEGAL_ENTITY = "RJR Trading Strategies LLC";
export const CONTACT_EMAIL = "rjrts@theweekenddugout.com";

// Live Stripe Payment Link for the Standard tier. This link is configured in
// Stripe with a 7-day free trial that requires a card up front (Stripe collects
// email + payment method, charges $0 today, and auto-converts to the plan price
// when the trial ends). The signup form appends ?prefilled_email=<email> when
// redirecting to it. Keep TRIAL_DAYS below in sync with the Stripe setting.
export const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/fZueVf9544gff1jfO3fYY00";

// Length of the free trial configured on the Stripe Payment Link above. Cosmetic
// on the site — Stripe is the source of truth — but keep it matched so the copy
// doesn't lie about how long people have before the first charge.
export const TRIAL_DAYS = 7;

// ── FREE ACCESS ─────────────────────────────────────────────────────────────
// Email-only, no card. Since T83 (package S02) the forms post to this site's own
// /api/* routes (src/lib/forms.ts), which check the fields, limit posts per IP and
// forward to Make webhooks whose addresses are Worker secrets (SIGNUP_HOOK,
// CONFIRM_HOOK, UNSUB_HOOK, UNSUB_REQUEST_HOOK), never in the page source.
// Older notes on the Make side:
//   "Dugout Signup (free 2 weeks)"  -> adds the email to the "dugout-subscribers"
//                                      data store, sends a welcome, notifies RJ
//   "Dugout Unsubscribe"            -> marks the email unsubscribed
//   "Dugout Free-Access Expiry"     -> daily: reminder 2 days before, then ends access
// FREE_DAYS must match addDays(now; 14) in the signup scenario.
export const FREE_DAYS = 14;
export const FREE_LABEL = "Subscribe free";
export const SIGNUP_ENDPOINT = "/api/subscribe";
export const UNSUBSCRIBE_ENDPOINT = "/api/unsubscribe-request";
// Cloudflare Turnstile (T83/S03). The site key is public; the secret is the
// Worker secret TURNSTILE_SECRET, checked server-side in src/lib/forms.ts.
export const TURNSTILE_SITEKEY = "0x4AAAAAAGkWwXkuMlLqhnpy";

// ── COMING SOON MODE ────────────────────────────────────────────────────────
// Temporary. While true, the site renders normally but NO ONE CAN SIGN UP:
// every subscribe form is disabled server-side (so the Stripe redirect can't
// fire even with JS), and a site-wide banner explains why.
//
// TO RE-ENABLE: set this to true, `npm run build`, `npx wrangler deploy`.
// Nothing else needs touching — every coming-soon change keys off this flag.
export const COMING_SOON = false;

// Banner copy shown site-wide while COMING_SOON is true.
export const COMING_SOON_NOTICE = "Subscriptions open shortly — check back in a few days.";

/**
 * True once a real Stripe Payment Link is configured above AND the site isn't
 * in coming-soon mode. Gates every subscribe form on the site.
 */
export const CHECKOUT_READY =
	!COMING_SOON && !STRIPE_PAYMENT_LINK.includes("REPLACE_ME");

// Stripe customer-portal login link (Stripe Dashboard → Settings → Billing →
// Customer portal → "Share a link"). This is where existing subscribers manage
// or cancel their subscription; canceling here removes them from the send list
// via Scenario B (see docs/stripe-make-subscriber-flow.md §8). Shown in the
// footer. Set to null to hide the "Manage subscription" link.
// Hidden while the newsletter is free (RJ, 2026-12-01: 0 paying readers).
// Restore the link below when a paid plan returns.
// "https://billing.stripe.com/p/login/fZueVf9544gff1jfO3fYY00"
export const STRIPE_PORTAL_LINK: string | null = null;

// Shown to visitors in place of checkout while CHECKOUT_READY is false.
export const PREVIEW_NOTICE =
	"Subscriptions aren't open yet — no sign-ups are being taken right now. Check back in a few days.";

// Displayed pricing. Keep in sync with the Stripe Payment Link above — these
// strings are cosmetic and do not affect what Stripe actually charges.
export const PLAN_NAME = "Standard";
export const PRICE_AMOUNT = "$4.99";
export const PRICE_INTERVAL = "per month";

// Real delivery cadence and the exact send days — keep honest and matched to the
// actual Make schedules: "Morning Filing Digest" runs Tue & Fri 7:00 AM ET and
// "News Brief" runs Mon–Fri ~5:30 AM ET (as of 2026-11-12). Update if schedules change.
export const FILINGS_CADENCE = "twice a week (Tuesday and Friday)";
export const NEWS_CADENCE = "every weekday morning (Monday to Friday)";

// Short-form cadence for tight spaces (chips, meta).
export const FILINGS_DAYS_SHORT = "Tue & Fri";
export const NEWS_DAYS_SHORT = "Mon–Fri";

// SEC FILING WATCHLIST — the companies whose every filing the automation scans,
// grouped by role. This is the REAL scan list; keep it matched to the automation
// (ticker + CIK live in the Make scenario). Note: the news brief is NOT limited
// to these names — it is theme-driven; see NEWS_THEMES below.
export const SEC_WATCHLIST = [
	{ role: "Foundry & packaging", tickers: ["TSM", "AMKR"] },
	{ role: "Design IP", tickers: ["ARM"] },
	{ role: "Memory / HBM", tickers: ["MU"] },
	{ role: "Compute & interconnect", tickers: ["NVDA", "AMD", "AVGO"] },
	{ role: "EDA", tickers: ["SNPS", "CDNS"] },
	{ role: "Equipment", tickers: ["ASML"] },
	{ role: "Hyperscalers", tickers: ["META", "MSFT"] },
	{ role: "Software & platforms", tickers: ["PLTR", "HOOD"] },
];

// NEWS BRIEFS are organized by THESIS THEME, not by ticker. Any company that
// moves a theme can appear — a utility, a hyperscaler, a pipeline operator — so
// the roster is open-ended by design. Keep in sync with docs/news-brief-module.md.
export const NEWS_THEMES = [
	{ name: "Power constraint", blurb: "Is data-center power the next binding bottleneck?" },
	{ name: "Capex concentration", blurb: "Is the whole stack riding one hyperscaler's spending?" },
	{ name: "HBM pricing", blurb: "Is memory pricing power real, or capped by long-term contracts?" },
	{ name: "Supply vs demand", blurb: "For capacity-constrained suppliers, is revenue output — not true demand?" },
	{ name: "Moat durability", blurb: "Durable monopoly, or a contested market?" },
];

// Launch promotion, layered on top of the free trial: the trial is the headline,
// and this code discounts the FIRST PAID month once the trial converts. Set to
// null to remove the banner and pricing callout. The code itself must exist as a
// promotion code in Stripe, and must be valid to apply after a trial.
// INVESTFEST26 ($1 first month) ran through August 9, 2026 and is retired.
export const LAUNCH_OFFER: { code: string; text: string; deadline: string } | null = null;

// Effective date shown on the Terms of Service and Privacy Policy.
export const EFFECTIVE_DATE = "December 9, 2026";

// Shown wherever AI-generated filing interpretations are displayed. A filing is
// a primary source, so the instruction is "verify against the primary source."
export const AI_DISCLOSURE_FILINGS =
	"Automated summary of SEC filings. Filing interpretations are AI-generated and may contain errors — verify against the primary source before acting. This is not investment advice and reflects no recommendation to buy, sell, or hold any security.";

// Shown wherever AI-generated news summaries are displayed. News is a secondary
// account that can be updated or retracted, so the instruction is to read the
// linked original — not "the primary source." Keep in sync with the email
// footer in docs/news-brief-module.md §7.
export const AI_DISCLOSURE_NEWS =
	"Automated summary of third-party news reporting. Summaries are AI-generated and may contain errors or stale information; the underlying reporting may itself be updated or retracted — read the linked original before acting. This is not investment advice and reflects no recommendation to buy, sell, or hold any security.";

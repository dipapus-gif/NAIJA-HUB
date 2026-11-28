/**
 * "Real life" stories for every utility and toolkit tool.
 * People are fictional. Every naira figure is an ILLUSTRATIVE EXAMPLE worked out in the card so you can
 * check the arithmetic; it is not a quote of today's market price. Swap in your own numbers in the tool.
 */
export type Group = "Power & fuel" | "Market & rates" | "Savings & bills" | "Safe & verified" | "Life & health" | "Travel & home";

export interface RealLife {
  id: string;
  name: string;
  group: Group;
  href: string;
  who: string;       // fictional person
  story: string;     // real-life situation
  maths: string;     // worked example
  result: string;    // the example answer
  src?: { label: string; href: string };  // where a quoted live figure came from (checked 28 Nov 2026)
}

const T = (id: string) => `/tools#${id}`;
const U = (k: string) => `/?u=${k}`;

export const REAL_LIFE: RealLife[] = [
  // ---- the nine live utilities
  { id: "light", name: "Power tracker", group: "Power & fuel", href: U("light"), who: "Ada, tailor in Ikeja",
    story: "Ada logs the hours NEPA was on each day, so she knows when to book rush orders and when to run her generator.",
    maths: "A 4-hour outage on a generator that burns 1.5 litres an hour uses 4 × 1.5 = 6 litres. At ₦1,325 a litre (NNPC Abuja pump price reported 19 Nov 2026):", result: "6 × 1,325 = ₦7,950 for one outage you can now plan around.",
    src: { label: "NNPC and Dangote prices, Legit.ng, 19 Nov 2026", href: "https://www.legit.ng/business-economy/energy/1742312-again-dangote-slashes-petrol-price-nnpc-other-filling-stations-reduce-rates/" } },
  { id: "fuel", name: "Fuel & energy cost", group: "Power & fuel", href: U("fuel"), who: "Musa, bolt driver in Kano",
    story: "Musa compares what a litre really costs him across stations and across generator versus NEPA at home.",
    maths: "At ₦1,325 a litre, 40 litres is ₦53,000. If another station is ₦50 a litre cheaper: 50 × 40 × 4 weeks =", result: "₦8,000 a month back in his pocket. Pump prices differ by city and station; Dangote's ex-depot price was ₦1,105 on 19 Nov 2026.",
    src: { label: "NNPC and Dangote prices, Legit.ng, 19 Nov 2026", href: "https://www.legit.ng/business-economy/energy/1742312-again-dangote-slashes-petrol-price-nnpc-other-filling-stations-reduce-rates/" } },
  { id: "price", name: "Market price watch", group: "Market & rates", href: U("price"), who: "Mama Chidi, Onitsha",
    story: "Before she stocks up, Mama Chidi checks the price trend for rice, sugar and gas and buys when the price dips.",
    maths: "A 50 kg bag of rice in Lagos: Nigerian-made ₦51,285.71 versus imported long-grain ₦53,375 (late Oct 2026). The gap is about ₦2,089 a bag. For 12 bags:", result: "about ₦25,000 saved by comparing before she buys.",
    src: { label: "Lagos rice prices, Legit.ng, 2 Nov 2026", href: "https://www.legit.ng/business-economy/economy/1739140-rice-dealers-announce-prices-50kg-bag/" } },
  { id: "rates", name: "Naira exchange rates", group: "Market & rates", href: U("rates"), who: "Tolu, freelance designer in Lagos",
    story: "Tolu checks the official and street rate before she converts a client's dollars.",
    maths: "Official NFEM ₦1,387.89 and street ₦1,452 per dollar (26 Nov 2026). The gap is about ₦64 a dollar. On $300: 300 × 64 =", result: "about ₦19,200 difference, so choose the rate on purpose.",
    src: { label: "Dollar to naira, WithinNigeria, 27 Nov 2026", href: "https://www.withinnigeria.com/2026/11/27/dollar-to-naira-today-november-27-2026-nfem-cbn-and-black-market-rates-as-gap-widens-to-%E2%82%A665/" } },
  { id: "tax", name: "Tax & VAT", group: "Market & rates", href: U("tax"), who: "Emeka, shop owner in Enugu",
    story: "Emeka works out the 7.5% VAT on a quote so the price he gives a customer is right the first time.",
    maths: "On a ₦100,000 job, VAT of 7.5% is ₦7,500. So the customer pays", result: "₦107,500 in total. Confirm your own tax position with an accountant." },
  { id: "ajo", name: "Ajo / Esusu circle", group: "Savings & bills", href: "/ajo", who: "The Sunday Market Women's circle",
    story: "Ten women pay in on the same day each month, everyone can see who has paid, and the pot goes to the next person in turn.",
    maths: "Ten members paying an example ₦20,000 each: 10 × 20,000 =", result: "₦200,000 for whoever's turn it is. Only join circles run by people you trust." },
  { id: "bills", name: "Bill reminders", group: "Savings & bills", href: U("bills"), who: "Kunle, civil servant in Abuja",
    story: "Kunle saves the date his Band A prepaid meter usually runs low and gets a reminder before electricity, cable and school fees fall due.",
    maths: "A 100 kWh month on Band A at ₦209.50 a kWh (Ikeja Electric) is 100 × 209.50 =", result: "₦20,950. A reminder means he tops up before the power cuts, not after.",
    src: { label: "Ikeja Electric tariff, BillsGuide.ng", href: "https://www.billsguide.ng/electricity-rates/ikedc" } },
  { id: "codes", name: "USSD & emergency codes", group: "Safe & verified", href: U("codes"), who: "Grace, nurse in Port Harcourt",
    story: "Grace keeps her bank's USSD codes and emergency numbers in one place, even with no data.",
    maths: "If a bank trip costs an example ₦1,500 transport round trip and she skips four a month: 1,500 × 4 =", result: "₦6,000 a month saved, plus the hours." },
  { id: "scam", name: "Scam check", group: "Safe & verified", href: U("scam"), who: "Yakubu, student in Zaria",
    story: "A text says his account is blocked and asks him to tap a link. He checks it first and finds the warning signs.",
    maths: "Losing an example ₦50,000 to one fake link is the same as 50,000 ÷ 3,000 =", result: "about 16 months of a ₦3,000 data bundle. Checking takes a minute." },

  // ---- the toolkit (6) and travel pages
  { id: "data", name: "Data & airtime budget", group: "Savings & bills", href: T("data"), who: "Ife, undergraduate in Ibadan",
    story: "Ife logs each recharge to see which month and which network eat the most.",
    maths: "Four recharges of an example ₦2,000 a month: 4 × 2,000 =", result: "₦8,000 a month, so a bigger plan might be cheaper per GB." },
  { id: "savings", name: "Savings & school fees", group: "Savings & bills", href: T("savings"), who: "Funmi, mother of two in Ogun",
    story: "Funmi sets a monthly target and watches the countdown to the next term.",
    maths: "An example ₦240,000 in fees due in 6 months: 240,000 ÷ 6 =", result: "₦40,000 to set aside each month." },
  { id: "health", name: "Health basics", group: "Life & health", href: T("health"), who: "Hauwa, new mother in Sokoto",
    story: "Hauwa keeps her baby's vaccine dates and medicine alarms in one place. The tool gives first-aid basics, not a diagnosis.",
    maths: "Missing one clinic visit can mean another trip. An example ₦2,000 transport each way:", result: "₦4,000 per missed visit avoided by an on-time reminder." },
  { id: "docs", name: "Document checklists", group: "Life & health", href: T("docs"), who: "Obinna, applying for a passport",
    story: "Obinna checks what to bring for NIN, passport, licence, CAC or JAMB before he leaves home. Confirm fees at the official office.",
    maths: "A 32-page Nigerian passport costs ₦100,000 and a 64-page one ₦200,000 (since 1 Sept 2025). If a missing paper means a second trip at an example ₦3,000 return transport:", result: "₦3,000 and a lost day avoided. Confirm current fees on the Immigration Service site.",
    src: { label: "Passport fees, Premium Times", href: "https://www.premiumtimesng.com/news/top-news/819304-nigerias-new-passport-fees-spark-outcry-higher-expectations.html" } },
  { id: "usd", name: "Dollar income tracker", group: "Market & rates", href: T("usd"), who: "Kelechi, remote developer in Enugu",
    story: "Kelechi tracks each dollar payment minus fees, at the rate he actually got.",
    maths: "$1,000 less an example $25 fee leaves $975. At the official NFEM rate of ₦1,387.89 (26 Nov 2026): 975 × 1,387.89 =", result: "₦1,353,193. At the street rate of ₦1,452 it would be ₦1,415,700.",
    src: { label: "Dollar to naira, WithinNigeria, 27 Nov 2026", href: "https://www.withinnigeria.com/2026/11/27/dollar-to-naira-today-november-27-2026-nfem-cbn-and-black-market-rates-as-gap-widens-to-%E2%82%A665/" } },
  { id: "nafdac", name: "NAFDAC checker", group: "Safe & verified", href: "/nafdac", who: "Hauwa, buying syrup for her child",
    story: "Before she pays, Hauwa types the NAFDAC number into the checker and confirms it in the official Greenbook.",
    maths: "A wasted purchase of an example ₦4,500 syrup, plus a second one to replace it:", result: "₦9,000 and a worried night avoided. It only confirms registration, not safety." },
  { id: "phish", name: "Phishing & URL checker", group: "Safe & verified", href: T("phish"), who: "Zainab, small-business owner",
    story: "Zainab pastes a suspicious bank link and the tool lists look-alike warning signs before she taps.",
    maths: "One careless tap can cost far more than a minute spent checking.", result: "Check first, tap second." },
  { id: "flights", name: "Local flights", group: "Travel & home", href: "/flights", who: "Ngozi, flying home for Christmas",
    story: "Ngozi picks her airports and dates, compares the same route on a flight search and on the airline's own site, then books direct.",
    maths: "Return fares on Lagos to Abuja typically run about ₦222,100 to ₦266,500, and the lowest found recently was about ₦199,900 (Momondo, 24 Nov 2026, converted at ₦1,387.89 a dollar). Booking the lowest instead of the top of the range: 266,500 − 199,900 =", result: "about ₦66,600 on one return ticket. Fares change daily, so confirm on the booking site.",
    src: { label: "Lagos to Abuja fares, Momondo, 24 Nov 2026", href: "https://www.momondo.com/flights/lagos/abuja" } },
  { id: "apartments", name: "Apartment finder", group: "Travel & home", href: "/apartments", who: "Tunde, moving to Abuja for work",
    story: "Tunde opens the map where he will work and sees apartments, agents and short-lets nearby, then lines up inspections on one day.",
    maths: "If living closer cuts his daily transport from an example ₦3,000 to ₦1,000, over 22 workdays: 2,000 × 22 =", result: "₦44,000 a month saved on transport." },
];

export const GROUPS: Group[] = ["Power & fuel", "Market & rates", "Savings & bills", "Safe & verified", "Life & health", "Travel & home"];

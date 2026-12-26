export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "cta"; title: string; desc?: string; label: string; to: "/" | "/onboarding" };

export type Article = {
  slug: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  longTailKeywords?: string[];
  searchIntent?: string;
  targetAudience?: string;
  category: string;
  minutes: number;
  excerpt: string;
  date: string; // ISO
  image: string;
  imageAlt?: string;
  blocks: ArticleBlock[];
};

export const categories = [
  "All",
  "Digital Networking",
  "Personal Branding",
  "Business Identity",
  "QR Networking",
  "Business Growth",
  "Entrepreneurship",
  "Networking",
  "Digital Transformation",
  "Small Business",
  "Sales & Networking",
  "Digital Identity",
  "Business Networking",
] as const;

export const articles: Article[] = [
  {
    slug: "digital-business-card-event-follow-up",
    title: "How to Follow Up After Events With a Digital Business Card",
    metaTitle: "Event Follow-Up With Digital Business Cards | VynkCard",
    metaDescription:
      "Learn how to use a digital business card after events to organize contacts, send better follow-ups and turn quick meetings into leads.",
    primaryKeyword: "digital business card for event follow-up",
    secondaryKeywords: ["event networking", "digital contact sharing", "business networking"],
    longTailKeywords: [
      "how to follow up after networking events",
      "digital business card for conferences",
    ],
    searchIntent: "Problem solving",
    targetAudience: "Professionals attending events, conferences and trade shows",
    category: "Digital Networking",
    minutes: 6,
    excerpt:
      "A digital business card makes post-event follow-up easier by giving every new contact a clear profile, save action and reason to reconnect.",
    date: "2026-11-11",
    image: "/blog/digital-business-card-event-follow-up-photo.png",
    imageAlt: "Professional using a digital business card to follow up after a networking event",
    blocks: [
      {
        type: "p",
        text: "Events create many short conversations, but the real value usually appears after the room clears. A digital business card helps you move from a quick introduction to an organized follow-up that people can recognize, save and act on.",
      },
      { type: "h2", text: "Send context, not just a reminder" },
      {
        type: "p",
        text: "A weak follow-up says, 'Nice meeting you.' A stronger follow-up includes your digital card, a short note about the conversation and one useful next step. The card gives the receiver your role, company, contact actions and links without making them search.",
      },
      { type: "h2", text: "Use your card as the follow-up hub" },
      {
        type: "ul",
        items: [
          "Add your card link to the first message after the event.",
          "Use a QR code on your badge, final slide or printed handout.",
          "Keep services, portfolio links and booking actions current before the event.",
          "Make the save-contact button easy to find for people who want to reconnect later.",
        ],
      },
      { type: "h2", text: "Separate warm contacts from casual scans" },
      {
        type: "p",
        text: "Not every scan is a lead. Use the quality of the conversation to decide your next action: a thank-you note, a resource, a meeting link or a simple connection request. The digital card keeps the identity consistent while your message stays personal.",
      },
      {
        type: "cta",
        title: "Make every event connection easier to revisit",
        desc: "Create a VynkCard before your next event and give every new contact one clear place to find you.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "professional-digital-identity-personal-brand",
    title: "Professional Digital Identity: Build a Personal Brand People Trust",
    metaTitle: "Professional Digital Identity for Personal Branding | VynkCard",
    metaDescription:
      "Build a trusted professional digital identity with consistent contact details, brand signals, portfolio links and a digital business card.",
    primaryKeyword: "professional digital identity",
    secondaryKeywords: ["personal branding", "digital business identity", "digital contact card"],
    longTailKeywords: [
      "how to build a professional digital identity",
      "personal branding with digital business card",
    ],
    searchIntent: "Informational",
    targetAudience: "Professionals improving their personal brand online",
    category: "Personal Branding",
    minutes: 6,
    excerpt:
      "Your professional digital identity should make you easy to understand, verify, contact and remember across every channel.",
    date: "2026-11-04",
    image: "/blog/professional-digital-identity-personal-brand-photo.png",
    imageAlt: "Professional reviewing a digital identity profile on a phone and laptop",
    blocks: [
      {
        type: "p",
        text: "A professional digital identity is the consistent version of you that appears across search, social profiles, email signatures, WhatsApp, proposals and referrals. A digital business card can become the clean center of that identity.",
      },
      { type: "h2", text: "Consistency builds trust" },
      {
        type: "p",
        text: "Use the same name, photo, role, company, colours and core message wherever people find you. When your VynkCard, LinkedIn profile and website feel connected, you look easier to trust and easier to recommend.",
      },
      { type: "h2", text: "Show only the proof that matters" },
      {
        type: "ul",
        items: [
          "A short positioning line that says what you help people do.",
          "Links to a portfolio, website or relevant profile.",
          "Contact buttons for the channels you actually respond to.",
          "Services or offers written in simple customer language.",
        ],
      },
      { type: "h2", text: "Make your identity shareable" },
      {
        type: "p",
        text: "A personal brand becomes stronger when others can pass it along. A digital card gives your network a polished link to forward instead of a screenshot, copied phone number or half-remembered social handle.",
      },
      {
        type: "cta",
        title: "Publish a digital identity people can trust",
        desc: "VynkCard turns your contact details, brand signals and professional proof into one shareable profile.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "share-digital-business-card-whatsapp-message",
    title: "How to Share a Digital Business Card on WhatsApp Without Losing Context",
    metaTitle: "Share a Digital Business Card on WhatsApp | VynkCard",
    metaDescription:
      "Use WhatsApp to share your digital business card with better context, cleaner previews and faster contact saving after conversations.",
    primaryKeyword: "share digital business card on WhatsApp",
    secondaryKeywords: ["WhatsApp networking", "digital contact sharing", "online business card"],
    longTailKeywords: [
      "how to share digital business card on WhatsApp",
      "WhatsApp business networking card",
    ],
    searchIntent: "How-to",
    targetAudience: "Business owners and professionals using WhatsApp for follow-up",
    category: "Networking",
    minutes: 5,
    excerpt:
      "WhatsApp is powerful for business networking when your card link arrives with context, a clean preview and a clear next step.",
    date: "2026-10-28",
    image: "/blog/share-digital-business-card-whatsapp-photo.png",
    imageAlt:
      "Professional sharing a digital business card link in a messaging app on a smartphone",
    blocks: [
      {
        type: "p",
        text: "Sharing a digital business card on WhatsApp is easy. Sharing it well takes a little more care. The link should arrive with a short message that reminds the person who you are and why the card is useful.",
      },
      { type: "h2", text: "Write a helpful one-line intro" },
      {
        type: "p",
        text: "Instead of sending only a link, add context: 'Great meeting you at the showroom today. Here is my digital card with my contact details and services.' This makes the preview feel intentional instead of random.",
      },
      { type: "h2", text: "Use the preview to reinforce your identity" },
      {
        type: "ul",
        items: [
          "Keep your card title clear and professional.",
          "Use a thumbnail that looks trustworthy on mobile.",
          "Make sure your WhatsApp, call and save-contact actions work.",
          "Avoid sending too many links in the same message.",
        ],
      },
      { type: "h2", text: "Add it to WhatsApp Business too" },
      {
        type: "p",
        text: "Your VynkCard link can sit in your WhatsApp Business profile, quick replies and follow-up templates. That gives every conversation a reliable contact destination without retyping the same details.",
      },
      {
        type: "cta",
        title: "Make WhatsApp follow-up feel professional",
        desc: "Create a VynkCard and share one clean card link in every customer or networking conversation.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-agencies",
    title: "Digital Business Cards for Agencies: Present Teams and Clients Better",
    metaTitle: "Digital Business Cards for Agencies | VynkCard",
    metaDescription:
      "See how agencies can use digital business cards to present team members, services, portfolios and client-facing contact links.",
    primaryKeyword: "digital business card for agencies",
    secondaryKeywords: ["agency networking", "digital business identity", "team digital cards"],
    longTailKeywords: [
      "digital business card for marketing agencies",
      "digital contact cards for agency teams",
    ],
    searchIntent: "Industry use case",
    targetAudience: "Marketing, design, creative and consulting agencies",
    category: "Business Growth",
    minutes: 6,
    excerpt:
      "Agencies can use digital business cards to make every team introduction consistent, polished and easier for prospects to act on.",
    date: "2026-10-21",
    image: "/blog/digital-business-card-agencies-photo.png",
    imageAlt: "Agency team reviewing a client digital business card on a smartphone",
    blocks: [
      {
        type: "p",
        text: "Agencies sell expertise through people. A digital business card helps each strategist, designer, account manager or founder share a consistent identity while still keeping their role and contact path clear.",
      },
      { type: "h2", text: "Create consistency across the team" },
      {
        type: "p",
        text: "When every team member has a card with the same visual system, agency positioning and service links, prospects experience the agency as organized and professional. The card becomes a small but important brand touchpoint.",
      },
      { type: "h2", text: "What agency cards should include" },
      {
        type: "ul",
        items: [
          "Team member name, role and direct contact actions.",
          "Agency website, portfolio, services and relevant social links.",
          "Booking or enquiry actions for sales conversations.",
          "A QR code for pitches, events, workshops and client meetings.",
        ],
      },
      { type: "h2", text: "Useful for clients and campaigns" },
      {
        type: "p",
        text: "Agencies can also create campaign-specific cards or client-facing profiles for launches, pop-ups and events. The key is to keep each card focused on one audience and one next step.",
      },
      {
        type: "cta",
        title: "Give every agency introduction a polished link",
        desc: "VynkCard helps agency teams share services, portfolios and direct contact paths through one premium profile.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-consultants",
    title: "Digital Business Cards for Consultants: Share Expertise in One Link",
    metaTitle: "Digital Business Card for Consultants | VynkCard",
    metaDescription:
      "Consultants can use digital business cards to share positioning, expertise, booking links and contact actions in a polished profile.",
    primaryKeyword: "digital business card for consultants",
    secondaryKeywords: [
      "consultant digital identity",
      "professional digital card",
      "business networking",
    ],
    longTailKeywords: [
      "digital business card for business consultants",
      "online business card for consultants",
    ],
    searchIntent: "Industry use case",
    targetAudience: "Independent consultants, advisors and service professionals",
    category: "Business Identity",
    minutes: 6,
    excerpt:
      "A consultant's digital business card should quickly communicate expertise, credibility and the easiest next step for a prospect.",
    date: "2026-10-14",
    image: "/blog/digital-business-card-consultants-photo.png",
    imageAlt: "Consultant sharing a digital business card with a client in a meeting",
    blocks: [
      {
        type: "p",
        text: "Consultants are often judged before the first formal proposal. A digital business card can make that early evaluation easier by showing who you help, how you work and how a prospect can contact or book you.",
      },
      { type: "h2", text: "Positioning comes first" },
      {
        type: "p",
        text: "Your card should make your consulting focus obvious. Strategy, finance, HR, marketing, operations or technology should not be hidden behind vague language. Clear positioning helps the right prospects remember you.",
      },
      { type: "h2", text: "Add trust-building links" },
      {
        type: "ul",
        items: [
          "Website or profile page with your services.",
          "LinkedIn or professional profile where prospects can verify you.",
          "Booking link for discovery calls when appropriate.",
          "Email, phone and WhatsApp actions for different communication styles.",
        ],
      },
      { type: "h2", text: "Use the card after every conversation" },
      {
        type: "p",
        text: "After a meeting, send the card with a short recap. That turns the card into a useful reference rather than a static profile. The prospect can revisit your details when they are ready to continue.",
      },
      {
        type: "cta",
        title: "Make your consulting identity easy to trust",
        desc: "VynkCard gives consultants one polished link for expertise, contact actions and follow-up.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-entrepreneurs",
    title: "Digital Business Cards for Entrepreneurs: Build Credibility Faster",
    metaTitle: "Digital Business Card for Entrepreneurs | VynkCard",
    metaDescription:
      "Entrepreneurs can use digital business cards to share their venture, contact details, pitch links and professional identity faster.",
    primaryKeyword: "digital business card for entrepreneurs",
    secondaryKeywords: ["startup networking", "founder digital identity", "smart business card"],
    longTailKeywords: [
      "digital business card for startup founders",
      "online business card for entrepreneurs",
    ],
    searchIntent: "Industry use case",
    targetAudience: "Founders, startup teams and business owners",
    category: "Entrepreneurship",
    minutes: 6,
    excerpt:
      "Entrepreneurs need fast, credible introductions. A digital business card helps founders share their venture and contact actions in one link.",
    date: "2026-10-07",
    image: "/blog/digital-business-card-entrepreneurs-photo.png",
    imageAlt:
      "Entrepreneur reviewing a digital business card on a smartphone in a startup workspace",
    blocks: [
      {
        type: "p",
        text: "Entrepreneurs are constantly introducing themselves: to investors, customers, partners, vendors and early hires. A digital business card keeps that introduction sharp even when the conversation is short.",
      },
      { type: "h2", text: "Make the venture understandable quickly" },
      {
        type: "p",
        text: "A founder's card should explain the company, role and next step without becoming a full pitch deck. Link to your website, product page or pitch material only when it helps the receiver understand what to do next.",
      },
      { type: "h2", text: "What founders should include" },
      {
        type: "ul",
        items: [
          "Founder name, company and clear positioning line.",
          "Website, LinkedIn and direct contact actions.",
          "QR code for events, investor meetings and demo days.",
          "Relevant product, portfolio or booking link when useful.",
        ],
      },
      { type: "h2", text: "Stay updated as the business changes" },
      {
        type: "p",
        text: "Startups change quickly. A digital business card can be updated as your product, role, offer or website evolves, so older connections still see current information.",
      },
      {
        type: "cta",
        title: "Build a founder identity that travels well",
        desc: "Create a VynkCard and share your venture, profile and contact actions from one professional link.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-guide",
    title: "Digital Business Card: What It Is and Why Professionals Need One",
    metaTitle: "Digital Business Card Guide for Professionals | VynkCard",
    metaDescription:
      "Learn what a digital business card is, how it works, and why professionals use it to share contacts, QR codes and online identity.",
    primaryKeyword: "digital business card",
    secondaryKeywords: ["digital visiting card", "virtual business card", "online business card"],
    longTailKeywords: [
      "what is a digital business card",
      "digital business card for professionals",
    ],
    searchIntent: "Informational",
    targetAudience: "Professionals comparing modern contact sharing options",
    category: "Digital Networking",
    minutes: 7,
    excerpt:
      "A digital business card gives professionals one live, shareable profile for contact details, QR codes, links, services and follow-up actions.",
    date: "2026-09-30",
    image: "/blog/digital-business-card-guide-photo.png",
    imageAlt: "Professional digital business card displayed on a smartphone",
    blocks: [
      {
        type: "p",
        text: "A digital business card is a live online profile that replaces the limits of a printed card. Instead of handing over a small piece of paper with fixed details, you share a link, QR code or WhatsApp message that opens your current professional identity on any phone.",
      },
      {
        type: "p",
        text: "For a consultant, sales executive, founder, doctor, real estate advisor or local business owner, the value is practical: people can save your contact, call, message, visit your website, view your services and remember your brand without typing anything manually.",
      },
      { type: "h2", text: "What a digital business card includes" },
      {
        type: "ul",
        items: [
          "Name, role, company and professional photo for immediate recognition.",
          "Tap-to-call, email, WhatsApp, website, location and social links.",
          "A QR business card code for meetings, events, packaging and print materials.",
          "Services, portfolio links, booking actions or payment links when they help the visitor act.",
          "A save-contact action so the connection moves from a browser tab into the phone book.",
        ],
      },
      { type: "h2", text: "Why professionals are moving away from paper cards" },
      {
        type: "p",
        text: "Paper business cards can still look polished, but they freeze your information at the moment of printing. A digital contact card stays editable. When your phone number, designation, website or offer changes, your shared card can change with it.",
      },
      {
        type: "p",
        text: "That flexibility matters because networking now happens across meetings, WhatsApp, LinkedIn, email signatures, webinars, local events and customer referrals. One online business card gives every channel the same trusted destination.",
      },
      { type: "h2", text: "When a digital card works best" },
      {
        type: "ol",
        items: [
          "At events, where scanning a QR code is faster than exchanging paper.",
          "After WhatsApp conversations, where a link preview creates a cleaner introduction.",
          "In sales follow-up, where prospects need one place to save and revisit your details.",
          "For small businesses, where a compact digital identity can carry services, location and contact actions.",
        ],
      },
      {
        type: "tip",
        text: "The best digital card is not the one with the most links. It is the one that answers who you are, what you do and how to reach you in the fewest taps.",
      },
      { type: "h2", text: "How VynkCard fits the search intent" },
      {
        type: "p",
        text: "People searching for a digital business card usually want a simple way to look professional, share faster and avoid outdated contact details. VynkCard is built around that exact job: a premium, done-for-you smart card that can be shared by link, QR code or WhatsApp.",
      },
      {
        type: "cta",
        title: "Create one card for every introduction",
        desc: "Replace scattered contact details with a polished VynkCard your network can save and revisit anytime.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "best-digital-business-card-for-professionals",
    title: "Best Digital Business Card for Professionals: What to Look For",
    metaTitle: "Best Digital Business Card for Professionals | VynkCard",
    metaDescription:
      "Compare the features that make a digital business card useful for professionals, from QR sharing to branding and contact saving.",
    primaryKeyword: "best digital business card for professionals",
    secondaryKeywords: [
      "smart business card",
      "digital contact card",
      "professional digital identity",
    ],
    longTailKeywords: ["best digital business card features", "professional smart business card"],
    searchIntent: "Commercial investigation",
    targetAudience: "Professionals ready to choose a digital card solution",
    category: "Business Identity",
    minutes: 6,
    excerpt:
      "The best digital business card is not just a profile link. It should make you easier to trust, save, contact and remember.",
    date: "2026-09-18",
    image: "/blog/best-digital-business-card-professionals-photo.png",
    imageAlt: "Professional reviewing a smart business card profile on a laptop and phone",
    blocks: [
      {
        type: "p",
        text: "When someone searches for the best digital business card for professionals, they are usually past curiosity. They want to know what separates a serious business tool from a template link page.",
      },
      {
        type: "p",
        text: "The answer is not one flashy feature. A strong smart business card combines brand presentation, fast contact saving, reliable QR sharing and a clean mobile experience that helps a new connection take the next step.",
      },
      { type: "h2", text: "Start with trust signals" },
      {
        type: "ul",
        items: [
          "A professional photo or logo that matches your public profiles.",
          "A clear role, business name and short positioning line.",
          "Consistent brand colours instead of random template styling.",
          "Accurate links that open correctly on mobile devices.",
        ],
      },
      { type: "h2", text: "Look for practical sharing features" },
      {
        type: "p",
        text: "A digital card should be easy to share in every setting: a QR code during a meeting, a link in WhatsApp, a profile URL in an email signature, and a save-contact button after someone opens it.",
      },
      {
        type: "tip",
        text: "If a card looks good but makes the visitor copy your number manually, it is only half digital. The best version turns attention into a saved contact.",
      },
      { type: "h2", text: "Choose clarity over clutter" },
      {
        type: "p",
        text: "Professionals often want to add every link they own. That can weaken the page. The best digital contact card prioritizes the channels a prospect actually needs: call, WhatsApp, email, website, location, services and one or two proof points.",
      },
      { type: "h2", text: "Why done-for-you design matters" },
      {
        type: "p",
        text: "A card reflects your professional digital identity. When the design is consistent, the copy is clear and the actions are tested, you can share it confidently without explaining how it works.",
      },
      {
        type: "cta",
        title: "Get a professional card without template work",
        desc: "VynkCard designs and publishes a premium digital business card around your brand and contact goals.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-visiting-card-small-business",
    title: "Digital Visiting Card for Small Business: A Practical Growth Tool",
    metaTitle: "Digital Visiting Card for Small Business | VynkCard",
    metaDescription:
      "See how a digital visiting card helps small businesses share contacts, services, WhatsApp links and location in one simple profile.",
    primaryKeyword: "digital visiting card for small business",
    secondaryKeywords: [
      "digital business card for small business",
      "small business branding",
      "online visiting card",
    ],
    longTailKeywords: [
      "digital visiting card for business owners",
      "online visiting card for small business",
    ],
    searchIntent: "Problem solving",
    targetAudience: "Small business owners who rely on local leads and referrals",
    category: "Small Business",
    minutes: 6,
    excerpt:
      "For a small business, a digital visiting card can act like a compact website, contact page and referral tool in one shareable link.",
    date: "2026-09-07",
    image: "/blog/digital-visiting-card-small-business-photo.png",
    imageAlt: "Small business owner sharing a digital visiting card with a customer",
    blocks: [
      {
        type: "p",
        text: "Small businesses grow through trust, repeat contact and fast follow-up. A digital visiting card supports all three by giving customers one place to find your phone number, WhatsApp, location, services, social links and brand story.",
      },
      {
        type: "p",
        text: "Unlike a printed visiting card, an online card can be shared after a call, placed on packaging, added to invoices and updated whenever your offer changes.",
      },
      { type: "h2", text: "What small businesses should include" },
      {
        type: "ul",
        items: [
          "Business name, owner name and category so people know exactly who they saved.",
          "WhatsApp, phone, email and map directions for quick local action.",
          "Core services or products written in customer language.",
          "Website, Instagram or catalogue links when they help people evaluate the business.",
          "A QR code for counters, flyers, receipts and delivery packaging.",
        ],
      },
      { type: "h2", text: "Where to use the QR card" },
      {
        type: "p",
        text: "A QR business card is especially useful in local business settings. Put it near the billing desk, on a table stand, on appointment cards, on product labels or in a WhatsApp Business greeting message. Every placement should invite a simple action: scan to save, scan to order, or scan to contact.",
      },
      { type: "h2", text: "How it improves referrals" },
      {
        type: "p",
        text: "When customers recommend you, they can forward your digital card instead of typing your number or sending a screenshot. The referral arrives as a polished brand page with contact actions already built in.",
      },
      {
        type: "cta",
        title: "Make your small business easier to save",
        desc: "VynkCard gives your customers one clean link for your services, location and contact actions.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "qr-business-card-networking",
    title: "QR Business Card: How One Scan Makes Networking Faster",
    metaTitle: "QR Business Card for Faster Networking | VynkCard",
    metaDescription:
      "Learn how a QR business card works, where to use it, and how it turns meetings, events and print materials into saved contacts.",
    primaryKeyword: "QR business card",
    secondaryKeywords: ["business QR code", "QR networking", "digital business card with QR code"],
    longTailKeywords: ["digital business card with QR code", "how QR business cards work"],
    searchIntent: "Informational",
    targetAudience: "Professionals who meet leads in person",
    category: "QR Networking",
    minutes: 5,
    excerpt:
      "A QR business card removes typing, searching and paper clutter from networking by opening your digital card in one scan.",
    date: "2026-08-27",
    image: "/blog/qr-business-card-networking-photo.png",
    imageAlt: "Smartphone scanning a QR business card during a networking meeting",
    blocks: [
      {
        type: "p",
        text: "A QR business card connects the physical moment of meeting someone with the digital action of saving their details. The person scans your code, opens your card and gets the correct contact information without typing a number or searching your name.",
      },
      { type: "h2", text: "How a QR business card works" },
      {
        type: "ol",
        items: [
          "Your digital business card gets a unique URL.",
          "That URL is turned into a scannable QR code.",
          "You place the code on your phone, print card, standee, brochure or email signature.",
          "A new contact scans it and opens your live card instantly.",
        ],
      },
      { type: "h2", text: "Where QR cards perform best" },
      {
        type: "ul",
        items: [
          "Business meetings where the contact exchange happens at the end.",
          "Trade shows where visitors move quickly between booths.",
          "Real estate site visits where clients need your card later.",
          "Clinics, salons and service counters where repeat contact matters.",
        ],
      },
      {
        type: "tip",
        text: "Add a short caption near the code. A simple line like 'Scan to save my card' improves clarity more than a decorative QR placement.",
      },
      { type: "h2", text: "Make the landing page worth the scan" },
      {
        type: "p",
        text: "The QR code is only the doorway. The page it opens should be mobile friendly, quick to understand and complete enough to make the scan useful. A VynkCard gives the visitor your identity, contact buttons, social proof and save-contact action on one focused page.",
      },
      {
        type: "cta",
        title: "Turn scans into saved contacts",
        desc: "Create a VynkCard with a QR code that works across meetings, print and WhatsApp sharing.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-real-estate",
    title: "Digital Business Cards for Real Estate Professionals",
    metaTitle: "Digital Business Card for Real Estate Agents | VynkCard",
    metaDescription:
      "Discover how real estate agents can use digital business cards for site visits, WhatsApp follow-up, listings and client referrals.",
    primaryKeyword: "digital business card for real estate agents",
    secondaryKeywords: [
      "real estate networking",
      "digital contact card",
      "WhatsApp business networking",
    ],
    longTailKeywords: [
      "digital business card for property consultants",
      "real estate agent digital visiting card",
    ],
    searchIntent: "Industry use case",
    targetAudience: "Real estate agents, brokers and property consultants",
    category: "Sales & Networking",
    minutes: 6,
    excerpt:
      "Real estate networking is fast, local and referral-driven. A digital card helps agents stay memorable after every site visit.",
    date: "2026-08-17",
    image: "/blog/digital-business-card-real-estate-photo.png",
    imageAlt: "Real estate professional sharing a digital business card at a property visit",
    blocks: [
      {
        type: "p",
        text: "Real estate professionals meet prospects everywhere: site visits, society events, broker meetings, open houses and WhatsApp referrals. A printed card often disappears after the visit. A digital business card stays useful because it can carry contact actions, listings, location links and your professional identity in one shareable profile.",
      },
      { type: "h2", text: "What real estate agents should highlight" },
      {
        type: "ul",
        items: [
          "Name, agency, city and property specialization.",
          "WhatsApp and phone buttons for fast enquiry handling.",
          "Current listings, project links or a portfolio of property categories.",
          "Google Maps office location or key service areas.",
          "A professional photo that makes referrals feel personal.",
        ],
      },
      { type: "h2", text: "Use it during site visits" },
      {
        type: "p",
        text: "At the end of a site visit, ask the client to scan your QR card or open the link you send on WhatsApp. The goal is not just to impress them; it is to make sure your number, name and property context survive after they compare options.",
      },
      { type: "h2", text: "Make referrals easier" },
      {
        type: "p",
        text: "A satisfied buyer can forward your digital card to a friend with one message. That forwarded card should clearly show what kind of properties you handle and how quickly someone can contact you.",
      },
      {
        type: "cta",
        title: "Carry your real estate identity in one link",
        desc: "Use VynkCard to share listings, contact actions and your professional profile after every property conversation.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-doctors",
    title: "Digital Business Cards for Doctors and Healthcare Professionals",
    metaTitle: "Digital Business Card for Doctors | VynkCard",
    metaDescription:
      "Learn how doctors and healthcare professionals can use a digital business card for clinic details, appointments and patient contact.",
    primaryKeyword: "digital business card for doctors",
    secondaryKeywords: [
      "healthcare digital visiting card",
      "clinic contact card",
      "professional digital identity",
    ],
    longTailKeywords: ["digital visiting card for doctors", "clinic digital contact card"],
    searchIntent: "Industry use case",
    targetAudience: "Doctors, clinics and healthcare professionals",
    category: "Business Identity",
    minutes: 6,
    excerpt:
      "A healthcare digital card helps patients save clinic details, appointment links and trusted contact information without confusion.",
    date: "2026-08-05",
    image: "/blog/digital-business-card-doctors-photo.png",
    imageAlt: "Doctor reviewing a clinic digital business card on a tablet",
    blocks: [
      {
        type: "p",
        text: "For doctors and healthcare professionals, contact clarity matters. Patients need the right clinic address, appointment process, phone number, hours and directions. A digital business card keeps that information organized and easy to save.",
      },
      { type: "h2", text: "What a healthcare card should include" },
      {
        type: "ul",
        items: [
          "Doctor name, qualification, specialty and clinic name.",
          "Clinic phone, appointment link, WhatsApp or reception contact where appropriate.",
          "Clinic address, map directions and consultation hours.",
          "Website, profile page or verified professional links.",
          "Clear disclaimers where the card is for contact and appointment information only.",
        ],
      },
      { type: "h2", text: "Where patients can find it" },
      {
        type: "p",
        text: "A clinic can place the QR card at reception, on appointment slips, in WhatsApp reminders or on printed signage. The patient scans once and saves accurate clinic details instead of searching old messages later.",
      },
      { type: "h2", text: "Keep it professional and simple" },
      {
        type: "p",
        text: "Healthcare cards should avoid clutter. The priority is trust, clarity and direct contact actions. A polished digital identity supports the practice without turning the card into a medical advice page.",
      },
      {
        type: "cta",
        title: "Make clinic contact details easier to save",
        desc: "VynkCard can present your professional healthcare identity with clean appointment and contact actions.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-card-for-freelancers",
    title: "Digital Business Cards for Freelancers: Win Better First Impressions",
    metaTitle: "Digital Business Card for Freelancers | VynkCard",
    metaDescription:
      "Freelancers can use a digital business card to share services, portfolios, contact links and a stronger personal brand in one page.",
    primaryKeyword: "digital business card for freelancers",
    secondaryKeywords: ["personal branding", "portfolio link", "online business card"],
    longTailKeywords: [
      "digital business card for freelance professionals",
      "online business card for portfolio",
    ],
    searchIntent: "Problem solving",
    targetAudience: "Freelancers, creators and independent consultants",
    category: "Personal Branding",
    minutes: 6,
    excerpt:
      "A freelancer's digital card should quickly answer what you do, where to see your work and how a client can start a conversation.",
    date: "2026-07-24",
    image: "/blog/digital-business-card-freelancers-photo.png",
    imageAlt: "Freelancer workspace with a digital business card and portfolio preview",
    blocks: [
      {
        type: "p",
        text: "Freelancers do not always get a long introduction. Often the first impression is a forwarded WhatsApp link, a LinkedIn message or a quick meeting. A digital business card gives that moment structure.",
      },
      { type: "h2", text: "Lead with a specific offer" },
      {
        type: "p",
        text: "A freelancer card should not say everything you could possibly do. It should make your strongest service easy to understand. A designer, writer, developer, photographer or consultant can use the first screen to state the outcome clients hire them for.",
      },
      { type: "h2", text: "Add proof without clutter" },
      {
        type: "ul",
        items: [
          "Portfolio or website link with your strongest examples.",
          "LinkedIn or Instagram profile when it supports your work.",
          "A short service list written for buyers, not peers.",
          "Call, WhatsApp and email actions for quick enquiries.",
        ],
      },
      {
        type: "tip",
        text: "Your card should make a referral sender look good. If someone forwards it, the receiver should understand your value without a second explanation.",
      },
      { type: "h2", text: "Use it everywhere clients meet you" },
      {
        type: "p",
        text: "Add the card to proposals, email signatures, social bios and WhatsApp follow-up messages. Repeated exposure builds a consistent personal brand and keeps your contact details easy to find.",
      },
      {
        type: "cta",
        title: "Turn your freelance profile into a shareable card",
        desc: "VynkCard helps independent professionals present services, proof and contact actions in one polished page.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "paperless-business-cards",
    title: "Paperless Business Cards: A Smarter Way to Network Sustainably",
    metaTitle: "Paperless Business Cards for Modern Networking | VynkCard",
    metaDescription:
      "Explore how paperless business cards reduce waste, simplify updates and make contact sharing easier for modern professionals.",
    primaryKeyword: "paperless business cards",
    secondaryKeywords: [
      "digital business cards",
      "paperless networking",
      "modern business networking",
    ],
    longTailKeywords: [
      "paperless business card for professionals",
      "eco friendly digital business card",
    ],
    searchIntent: "Informational",
    targetAudience: "Professionals and businesses reducing print dependency",
    category: "Digital Transformation",
    minutes: 5,
    excerpt:
      "Paperless business cards reduce reprints and make networking easier by keeping every shared contact profile live and updateable.",
    date: "2026-07-15",
    image: "/blog/paperless-business-cards-photo.png",
    imageAlt: "Paperless business card shown as a mobile profile beside recycled paper cards",
    blocks: [
      {
        type: "p",
        text: "Paperless business cards are not just a sustainability statement. They solve a practical business problem: printed cards become outdated, get lost and rarely show what a person or company can actually offer.",
      },
      { type: "h2", text: "Why paperless networking works" },
      {
        type: "ul",
        items: [
          "No reprints when your phone number, role or website changes.",
          "No manual typing for the person receiving your details.",
          "One QR code can be used across events, packaging, counters and brochures.",
          "A single digital profile can carry more useful context than a small card.",
        ],
      },
      { type: "h2", text: "Sustainability without losing professionalism" },
      {
        type: "p",
        text: "Some professionals worry that replacing paper will make their brand feel less premium. The opposite can be true when the digital card is well designed. A polished mobile card, QR code and save-contact flow can feel more considered than another printed rectangle.",
      },
      { type: "h2", text: "The hybrid option" },
      {
        type: "p",
        text: "You can still keep a small print card for formal situations and place your VynkCard QR code on it. That way the paper becomes a doorway to the live profile, not the entire identity.",
      },
      {
        type: "cta",
        title: "Move your networking beyond paper",
        desc: "Create a VynkCard and share a paperless business identity that stays current after every meeting.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "why-digital-business-cards-are-replacing-traditional-business-cards",
    title: "Why Digital Business Cards Are Replacing Traditional Business Cards",
    category: "Digital Networking",
    minutes: 6,
    excerpt:
      "Traditional business cards are limited by paper, storage and outdated information. Digital business cards give professionals a smarter way to share their identity, stay connected and keep their information accessible from anywhere.",
    date: "2026-07-08",
    image: "/blog/digital-business-cards-future.png",
    imageAlt: "Digital business card for professional networking",
    blocks: [
      {
        type: "p",
        text: "Walk into any meeting today and you will still see the same ritual: the polite exchange of laminated rectangles, the shuffle to find a spare card, and the quiet promise to \u201cbe in touch.\u201d Yet a growing number of meetings end differently — one person taps their phone and shares a smart link that carries their name, company, services, website and every contact channel in a single tap.",
      },
      {
        type: "p",
        text: "That shift is not a trend chasing novelty. It is a response to how people actually collect, store and use contact information in 2026. Paper cards get lost, forgotten in pockets, or degrade into typos waiting to be typed into a phone. A digital business card keeps your identity live, accurate and instantly shareable — the reasons are simple, practical and increasingly hard to argue with.",
      },
      {
        type: "h2",
        text: "Paper cards lose value the moment they are printed",
      },
      {
        type: "p",
        text: "A printed card captures a single moment in time: your role, your number, your old email address. The moment anything changes — a phone number, a job title, a service offering — every card you ever printed becomes outdated. Professionals typically reorder cards once or twice a year, and each reorder means throwing away a box of something that no longer represents who you are.",
      },
      {
        type: "p",
        text: "With a digital card there is nothing to reprint. You update your details and the change goes live instantly, everywhere the card has been shared. Every scan, every tap, every link shows the most current version of you.",
      },
      {
        type: "h2",
        text: "Sharing should take seconds, not fumbling",
      },
      {
        type: "p",
        text: "The second a conversation ends, most business cards are either scooped up with the coffee receipts or actively forgotten. Even when someone keeps your card, your contact details still need to be manually typed into a phone — where typos and abandoned attempts live in the dozens.",
      },
      {
        type: "p",
        text: "A digital card collapses the whole process into one action:",
      },
      {
        type: "ul",
        items: [
          "Tap a link, scan a QR code, or share the card to WhatsApp in under five seconds.",
          "The contact can save you to their phone with one additional tap.",
          "Everything — phone, email, WhatsApp, website, social profiles, location — lives in one place.",
        ],
      },
      {
        type: "h2",
        text: "One link replaces a stack of materials",
      },
      {
        type: "p",
        text: "Traditional cards often try to say too much in too little space: services crammed around a logo, a slogan, a website address. Digital cards have no such limitation. One identity can include contact information, services, products, a portfolio, links to booking and reviews, maps — all navigable, all styled around your brand.",
      },
      {
        type: "tip",
        text: "Every time you hand over a physical card, ask yourself what else that person could have learned about you in the same ten seconds. With a digital card, the answer is usually: everything.",
      },
      {
        type: "h2",
        text: "Better connections, zero pressure",
      },
      {
        type: "p",
        text: "Even the classic \u201ccard exchange\u201d comes with pressure — is my card thick enough? Is the finish glossy enough? Digital removes the guesswork. A QR scan feels modern, minimal and intentional. And for the professional who cares about closing, the follow-up stays in their control: when someone scans your card, you remain one tap away whether they reach out today or next month.",
      },
      {
        type: "h2",
        text: "The direction is clear",
      },
      {
        type: "p",
        text: "Smartphones, QR screens and contactless networking are table stakes now. Paper cards will always have their charm — but professionals are realising the card that updates itself, stays reachable, and can be shared in one tap is the one that actually gets people connected.",
      },
      {
        type: "cta",
        title: "Stop printing. Start sharing.",
        desc: "Get your own smart digital business card — designed, published and managed for you by the VynkCard studio.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "how-to-create-professional-digital-business-card",
    title: "How to Create a Professional Digital Business Card That Gets Remembered",
    category: "Personal Branding",
    minutes: 5,
    excerpt:
      "Your digital business card is more than contact information. It is a compact representation of your professional identity, brand and first impression.",
    date: "2026-06-24",
    image: "/blog/how-to-create-professional-digital-business-card.svg",
    blocks: [
      {
        type: "p",
        text: "A digital business card is a five-second pitch. When someone opens your link, the first thing they see — the layout, the colours, the photo, the words — decides whether they save you or silently scroll away. Good digital cards are not decorated templates; they are deliberately designed around one goal: being remembered for the right reasons.",
      },
      {
        type: "h2",
        text: "Lead with a real, professional presence",
      },
      {
        type: "p",
        text: "The first thing people notice is your face and name. A blurry selfie or an empty avatar does the opposite of building trust. Use a clean, well-lit, recent photo — face visible, neutral background, professional attire. It does not need to be a studio shoot; it needs to look intentional.",
      },
      {
        type: "ul",
        items: [
          "One strong headshot — look at the camera, in a well-lit room.",
          "Your name exactly as it appears everywhere else — consistent with LinkedIn, email signature and print.",
          "A clear designation and company, not a creative riddle about what you do.",
        ],
      },
      {
        type: "h2",
        text: "Design your card like a mini brand page",
      },
      {
        type: "p",
        text: "Your company colours, logo and a consistent font personality instantly communicate maturity. A freelancer who sends a cluttered, mismatched card spends the next conversation explaining their brand. One that mirrors the brand palette, clean spacing and modern styling has already answered most questions before the words begin.",
      },
      {
        type: "tip",
        text: "Consistency wins over flash. If your website, LinkedIn and card all feel like they belong to one brand, you will be remembered as thorough, honest and put together — three adjectives customers love.",
      },
      {
        type: "h2",
        text: "Structure the card for real decisions",
      },
      {
        type: "p",
        text: "People rarely read a card; they scan it. So the information should be ordered by what they do with it:",
      },
      {
        type: "ol",
        items: [
          "Who you are — name, designation, company.",
          "How to reach you — phone, WhatsApp, email, website.",
          "Where to find more — social profiles, services, location.",
          "What to do next — save contact, scan the QR, book a call.",
        ],
      },
      {
        type: "p",
        text: "This ordering matches how people actually interact with a live card, in person or through a screen, making the card feel effortless.",
      },
      {
        type: "h2",
        text: "Keep every contact channel reachable",
      },
      {
        type: "p",
        text: "The most common card mistakes are missing channels and broken links. Before you share, check that your phone number dials with one tap, your email opens with one tap, your website loads, and your social handles actually belong to you. A card with a single dead link is a memory of an awkward moment — not a card that gets remembered for the right reason.",
      },
      {
        type: "cta",
        title: "Let the studio design it for you",
        desc: "The VynkCard studio builds your professional digital card around your brand, and keeps it updated for you.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "qr-codes-for-business-networking",
    title: "QR Codes for Business: How to Turn One Scan Into a Connection",
    category: "QR Networking",
    minutes: 5,
    excerpt:
      "A QR code is an invitation. Ten seconds of sharing your card can later become a meeting, an enquiry, a sale — if the code's placement and the page it opens are right.",
    date: "2026-06-12",
    image: "/blog/qr-codes-engagement.png",
    imageAlt: "QR code on a digital business card being scanned",
    blocks: [
      {
        type: "p",
        text: "QR codes have quietly become the most universal gesture in modern business life: a scan, a vibration-free click, and the phone is already opening your store, your menu, or your card. Yet most business QR codes are treated like decoration — a small square tucked into a corner with nothing guiding the visitor to actually use it.",
      },
      {
        type: "p",
        text: "This article is about turning that single square into a working intake funnel: one scan, one action, and a connection that actually sticks.",
      },
      {
        type: "h2",
        text: "One scan, one clear job",
      },
      {
        type: "p",
        text: "The first rule of powerful QR usage: one code, one purpose. If your code opens a page with twenty scattered options, you have given the visitor a decision to make — and decisions are where attention dies. A business card link should do exactly one thing well: present your complete identity with the contact actions front and centre.",
      },
      {
        type: "tip",
        text: "Attach your QR code to your VynkCard. Wherever you place it — a brochure, a flyer, a product, a table stand — one scan opens the whole professional story of your brand.",
      },
      {
        type: "h2",
        text: "Where QR codes quietly outperform everything",
      },
      {
        type: "ul",
        items: [
          "In-person events: no fumbling for a card, no describing how to find you online.",
          "Trade shows and exhibitions: a stand QR turns every passer-by into a saved contact.",
          "Invoices, receipts and product packaging: every transaction becomes a connection.",
          "Email signatures: every professional message opens a friendly digital introduction.",
        ],
      },
      {
        type: "p",
        text: "The common thread is removing friction. The visitor never has to type, search or remember — the code does the heavy lifting.",
      },
      {
        type: "h2",
        text: "Design the scan experience",
      },
      {
        type: "ol",
        items: [
          "Place the code where scanning feels natural — eye level, on a flat surface, large enough (at least 2\u00d72 cm on print).",
          "Add a short caption under it: \u201cScan to save my card.\u201d",
          "Test with a real phone — phone cameras are pickier than scanners, and a blurry print frustrates everyone.",
          "Keep contrast high: dark code on a light background, no glossy overlays.",
        ],
      },
      {
        type: "p",
        text: "The moment the visitor lands on a mobile experience that matches your brand, the connection solidifies — a contact saved, and a professional impression made.",
      },
      {
        type: "h2",
        text: "Analytics turns scans into signals",
      },
      {
        type: "p",
        text: "When your card lives somewhere digital, scans and opens become measurable. Which regions scan your code? Which services get the most taps? Over time these small interactions reveal what your network actually cares about — and that is exactly the kind of insight no paper card will ever give you.",
      },
      {
        type: "cta",
        title: "Turn every scan into a saved contact",
        desc: "Your VynkCard ships with a print-ready QR pack and a link that keeps working everywhere you place it.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-identity",
    title: "Why Every Professional Should Have a Digital Business Identity",
    category: "Business Identity",
    minutes: 4,
    excerpt:
      "Your digital business identity is the complete, consistent representation of who you are online — and it works even when you are not in the room.",
    date: "2026-05-28",
    image: "/blog/technology-modern-identity.png",
    imageAlt: "Technology supporting modern professional identity",
    blocks: [
      {
        type: "p",
        text: "Consider the last time someone looked you up. Maybe a prospect googled you after a referral, a recruiter opened your LinkedIn on their phone, or a new client found your name on a shared invoice. In every case, your digital footprint did the talking before you got a single question.",
      },
      {
        type: "p",
        text: "A digital business identity is that footprint made intentional: a single, consistent digital presence that lives where people actually look, tells the same story, and stays beautifully updated. Not a separate website you have to maintain — but exactly what professionals search for.",
      },
      {
        type: "h2",
        text: "People search before they reach out",
      },
      {
        type: "p",
        text: "Most purchasing decisions now start with a search. Buyers look for services, check availability and compare the feel of a business before they pick up the phone. If your name leads to a scattered trail — a website, a Facebook page from years ago, an incomplete profile — the trail itself says something about you. A coherent digital identity says: this person is serious, present and easy to reach.",
      },
      {
        type: "ul",
        items: [
          "It works 24/7 — a meeting, a flight, a client looking at 2 AM.",
          "It is a live record — update once, and the change is everywhere.",
          "It stays yours — a shared digital identity is as much yours as your website.",
        ],
      },
      {
        type: "h2",
        text: "One identity, every encounter",
      },
      {
        type: "p",
        text: "A card, a QR code, a link in your email signature — all of them should open the same consistent story. Whatever route people take to you, the experience should feel designed, not random. That coherence is what separates professionals with a digital presence from professionals with a digital identity.",
      },
      {
        type: "tip",
        text: "Rule of thumb: if someone asks \u201cHow do I find you?\u201d, you should have one answer — a single link. That link is your digital business identity.",
      },
      {
        type: "h2",
        text: "Beyond expertise: trust and reach",
      },
      {
        type: "p",
        text: "The professionals who stand out are not always the most skilled — they are the most findable. A complete digital identity connects your name to your contact, your work to your results, and your network to your services. In an era when first impressions happen on a screen, a polished digital identity is no longer a nice advantage — it is the professional baseline.",
      },
      {
        type: "cta",
        title: "Build the identity you deserve",
        desc: "A premium VynkCard gives every professional a designed, always-updated digital identity.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "how-to-share-digital-business-card-on-whatsapp",
    title: "How to Share Your Digital Business Card on WhatsApp",
    category: "Networking",
    minutes: 4,
    excerpt:
      "WhatsApp is where your contacts actually live. Learning to share your digital business card there — link, preview, QR and one-tap contact saving — is one of the fastest networking upgrades you can make today.",
    date: "2026-05-15",
    image: "/blog/how-to-share-digital-business-card-on-whatsapp.svg",
    blocks: [
      {
        type: "p",
        text: "If you are in business in India — or anywhere across Asia, Africa or Latin America — WhatsApp is home. But most people still share contact details on WhatsApp the hard way: typing a number, hoping it is saved correctly, and later searching the thread to remember who it was. A digital business card changes that completely.",
      },
      {
        type: "h2",
        text: "Share the link the right way",
      },
      {
        type: "p",
        text: "Open your VynkCard and copy your card link. In WhatsApp, paste the link into the chat with a one-line lead — \u201cNice meeting you, here is my card\u201d — and press send. It takes three seconds, and now the receiver has your complete identity, not just a number typed from memory.",
      },
      {
        type: "tip",
        text: "Add your VynkCard link to your WhatsApp Business profile — the link field or the About section. Every conversation then starts from a card already in hand.",
      },
      {
        type: "h2",
        text: "The preview that does your selling",
      },
      {
        type: "p",
        text: "WhatsApp automatically displays a link preview when you share your card link — the thumbnail, title and description of your identity. Make that preview work for you: it should show your name, your company and your positioning. A well-set preview transforms a simple chat message into a mini brand moment.",
      },
      {
        type: "h2",
        text: "QR sharing when you are face to face",
      },
      {
        type: "p",
        text: "In person, a chat message is awkward — a queue, a handshake, a meeting table. Your card's QR code fixes that: the other person points their camera, scans, and the card opens on their screen. No names to type, no numbers lost, the contact saved in seconds. The same works on a coffee table, a meeting room wall or a printed deck.",
      },
      {
        type: "h2",
        text: "Make it easy to save and keep",
      },
      {
        type: "ul",
        items: [
          "Always pair a link or QR share with a natural follow-up line — the conversation that follows seals the connection.",
          "Make the save-contact action obvious — people can keep your identity for later.",
          "Follow up within a day in the personal thread — a saved contact is worth a thousand paper cards.",
        ],
      },
      {
        type: "cta",
        title: "Share a card you are proud to send",
        desc: "Create your VynkCard and you will be one link away from every WhatsApp conversation you ever have.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-cards-for-sales-teams",
    title: "Digital Business Cards for Sales Teams: A Smarter Way to Share Contacts",
    category: "Business Growth",
    minutes: 6,
    excerpt:
      "Sales professionals live and die by follow-up. A digital business card turns a badge, a booth, a cold meeting into a warm connection that can be measured, managed and reactivated.",
    date: "2026-04-30",
    image: "/blog/business-growth.png",
    imageAlt: "Business growth analytics and digital business strategy",
    blocks: [
      {
        type: "p",
        text: "A sales team's real asset is not the product deck — it is what happens after the conversation: the follow-up, the message that finds its mark, the connection that becomes a deal. Paper business cards decay exactly at this point. They go into a bag, get lost in follow-up, and a sale that was almost closed quietly dies.",
      },
      {
        type: "h2",
        text: "From paper stacks to pipelines",
      },
      {
        type: "p",
        text: "Give each salesperson a digital card that captures their identity: what they do, what they provide, their booking link, their first-message template — a live profile instead of a dead rectangle. The entire sales stack stays one step away from every connection.",
      },
      {
        type: "ul",
        items: [
          "Team-level refreshes: update an email, a title, a service — and the whole team is updated automatically.",
          "One trade-show presence: dozens of digital cards replacing boxes of outdated print.",
          "Sales-specific storefronts: services, case studies and testimonials right on the card.",
        ],
      },
      {
        type: "h2",
        text: "The card at every touchpoint",
      },
      {
        type: "p",
        text: "At conferences, on sales visits and in unplanned meetings, the QR code becomes the silent salesperson. What used to be a mutual exchange of laminated paper becomes a mutual save — the connection lives on their phone, not in a pile.",
      },
      {
        type: "tip",
        text: "Print your QR on the back of every physical asset — brochures, folders, invoices. Every paper touchpoint becomes a digital connection point.",
      },
      {
        type: "h2",
        text: "Analytics: the team's secret weapon",
      },
      {
        type: "p",
        text: "When each digital card includes simple analytics, managers gain something real: which deals performed, which regions engaged, which services drew the most taps. Sales teams can run experiments — different CTAs, different placements — and measure them silently. Instead of guessing, the numbers decide.",
      },
      {
        type: "h2",
        text: "Closing the loop",
      },
      {
        type: "p",
        text: "The strongest case for digital cards in sales is that they close the loop paper opens: meeting, scan, save, follow up, convert. Every step leaks less, and every card that reaches a prospect keeps the connection warm longer. Do not slow your team with paper — ship them digital.",
      },
      {
        type: "cta",
        title: "Give your team a card that sells",
        desc: "VynkCard designs and publishes cards for your entire sales team — consistent, updated and measurable.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-cards-small-business-professional",
    title: "How Digital Business Cards Help Small Businesses Look More Professional",
    category: "Small Business",
    minutes: 5,
    excerpt:
      "Small businesses win with trust, and trust is built in small moments. A digital card gives a one-person shop the presence of a brand twice its size.",
    date: "2026-04-20",
    image: "/blog/digital-marketing-tool.png",
    imageAlt: "Digital business cards as a modern marketing tool",
    blocks: [
      {
        type: "p",
        text: "A small business does not need to imitate big-brand marketing machines — it needs to appear professional in the small moments: delivering an invoice, meeting a supplier, meeting a potential client across a coffee table. Those moments build the impression of a business that is serious about its work.",
      },
      {
        type: "p",
        text: "A photocopied, outdated or low-quality print card quietly weakens that impression. A digital card removes all improvisation.",
      },
      {
        type: "h2",
        text: "The professional presentation, without the big-brand budget",
      },
      {
        type: "ul",
        items: [
          "No print costs and no order minimums. A digital card costs a fraction of a print run.",
          "Update when your services change — you never throw away a stack of anything.",
          "A consistent presence: website, WhatsApp handle, Instagram, maps — one link for all of it.",
        ],
      },
      {
        type: "p",
        text: "Combined with a clean logo and consistent colours, it makes a small stand look like a larger enterprise, because the system behind it is identical to what successful businesses use.",
      },
      {
        type: "h2",
        text: "WhatsApp as the local superpower",
      },
      {
        type: "p",
        text: "In much of the world, small business happens on WhatsApp. A digital card with contact actions — message, call, save, directions — means a potential client can go from \u201cwho is this?\u201d to booking in under ten seconds. For a small team where the owner handles all communication, that compression of attention is the differentiator.",
      },
      {
        type: "tip",
        text: "Place your QR code on receipts and packaging. Every product you deliver becomes a reminder channel — \u201cscan this if you ever need me again.\u201d That is a growth strategy worth a ream of paper cards.",
      },
      {
        type: "h2",
        text: "Trust is built in signals",
      },
      {
        type: "p",
        text: "Small businesses win or lose on trust. A consistent professional digital identity — one face, complete channels, honest services — signals competence in the moments that matter. Compared to a random stack of flyers, a memorable digital card says: I am real, I am professional, and I am one tap away.",
      },
      {
        type: "cta",
        title: "Look bigger, act faster",
        desc: "From a catering startup to a local gym — VynkCard designs a professional digital identity for small businesses like yours.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "future-of-networking-is-digital",
    title: "The Future of Networking Is Digital",
    category: "Digital Transformation",
    minutes: 5,
    excerpt:
      "Networking is moving from exchanging paper cards to exchanging digital identities — systems that are sustainable, measurable and always on.",
    date: "2026-04-10",
    image: "/blog/networking-digital-age.png",
    imageAlt: "Digital networking and smart business connections",
    blocks: [
      {
        type: "p",
        text: "Networking has always been about one thing: turning a shared moment into a lasting connection. The rituals around it — the card, the conference badge, the after-party follow-up — have changed repeatedly. The next shift is already here: from collecting contacts to staying connected continuously, through a shared digital identity.",
      },
      {
        type: "h2",
        text: "From exchange to ecosystem",
      },
      {
        type: "p",
        text: "The paper card exchanged a moment. Digital networking connects continuously: a card you scan becomes a saved contact, a lead gained later gets context, follow-up lands at the right moment, and no one has to rediscover you. The identity you present is no longer the tiny information you met with — it is your whole professional reality, updated live.",
      },
      {
        type: "ul",
        items: [
          "Every meeting becomes a link, and a link always carries context.",
          "Every card becomes a platform, not a file.",
          "Every scan produces a signal — a memory, a lead, a reason to follow up.",
        ],
      },
      {
        type: "h2",
        text: "The tangible difference",
      },
      {
        type: "p",
        text: "Paper cards consume trees, shipping and lost connections. Digital reality is not just the ecological echo — it is the professional shift. A digital identity does not merely substitute the paper card; it outperforms it in every exchange: live, multimedia, measurable.",
      },
      {
        type: "h2",
        text: "What your network will expect tomorrow",
      },
      {
        type: "ol",
        items: [
          "A live digital identity — your name, work and ways to connect, always current.",
          "QR scanning and tap-sharing at conferences, trade shows and meetings.",
          "Measured connections: how many scans, how many saves, how many reopens.",
        ],
      },
      {
        type: "tip",
        text: "The professionals adopting digital networking now are not ahead of the trend — they are the trend every network will follow.",
      },
      {
        type: "cta",
        title: "The future is one consistent identity",
        desc: "Join the network that works without paper — build your VynkCard today.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "what-to-include-digital-business-card",
    title: "What Should You Include on a Digital Business Card?",
    category: "Digital Identity",
    minutes: 4,
    excerpt:
      "The best digital cards are stripped down to essentials — everything the person actually needs on a single screen, and nothing they will have to search for.",
    date: "2026-03-18",
    image: "/blog/features-tips.png",
    imageAlt: "Digital business card features and professional profile",
    blocks: [
      {
        type: "p",
        text: "A digital business card is a design question disguised as a data question: what fills the limited attention of the person you want to connect with. Too little, and they click away. Too much, and they drown in options. The goal: everything reachable, nothing irrelevant.",
      },
      {
        type: "h2",
        text: "The core you always need",
      },
      {
        type: "ul",
        items: [
          "Name — the base of every interaction.",
          "Designation — your clear professional identity.",
          "Company — or the trusted message behind you if you are independent.",
          "Phone — a tappable number.",
          "WhatsApp — the modern default place to talk.",
          "Email — the channel you honour for professional follow-up.",
          "Website — your official story.",
        ],
      },
      {
        type: "h2",
        text: "The channels where people actually meet you",
      },
      {
        type: "ul",
        items: [
          "Social profiles: Instagram, LinkedIn, X — formatted consistently.",
          "Services and products: what you do and offer, easy to scan.",
          "Location: for local businesses, a map link, not an address string.",
        ],
      },
      {
        type: "tip",
        text: "Every item must be functional. If it cannot be tapped into an action, do not include it. The highest-quality card is the one where everything actually works.",
      },
      {
        type: "h2",
        text: "The components that make the card smart",
      },
      {
        type: "ul",
        items: [
          "QR code — a printable proof you can share and scan anywhere.",
          "Save contact — one tap to add the person to their phone book.",
        ],
      },
      {
        type: "p",
        text: "\u201cSave contact\u201d is often what makes digital identity click: instead of asking someone to keep a link, they get a real, typed contact in their phone. That is the difference between a nice profile and a working connection.",
      },
      {
        type: "h2",
        text: "And that is everything you need",
      },
      {
        type: "p",
        text: "Resist the urge to fill every row. A perfect digital card is deliberate: a visitor should be able to read it in under three seconds and say, \u201cI know who this is, what they can do, and how to reach them.\u201d That is the whole goal.",
      },
      {
        type: "cta",
        title: "Get help choosing what matters",
        desc: "The VynkCard studio helps you structure your card around what your clients actually use.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "digital-business-cards-vs-traditional-business-cards",
    title: "Digital Business Cards vs Traditional Business Cards",
    category: "Business Networking",
    minutes: 5,
    excerpt:
      "Paper versus pixel — an honest comparison of cost, usability, scalability and staying power between the two formats, and the answer modern professionals accept.",
    date: "2026-03-05",
    image: "/blog/professional-identity.png",
    imageAlt: "Digital professional identity displayed through a business card",
    blocks: [
      {
        type: "p",
        text: "The question most professionals face today is not whether networking matters — it is whether the printed rectangle still earns its pocket space. Let us set them side by side honestly: the paper crafts and the digital systems, and see which format wins on the factors that matter.",
      },
      {
        type: "h2",
        text: "The reality of the paper card",
      },
      {
        type: "ul",
        items: [
          "Paper — a craft, reproducible and stylish, but at a cost.",
          "Easy to lose — pockets, piles, the floor of the car.",
          "Difficult to update — every change means a reprint.",
          "Limited information — a name, a title, a phone number.",
          "Printing cost — for every revision, every batch.",
        ],
      },
      {
        type: "h2",
        text: "What the digital card brings",
      },
      {
        type: "ul",
        items: [
          "Always accessible — a live link never goes missing.",
          "Easy to update — one change spreads everywhere.",
          "Shareable — WhatsApp, link, tap, QR, in seconds.",
          "Multimedia capable — video, portfolio, booking, social, maps.",
          "QR enabled — one scan replaces hunting for contact details.",
          "Contact saving — one tap into the phone book.",
          "Analytics potential — know who scanned and what they browsed.",
        ],
      },
      {
        type: "h2",
        text: "The scorecard always says the same",
      },
      {
        type: "p",
        text: "Paper remains perfect for a niche: a handcrafted luxury feel on a special occasion. But measure by conversions, currency and scale — digital wins in every column that matters to growth: accessibility, updates, sharing, analytics. The printed card stopped being the professional default the moment phones and QR became universal; the smart majority has already moved.",
      },
      {
        type: "tip",
        text: "You do not have to choose instantly: some professionals keep a small print card for signatures — and put the real work on the digital card that carries their identity, services and follow-through.",
      },
      {
        type: "cta",
        title: "Choose the card the future accepts",
        desc: "Migrate your contacts to a digital identity that never goes out of date.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "how-qr-networking-improves-events-meetings",
    title: "How QR Networking Can Improve Your Events & Business Meetings",
    category: "Networking",
    minutes: 5,
    excerpt:
      "The QR code is an event's silent partner — at conferences, exhibitions, trade shows and sales events, the average card exchange becomes a moment that ends in a saved contact.",
    date: "2026-02-20",
    image: "/blog/how-qr-networking-improves-events-meetings.svg",
    blocks: [
      {
        type: "p",
        text: "The events industry did not break networking — it changed it. Arrival, the badge, the booth, the short window at a conference: everyone's head is full of the same three questions — who should I talk to, what do I offer, how do we connect afterwards? QR networking is one of the rare concrete answers.",
      },
      {
        type: "h2",
        text: "At conferences and exhibitions",
      },
      {
        type: "p",
        text: "A hall full of thousands of people equals thousands of handshakes and hundreds of cards that will never make it into a phone. The fix: one business identity per stand or badge, a QR on the screen, and collections of contacts measured by scans. No cards to lose — every interaction ends in a save.",
      },
      {
        type: "h2",
        text: "In meetings",
      },
      {
        type: "p",
        text: "In a one-to-one meeting the rhythm is talk — the deck, the demo, the agreement. The QR earns its place at the end: the decision maker does not dictate their email from memory — they scan, they have the contact, and your follow-up lands on a real address.",
      },
      {
        type: "tip",
        text: "Always offer the QR before the meeting ends: \u201cScan this — it opens my card. Save it or drop it.\u201d You have bought the connection before the goodbye.",
      },
      {
        type: "h2",
        text: "At trade shows, seminars and sales events",
      },
      {
        type: "ul",
        items: [
          "Trade shows: a QR board turns waiting time at your stand into saved contacts.",
          "Seminars: the final slide carries a scanning card — nobody leaves with a half-written email.",
          "Sales events: one code per campaign lets you measure interest, offers and follow-up.",
        ],
      },
      {
        type: "h2",
        text: "The numbers finish the argument",
      },
      {
        type: "p",
        text: "Digital networking produces metrics: how many scanned, when and where. Next event, you vary the CTA and measure again. Paper networking is a black hole of evidence; QR networking is a measurement you can stop guessing from.",
      },
      {
        type: "cta",
        title: "Put a QR card on your next badge",
        desc: "Your VynkCard includes a ready-to-print QR that performs best at any event.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
  {
    slug: "how-to-build-strong-personal-brand-digital-business-card",
    title: "How to Build a Strong Personal Brand With a Digital Business Card",
    category: "Personal Branding",
    minutes: 6,
    excerpt:
      "Your personal brand is the sum of every impression — and a digital card is its homepage. See how photo, messaging and proof of work turn it into a recognised name.",
    date: "2026-02-02",
    image: "/blog/personal-branding.png",
    imageAlt: "Personal branding with a digital business card",
    blocks: [
      {
        type: "p",
        text: "Words like \u201cpersonal brand\u201d can sound like marketing jargon — until the day two equally qualified professionals compete and the one who gets the call is the one who was remembered and referred. That is not luck; that is a personal brand. And a digital business card is where you publish it.",
      },
      {
        type: "h2",
        text: "The face that opens the brand",
      },
      {
        type: "p",
        text: "Start with a professional photograph. Not a random shot from the last event, but an intentional portrait: clear, warm, professional background, consistent with how you appear on LinkedIn, Zoom and social media. The face they meet on your card is the face they remember as you.",
      },
      {
        type: "h2",
        text: "Consistency in every detail",
      },
      {
        type: "ul",
        items: [
          "The same name order and spelling everywhere — no surprises.",
          "Consistent colours, fonts and style — the card mirrors your profile pages.",
          "The same contact sequence — the story the card tells matches the story they find.",
        ],
      },
      {
        type: "h2",
        text: "Position, prove, then give the toolbox",
      },
      {
        type: "ol",
        items: [
          "Designation and company: positioning over a clever line. Lead with what people buy.",
          "Services: the three to five things you are the professional in, phrased for your customer.",
          "Social profiles: the ones that describe and demonstrate, quality over quantity.",
        ],
      },
      {
        type: "h2",
        text: "The proof that converts",
      },
      {
        type: "ul",
        items: [
          "Website or portfolio: your best work, front and centre.",
          "Testimonials: evidence from people they trust.",
        ],
      },
      {
        type: "tip",
        text: "If you have a portfolio, link to it with a thumbnail, not a list. If you are new, collect two or three positive comments and publish them — starting small is still proof.",
      },
      {
        type: "h2",
        text: "Easy contact equals a smooth conclusion",
      },
      {
        type: "p",
        text: "The brand is useless if the next step is hard. Lead with three channels — call, WhatsApp, email — plus save contact and the QR. Build the brand, then give every visitor a friction-free way to become a relationship.",
      },
      {
        type: "cta",
        title: "Put your brand in a card",
        desc: "Tell us your story once, and the VynkCard studio turns it into a personal brand that returns to you.",
        label: "Create My VynkCard",
        to: "/onboarding",
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getLatestPosts(count = 6): Article[] {
  return [...articles]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count);
}

export function getRelated(current: Article, count = 3): Article[] {
  const sameCat = articles.filter(
    (a) => a.slug !== current.slug && a.category === current.category,
  );
  const others = articles.filter((a) => a.slug !== current.slug && a.category !== current.category);
  return [...sameCat, ...others].slice(0, count);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export function articleText(article: Article): string {
  const parts: string[] = [article.title, article.category, article.excerpt];
  for (const b of article.blocks) {
    if ("text" in b) parts.push(b.text);
    if ("items" in b) parts.push(...b.items);
  }
  return parts.join(" ").toLowerCase();
}

/**
 * Record newsletter interest through the lead intake endpoint.
 */
export async function subscribeToNewsletter(email: string): Promise<boolean> {
  const response = await fetch("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, source: "newsletter" }),
  });
  return response.ok;
}

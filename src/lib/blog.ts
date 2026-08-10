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
  "Networking",
  "Digital Transformation",
  "Small Business",
  "Digital Identity",
  "Business Networking",
] as const;

export const articles: Article[] = [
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
 * Newsletter subscription stub.
 *
 * No newsletter provider is integrated yet, so this deliberately does NOT
 * pretend to send anything. When a provider (e.g. ConvertKit, MailerLite,
 * Brevo/Resend) is connected, implement the call here and return `true` only
 * after a confirmed provider response.
 */
export async function subscribeToNewsletter(_email: string): Promise<boolean> {
  // TODO(integration): replace with a real provider subscribe call.
  return true;
}

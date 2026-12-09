export type SeedVendorDefinition = {
  user: {
    id: string;
    fullName: string;
    state: string;
    city: string;
    email: string;
    phone: string;
  };
  profile: {
    id: string;
    businessName: string;
    logoUrl: string;
    isFeatured: boolean;
    primaryCategory: string;
    segments: string[];
    country: string;
    state: string;
    city: string;
    averageRating: number;
    reviewCount: number;
  };
  listings: Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    category: string;
    priceKobo: number;
    totalQuantity: number;
    pricingUnit: string;
  }>;
};

export type SeedBundleDefinition = {
  id: string;
  vendorProfileId: string;
  title: string;
  description: string;
  priceKobo: number;
  status: "ACTIVE";
  items: Array<{
    id: string;
    listingId: string;
    quantity: number;
  }>;
};

const CORE_SAMPLE_VENDORS: SeedVendorDefinition[] = [
  {
    user: {
      id: "vendor-user-1",
      fullName: "Amaka Okafor",
      state: "Lagos",
      city: "Lekki",
      email: "royal@flamingorentals.test",
      phone: "08030000001",
    },
    profile: {
      id: "vendor-royal-events",
      businessName: "Royal Events & Rentals",
      logoUrl: "/vendors/royal-events.jpg",
      isFeatured: true,
      primaryCategory: "Rentals",
      segments: ["Rentals", "Decor"],
      country: "Nigeria",
      state: "Lagos",
      city: "Lekki",
      averageRating: 4.9,
      reviewCount: 42,
    },
    listings: [
      {
        id: "listing-chiavari-chairs",
        title: "Gold Chiavari Chairs (Set of 10)",
        slug: "gold-chiavari-chairs-set-10",
        description:
          "Elegant gold Chiavari chairs with white cushioned seats, ideal for weddings, receptions, and corporate galas.",
        category: "Rentals",
        priceKobo: 1200000, // ₦12,000
        totalQuantity: 10,
        pricingUnit: "set of 10",
      },
      {
        id: "listing-marquee-tent",
        title: "100-Seater White Canopy Marquee Tent",
        slug: "200-seater-white-marquee-tent",
        description:
          "Weatherproof luxury white marquee tent with professional setup and teardown included.",
        category: "Rentals",
        priceKobo: 2400000, // ₦24,000
        totalQuantity: 4,
        pricingUnit: "event",
      },
      {
        id: "listing-banquet-tables",
        title: "Round Banquet Tables & Linen (Set of 5)",
        slug: "round-banquet-tables-linen-set-5",
        description:
          "60-inch round banquet tables dressed with crisp ivory floor-length tablecloths.",
        category: "Rentals",
        priceKobo: 1100000, // ₦11,000
        totalQuantity: 8,
        pricingUnit: "set of 5",
      },
      {
        id: "listing-red-carpet-walkway",
        title: "VIP Red Carpet Runner & Chrome Stanchions",
        slug: "vip-red-carpet-runner-stanchions",
        description:
          "Plush 15-metre event carpet walkway paired with eight polished chrome stanchions and velvet ropes.",
        category: "Rentals",
        priceKobo: 850000, // ₦8,500
        totalQuantity: 4,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-2",
      fullName: "Tunde Adeyemi",
      state: "Lagos",
      city: "Ikeja",
      email: "tasty@flamingorentals.test",
      phone: "08030000002",
    },
    profile: {
      id: "vendor-tasty-bites",
      businessName: "Tasty Bites Catering",
      logoUrl: "/vendors/tasty-bites.jpg",
      isFeatured: true,
      primaryCategory: "Catering",
      segments: ["Catering"],
      country: "Nigeria",
      state: "Lagos",
      city: "Ikeja",
      averageRating: 4.8,
      reviewCount: 31,
    },
    listings: [
      {
        id: "listing-jollof-buffet",
        title: "Classic Nigerian Buffet Tray (25 Guests)",
        slug: "classic-nigerian-buffet-50",
        description:
          "Smoky party jollof, fried rice, grilled chicken, beef skewers, and chilled zobo served warm in chafing dishes.",
        category: "Catering",
        priceKobo: 2600000, // ₦26,000
        totalQuantity: 6,
        pricingUnit: "package",
      },
      {
        id: "listing-small-chops-station",
        title: "Small Chops & Grill Platter (50 Guests)",
        slug: "live-small-chops-grill-station-100",
        description:
          "Freshly fried puff-puff, samosas, spring rolls, peppered gizzard, and barbecue wings prepared for your guests.",
        category: "Catering",
        priceKobo: 1650000, // ₦16,500
        totalQuantity: 4,
        pricingUnit: "package",
      },
      {
        id: "listing-chilled-drinks-service",
        title: "Chilled Drinks, Zobo & Ice Bar (50 Guests)",
        slug: "chilled-drinks-zobo-ice-bar-100",
        description:
          "Assorted soft drinks, bottled water, freshly brewed pineapple-ginger zobo, coolers, and ice blocks.",
        category: "Catering",
        priceKobo: 950000, // ₦9,500
        totalQuantity: 5,
        pricingUnit: "package",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-3",
      fullName: "Chidi Nwosu",
      state: "Federal Capital Territory",
      city: "Abuja",
      email: "vibetunes@flamingorentals.test",
      phone: "08030000003",
    },
    profile: {
      id: "vendor-vibetunes",
      businessName: "VibeTunes Sound & DJ",
      logoUrl: "/vendors/vibetunes.jpg",
      isFeatured: true,
      primaryCategory: "Sound & DJ",
      segments: ["Sound & DJ", "Entertainment"],
      country: "Nigeria",
      state: "Federal Capital Territory",
      city: "Abuja",
      averageRating: 4.7,
      reviewCount: 19,
    },
    listings: [
      {
        id: "listing-pro-dj-rig",
        title: "Live DJ & Dual-Speaker Sound Setup",
        slug: "live-dj-full-sound-system",
        description:
          "Experienced event DJ with dual speakers, wireless microphones, and mixer console for crisp indoor or garden sound.",
        category: "Sound & DJ",
        priceKobo: 2500000, // ₦25,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
      {
        id: "listing-ambient-uplighting",
        title: "Wireless DMX Ambient Uplighting (8 Lights)",
        slug: "wireless-dmx-ambient-uplighting-16",
        description:
          "Custom colour-matched LED uplighting package to transform reception halls and outdoor tents.",
        category: "Sound & DJ",
        priceKobo: 1100000, // ₦11,000
        totalQuantity: 4,
        pricingUnit: "event",
      },
      {
        id: "listing-cold-sparklers-fog",
        title: "Cold Sparkler Fountains & Fog Machine",
        slug: "cold-sparkler-fountains-cloud-fog",
        description:
          "Indoor-safe synchronised sparkler towers and low-lying dance-floor fog for grand entrances.",
        category: "Sound & DJ",
        priceKobo: 1400000, // ₦14,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-4",
      fullName: "Kemi Balogun",
      state: "Lagos",
      city: "Victoria Island",
      email: "velvetpetal@flamingorentals.test",
      phone: "08030000004",
    },
    profile: {
      id: "vendor-velvet-petal",
      businessName: "Velvet Petal Decor & Styling",
      logoUrl: "/home/hero-detail.jpg",
      isFeatured: true,
      primaryCategory: "Decor",
      segments: ["Decor", "Event Planning"],
      country: "Nigeria",
      state: "Lagos",
      city: "Victoria Island",
      averageRating: 4.9,
      reviewCount: 38,
    },
    listings: [
      {
        id: "listing-luxury-bridal-stage",
        title: "Floral Arch & Sweetheart Table Styling",
        slug: "bespoke-floral-stage-sweetheart-table",
        description:
          "Custom arch backdrop, lush silk and fresh florals, crystal candle holders, and sweetheart table styling.",
        category: "Decor",
        priceKobo: 2800000, // ₦28,000
        totalQuantity: 2,
        pricingUnit: "event",
      },
      {
        id: "listing-floral-centerpieces",
        title: "Rose & Candle Table Centerpieces (Set of 5)",
        slug: "fresh-rose-candle-centerpieces-10",
        description:
          "Tall gold floral stands arranged with seasonal blooms and glass hurricane candles.",
        category: "Decor",
        priceKobo: 1250000, // ₦12,500
        totalQuantity: 5,
        pricingUnit: "set of 5",
      },
      {
        id: "listing-drapery-backdrop",
        title: "Fairy Lights & Chiffon Backdrop Draping",
        slug: "ceiling-fairy-lights-chiffon-draping",
        description:
          "Warm canopy lighting and flowing backdrop drapery tailored to your venue space.",
        category: "Decor",
        priceKobo: 1350000, // ₦13,500
        totalQuantity: 3,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-5",
      fullName: "Femi Adesina",
      state: "Lagos",
      city: "Surulere",
      email: "lenscraft@flamingorentals.test",
      phone: "08030000005",
    },
    profile: {
      id: "vendor-lenscraft",
      businessName: "LensCraft Studios",
      logoUrl: "/home/vendor-cta.jpg",
      isFeatured: true,
      primaryCategory: "Photography & Video",
      segments: ["Photography & Video"],
      country: "Nigeria",
      state: "Lagos",
      city: "Surulere",
      averageRating: 4.9,
      reviewCount: 27,
    },
    listings: [
      {
        id: "listing-full-day-photo-video",
        title: "Event Photography & Highlight Reel (4 Hours)",
        slug: "full-day-event-photo-4k-film",
        description:
          "Lead photographer, highlight video reel, and an edited online gallery delivered within 5 days.",
        category: "Photography & Video",
        priceKobo: 2700000, // ₦27,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
      {
        id: "listing-360-photobooth",
        title: "360° Spinning Photo Booth with Props",
        slug: "360-spinning-photo-booth-props",
        description:
          "Instant slow-motion video booth with studio ring light, custom overlay branding, and on-site attendant.",
        category: "Photography & Video",
        priceKobo: 1600000, // ₦16,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
      {
        id: "listing-hardcover-photobook",
        title: "Luxury 24-Page Linen Event Photobook",
        slug: "luxury-40-page-linen-photobook",
        description:
          "Hand-bound lay-flat keepsake album printed on archival lustre paper with custom embossed cover.",
        category: "Photography & Video",
        priceKobo: 850000, // ₦8,500
        totalQuantity: 10,
        pricingUnit: "album",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-6",
      fullName: "Ngozi Eze",
      state: "Lagos",
      city: "Ikoyi",
      email: "opalatrium@flamingorentals.test",
      phone: "08030000006",
    },
    profile: {
      id: "vendor-opal-atrium",
      businessName: "Opal Atrium & Gardens",
      logoUrl: "/home/hero-venue.jpg",
      isFeatured: true,
      primaryCategory: "Venues",
      segments: ["Venues"],
      country: "Nigeria",
      state: "Lagos",
      city: "Ikoyi",
      averageRating: 4.8,
      reviewCount: 35,
    },
    listings: [
      {
        id: "listing-opal-main-hall",
        title: "Opal Boutique Reception Suite (Half-Day)",
        slug: "opal-grand-ballroom-500",
        description:
          "Air-conditioned reception hall with backup generator power and secure guest parking.",
        category: "Venues",
        priceKobo: 3200000, // ₦32,000
        totalQuantity: 2,
        pricingUnit: "session",
      },
      {
        id: "listing-opal-garden-lawn",
        title: "Waterfront Garden Lawn (Ceremony Slot)",
        slug: "waterfront-garden-lawn-250",
        description:
          "Manicured outdoor garden overlooking the lagoon, suited to ceremonies, cocktails, and sundowners.",
        category: "Venues",
        priceKobo: 1800000, // ₦18,000
        totalQuantity: 2,
        pricingUnit: "session",
      },
      {
        id: "listing-opal-bridal-prep-suite",
        title: "Private VIP Lounge & Extended Power (2 Hours)",
        slug: "private-vip-lounge-extended-power",
        description:
          "Dedicated air-conditioned changing suite with mirror stations, refreshments table, and generator coverage.",
        category: "Venues",
        priceKobo: 900000, // ₦9,000
        totalQuantity: 2,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-7",
      fullName: "Sadiq Bello",
      state: "Federal Capital Territory",
      city: "Abuja",
      email: "savannahgrill@flamingorentals.test",
      phone: "08030000007",
    },
    profile: {
      id: "vendor-savannah-grill",
      businessName: "Savannah Grill & Cocktail Bar",
      logoUrl: "/home/hero-catering.jpg",
      isFeatured: true,
      primaryCategory: "Catering",
      segments: ["Catering"],
      country: "Nigeria",
      state: "Federal Capital Territory",
      city: "Abuja",
      averageRating: 4.7,
      reviewCount: 24,
    },
    listings: [
      {
        id: "listing-abuja-cocktail-bar",
        title: "Craft Mocktails & Mobile Cocktail Bar (50 Guests)",
        slug: "craft-mocktails-mobile-bar-100",
        description:
          "Custom LED mobile bar staffed by two mixologists serving signature cocktails, chapman, and fresh fruit blends.",
        category: "Catering",
        priceKobo: 2100000, // ₦21,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
      {
        id: "listing-suya-platter-service",
        title: "Charcoal Suya & Asun Carving Station",
        slug: "charcoal-suya-asun-carving-station",
        description:
          "Live grill chefs serving spiced beef suya, peppered asun, and roasted plantain for evening receptions.",
        category: "Catering",
        priceKobo: 1650000, // ₦16,500
        totalQuantity: 4,
        pricingUnit: "package",
      },
      {
        id: "listing-dessert-waffle-bar",
        title: "Mini Pancakes, Waffle & Gelato Station",
        slug: "mini-pancakes-waffle-gelato-station",
        description:
          "Live dessert bar with Belgian waffle irons, chocolate fountain, fruit toppings, and artisanal ice cream.",
        category: "Catering",
        priceKobo: 1450000, // ₦14,500
        totalQuantity: 3,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-8",
      fullName: "Bisi Akintola",
      state: "Oyo",
      city: "Ibadan",
      email: "signaturesoiree@flamingorentals.test",
      phone: "08030000008",
    },
    profile: {
      id: "vendor-signature-soiree",
      businessName: "Signature Soirée Planners",
      logoUrl: "/home/hero-detail.jpg",
      isFeatured: true,
      primaryCategory: "Event Planning",
      segments: ["Event Planning", "Decor"],
      country: "Nigeria",
      state: "Oyo",
      city: "Ibadan",
      averageRating: 4.8,
      reviewCount: 22,
    },
    listings: [
      {
        id: "listing-day-of-coordination",
        title: "Day-of Event Coordination (2 Coordinators)",
        slug: "full-day-of-coordination-2",
        description:
          "Timeline management, vendor check-in, guest seating supervision, and seamless run-of-show execution.",
        category: "Event Planning",
        priceKobo: 1950000, // ₦19,500
        totalQuantity: 3,
        pricingUnit: "event",
      },
      {
        id: "listing-end-to-end-planning",
        title: "Event Concept & Vendor Scheduling Pack",
        slug: "complete-end-to-end-event-planning",
        description:
          "Budgeting worksheet, curated vendor matching, floor plan setup, and ceremony cue sheet.",
        category: "Event Planning",
        priceKobo: 2950000, // ₦29,500
        totalQuantity: 3,
        pricingUnit: "project",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-9",
      fullName: "Dapo Ogunleye",
      state: "Lagos",
      city: "Yaba",
      email: "owanbelive@flamingorentals.test",
      phone: "08030000009",
    },
    profile: {
      id: "vendor-owanbe-live",
      businessName: "Owanbe Live Band & MCs",
      logoUrl: "/vendors/vibetunes.jpg",
      isFeatured: false,
      primaryCategory: "Entertainment",
      segments: ["Entertainment", "Sound & DJ"],
      country: "Nigeria",
      state: "Lagos",
      city: "Yaba",
      averageRating: 4.9,
      reviewCount: 29,
    },
    listings: [
      {
        id: "listing-7-piece-live-band",
        title: "Afrobeats & Highlife Acoustic Band (3 Hours)",
        slug: "7-piece-afrobeats-highlife-band",
        description:
          "High-energy live ensemble performing classic highlife, juju, Afrobeats, and contemporary party hits.",
        category: "Entertainment",
        priceKobo: 3200000, // ₦32,000
        totalQuantity: 2,
        pricingUnit: "event",
      },
      {
        id: "listing-bilingual-mc",
        title: "Professional Event Compere / MC",
        slug: "professional-event-compere-mc",
        description:
          "Engaging corporate and wedding host keeping programmes on schedule and guests entertained.",
        category: "Entertainment",
        priceKobo: 1400000, // ₦14,000
        totalQuantity: 2,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-10",
      fullName: "Tariq Briggs",
      state: "Rivers",
      city: "Port Harcourt",
      email: "grandcanopy@flamingorentals.test",
      phone: "08030000010",
    },
    profile: {
      id: "vendor-grand-canopy",
      businessName: "Grand Canopy & Marquee Co.",
      logoUrl: "/vendors/royal-events.jpg",
      isFeatured: true,
      primaryCategory: "Rentals",
      segments: ["Rentals"],
      country: "Nigeria",
      state: "Rivers",
      city: "Port Harcourt",
      averageRating: 4.6,
      reviewCount: 17,
    },
    listings: [
      {
        id: "listing-vip-dome-tent",
        title: "Garden Pagoda Canopy Tent (100 Guests)",
        slug: "clear-span-vip-dome-tent-300",
        description:
          "Heavy-duty pagoda event canopy with white sidewalls and rigging support.",
        category: "Rentals",
        priceKobo: 2800000, // ₦28,000
        totalQuantity: 2,
        pricingUnit: "event",
      },
      {
        id: "listing-cooling-mist-fans",
        title: "Industrial Cooling Mist Fans (Pair)",
        slug: "industrial-cooling-mist-fans-pair",
        description:
          "Quiet outdoor misting fans to keep tented receptions and garden guests cool all afternoon.",
        category: "Rentals",
        priceKobo: 950000, // ₦9,500
        totalQuantity: 6,
        pricingUnit: "day",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-11",
      fullName: "Musa Ibrahim",
      state: "Federal Capital Territory",
      city: "Abuja",
      email: "zumahills@flamingorentals.test",
      phone: "08030000011",
    },
    profile: {
      id: "vendor-zuma-hills",
      businessName: "Zuma Hills Event Centre",
      logoUrl: "/home/hero-venue.jpg",
      isFeatured: false,
      primaryCategory: "Venues",
      segments: ["Venues"],
      country: "Nigeria",
      state: "Federal Capital Territory",
      city: "Abuja",
      averageRating: 4.6,
      reviewCount: 14,
    },
    listings: [
      {
        id: "listing-zuma-conference-hall",
        title: "Executive Meeting & Reception Room (Half-Day)",
        slug: "executive-banquet-conference-hall-350",
        description:
          "Modern multipurpose venue in central Abuja with built-in stage, projector screen, and VIP lounge.",
        category: "Venues",
        priceKobo: 3400000, // ₦34,000
        totalQuantity: 2,
        pricingUnit: "session",
      },
      {
        id: "listing-zuma-projector-kit",
        title: "Hall HD Projector & Podium Kit",
        slug: "zuma-hd-projector-podium-kit",
        description:
          "Bright conference projector, 120-inch retractable screen, and acrylic speaker podium.",
        category: "Venues",
        priceKobo: 850000, // ₦8,500
        totalQuantity: 3,
        pricingUnit: "event",
      },
    ],
  },
  {
    user: {
      id: "vendor-user-12",
      fullName: "Seun Babatunde",
      state: "Lagos",
      city: "Ikeja",
      email: "swiftvalet@flamingorentals.test",
      phone: "08030000012",
    },
    profile: {
      id: "vendor-swiftvalet",
      businessName: "SwiftValet & Event Security",
      logoUrl: "/home/vendor-cta.jpg",
      isFeatured: false,
      primaryCategory: "Other",
      segments: ["Other"],
      country: "Nigeria",
      state: "Lagos",
      city: "Ikeja",
      averageRating: 4.7,
      reviewCount: 16,
    },
    listings: [
      {
        id: "listing-bouncer-protocol-team",
        title: "Uniformed Protocol & Security Team (4 Officers)",
        slug: "uniformed-protocol-security-team-6",
        description:
          "Trained guest access control, VIP escort, and crowd management officers for private and corporate events.",
        category: "Other",
        priceKobo: 1800000, // ₦18,000
        totalQuantity: 4,
        pricingUnit: "event",
      },
      {
        id: "listing-valet-parking-crew",
        title: "Red-Carpet Valet Parking Team (2 Attendants)",
        slug: "red-carpet-valet-parking-crew-4",
        description:
          "Insured valet attendants with ticket tags and traffic marshals for smooth guest arrival and departure.",
        category: "Other",
        priceKobo: 1400000, // ₦14,000
        totalQuantity: 3,
        pricingUnit: "event",
      },
    ],
  },
];

type StateVendorBlueprint = {
  slug: string;
  state: string;
  city: string;
  ownerName: string;
  businessName: string;
  category: string;
  segments: string[];
  logoUrl: string;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  listing1Title: string;
  listing1PriceKobo: number;
  listing1Unit: string;
  listing2Title: string;
  listing2PriceKobo: number;
  listing2Unit: string;
  bundleTitle: string;
  bundlePriceKobo: number;
};

const REMAINING_STATE_BLUEPRINTS: StateVendorBlueprint[] = [
  {
    slug: "abia",
    state: "Abia",
    city: "Aba",
    ownerName: "Nkechi Ubani",
    businessName: "Abia Heritage Canopies & Rentals",
    category: "Rentals",
    segments: ["Rentals", "Decor"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 15,
    listing1Title: "20 White Dior Banquet Chairs & Covers",
    listing1PriceKobo: 1400000,
    listing1Unit: "set of 20",
    listing2Title: "Foldable 12x12 Pop-Up Canopy Tent",
    listing2PriceKobo: 1600000,
    listing2Unit: "day",
    bundleTitle: "Abia Backyard Canopy & Seating Duo",
    bundlePriceKobo: 2550000,
  },
  {
    slug: "adamawa",
    state: "Adamawa",
    city: "Yola",
    ownerName: "Amina Modibbo",
    businessName: "Lamido Event Decor & Rentals",
    category: "Decor",
    segments: ["Decor", "Rentals"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 11,
    listing1Title: "Royal Cream & Gold Backdrop Stand",
    listing1PriceKobo: 1850000,
    listing1Unit: "event",
    listing2Title: "Brass Charger Plates & Napkin Rings (Set of 20)",
    listing2PriceKobo: 950000,
    listing2Unit: "set of 20",
    bundleTitle: "Yola Reception Backdrop & Tableware Pack",
    bundlePriceKobo: 2400000,
  },
  {
    slug: "akwa-ibom",
    state: "Akwa Ibom",
    city: "Uyo",
    ownerName: "Idara Ekpo",
    businessName: "Ibom Palm Catering & Grill",
    category: "Catering",
    segments: ["Catering"],
    logoUrl: "/vendors/tasty-bites.jpg",
    isFeatured: true,
    rating: 4.8,
    reviewCount: 23,
    listing1Title: "Afang, Coconut Rice & Grilled Fish Buffet (25 Guests)",
    listing1PriceKobo: 2650000,
    listing1Unit: "package",
    listing2Title: "Chilled Palm Smoothie & Small Chops Box",
    listing2PriceKobo: 1200000,
    listing2Unit: "package",
    bundleTitle: "Uyo Feast & Refreshment Starter Bundle",
    bundlePriceKobo: 3400000,
  },
  {
    slug: "anambra",
    state: "Anambra",
    city: "Awka",
    ownerName: "Chukwuemeka Obi",
    businessName: "Awka Royal Seating & Tents",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 18,
    listing1Title: "VIP King & Queen Throne Chairs (Pair)",
    listing1PriceKobo: 2200000,
    listing1Unit: "pair",
    listing2Title: "Round Glass-Top Cocktail Tables (Set of 4)",
    listing2PriceKobo: 1300000,
    listing2Unit: "set of 4",
    bundleTitle: "Awka Traditional Reception Seating Suite",
    bundlePriceKobo: 3000000,
  },
  {
    slug: "bauchi",
    state: "Bauchi",
    city: "Bauchi",
    ownerName: "Usman Danjuma",
    businessName: "Yankari Sound & Stage Lighting",
    category: "Sound & DJ",
    segments: ["Sound & DJ", "Entertainment"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 9,
    listing1Title: "Dual Wireless Microphone & PA Speaker Kit",
    listing1PriceKobo: 1750000,
    listing1Unit: "event",
    listing2Title: "LED Stage Wash & Moving-Head Lights (Set of 4)",
    listing2PriceKobo: 1450000,
    listing2Unit: "event",
    bundleTitle: "Bauchi Celebration Sound & Lighting Combo",
    bundlePriceKobo: 2750000,
  },
  {
    slug: "bayelsa",
    state: "Bayelsa",
    city: "Yenagoa",
    ownerName: "Preye Timipre",
    businessName: "Creekside Marquee & Cooling Rentals",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 12,
    listing1Title: "Heavy-Duty Waterproof Canopy (15x15 ft)",
    listing1PriceKobo: 1900000,
    listing1Unit: "day",
    listing2Title: "Rechargeable Standing Cooling Fans (Set of 3)",
    listing2PriceKobo: 900000,
    listing2Unit: "day",
    bundleTitle: "Yenagoa Outdoor Shade & Cooling Package",
    bundlePriceKobo: 2450000,
  },
  {
    slug: "benue",
    state: "Benue",
    city: "Makurdi",
    ownerName: "Terver Ortom",
    businessName: "River Benue Event Planners & Styling",
    category: "Event Planning",
    segments: ["Event Planning", "Decor"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 14,
    listing1Title: "Day-Of Ceremony Coordination & Guest Ushers",
    listing1PriceKobo: 2100000,
    listing1Unit: "event",
    listing2Title: "Welcome Signage Easel & Balloon Garland",
    listing2PriceKobo: 1150000,
    listing2Unit: "event",
    bundleTitle: "Makurdi Seamless Ceremony & Decor Kit",
    bundlePriceKobo: 2850000,
  },
  {
    slug: "borno",
    state: "Borno",
    city: "Maiduguri",
    ownerName: "Zainab Shettima",
    businessName: "El-Kanemi Hospitality & Catering",
    category: "Catering",
    segments: ["Catering", "Rentals"],
    logoUrl: "/home/hero-catering.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 10,
    listing1Title: "Roll-Top Stainless Chafing Dish Set (4 Trays)",
    listing1PriceKobo: 1350000,
    listing1Unit: "day",
    listing2Title: "Masa, Peppered Ram & Spiced Tea Bar (30 Guests)",
    listing2PriceKobo: 2400000,
    listing2Unit: "package",
    bundleTitle: "Maiduguri Hospitality Chafing & Tea Service",
    bundlePriceKobo: 3300000,
  },
  {
    slug: "cross-river",
    state: "Cross River",
    city: "Calabar",
    ownerName: "Ekaette Bassey",
    businessName: "Calabar Carnival Sound & Lights",
    category: "Sound & DJ",
    segments: ["Sound & DJ", "Entertainment"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: true,
    rating: 4.8,
    reviewCount: 21,
    listing1Title: "Party DJ & Active Subwoofer Rig",
    listing1PriceKobo: 2450000,
    listing1Unit: "event",
    listing2Title: "Laser Disco & Ambient Uplight Bars (6 Units)",
    listing2PriceKobo: 1150000,
    listing2Unit: "event",
    bundleTitle: "Calabar Afterparty Sound & Light Bundle",
    bundlePriceKobo: 3150000,
  },
  {
    slug: "delta",
    state: "Delta",
    city: "Asaba",
    ownerName: "Oghenekevwe Igho",
    businessName: "Delta Creek Rentals & Decor",
    category: "Rentals",
    segments: ["Rentals", "Decor"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 19,
    listing1Title: "Acrylic Ghost Chairs (Set of 10)",
    listing1PriceKobo: 1650000,
    listing1Unit: "set of 10",
    listing2Title: "Gold Cake Stand & Dessert Risers (5-Piece)",
    listing2PriceKobo: 800000,
    listing2Unit: "set",
    bundleTitle: "Asaba Modern Reception Seating & Cake Set",
    bundlePriceKobo: 2150000,
  },
  {
    slug: "ebonyi",
    state: "Ebonyi",
    city: "Abakaliki",
    ownerName: "Ngozi Nweke",
    businessName: "Salt City Banquet & Cutlery Rentals",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 9,
    listing1Title: "Porcelain Dinnerware & Gold Cutlery (50 Guests)",
    listing1PriceKobo: 1250000,
    listing1Unit: "set for 50",
    listing2Title: "20 Banquet Chairs with White Spandex Covers",
    listing2PriceKobo: 1100000,
    listing2Unit: "set of 20",
    bundleTitle: "Abakaliki Complete Dining & Chair Rental",
    bundlePriceKobo: 2050000,
  },
  {
    slug: "edo",
    state: "Edo",
    city: "Benin City",
    ownerName: "Osasere Obaseki",
    businessName: "Benin Bronze Luxury Decor & Props",
    category: "Decor",
    segments: ["Decor", "Rentals"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: true,
    rating: 4.8,
    reviewCount: 25,
    listing1Title: "Traditional Coral & Gold Backdrop Arch",
    listing1PriceKobo: 2300000,
    listing1Unit: "event",
    listing2Title: "Plush Red Velvet Walkway & Flower Pillars",
    listing2PriceKobo: 1400000,
    listing2Unit: "event",
    bundleTitle: "Benin Royal Engagement Stage & Aisle Pack",
    bundlePriceKobo: 3250000,
  },
  {
    slug: "ekiti",
    state: "Ekiti",
    city: "Ado-Ekiti",
    ownerName: "Toluwani Fayemi",
    businessName: "Ikogosi Garden Venues & Seating",
    category: "Venues",
    segments: ["Venues", "Rentals"],
    logoUrl: "/home/hero-venue.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 12,
    listing1Title: "Garden Pergola Courtyard Slot (4 Hours)",
    listing1PriceKobo: 2500000,
    listing1Unit: "session",
    listing2Title: "Wooden Folding Garden Chairs (Set of 20)",
    listing2PriceKobo: 1000000,
    listing2Unit: "set of 20",
    bundleTitle: "Ado-Ekiti Outdoor Ceremony Courtyard & Seating",
    bundlePriceKobo: 3100000,
  },
  {
    slug: "enugu",
    state: "Enugu",
    city: "Enugu",
    ownerName: "Kenechukwu Okafor",
    businessName: "Coal City Photo, Video & 360 Booth",
    category: "Photography & Video",
    segments: ["Photography & Video"],
    logoUrl: "/home/vendor-cta.jpg",
    isFeatured: true,
    rating: 4.9,
    reviewCount: 28,
    listing1Title: "Event Photography & Edited Digital Gallery (3 Hours)",
    listing1PriceKobo: 2200000,
    listing1Unit: "event",
    listing2Title: "Portable Selfie Ring-Light & Instant Print Booth",
    listing2PriceKobo: 1350000,
    listing2Unit: "event",
    bundleTitle: "Enugu Memories Photography & Print Booth Pack",
    bundlePriceKobo: 3100000,
  },
  {
    slug: "gombe",
    state: "Gombe",
    city: "Gombe",
    ownerName: "Suleiman Dankwambo",
    businessName: "Jewel Pavilion Tents & Chafing Dishes",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 8,
    listing1Title: "100-Litre Insulated Beverage Dispensers & Coolers (Set of 3)",
    listing1PriceKobo: 800000,
    listing1Unit: "day",
    listing2Title: "30x15 ft White Frame Event Canopy",
    listing2PriceKobo: 2400000,
    listing2Unit: "day",
    bundleTitle: "Gombe Pavilion Shade & Coolers Bundle",
    bundlePriceKobo: 2800000,
  },
  {
    slug: "imo",
    state: "Imo",
    city: "Owerri",
    ownerName: "Chidinma Okoro",
    businessName: "Owerri Prestige Sound & Live Entertainment",
    category: "Entertainment",
    segments: ["Entertainment", "Sound & DJ"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.8,
    reviewCount: 20,
    listing1Title: "Live Saxophonist & Backing Track Set (2 Hours)",
    listing1PriceKobo: 2100000,
    listing1Unit: "event",
    listing2Title: "DJ Console & Dual Powered Speakers",
    listing2PriceKobo: 1850000,
    listing2Unit: "event",
    bundleTitle: "Owerri Cocktail Sax & DJ Party Combo",
    bundlePriceKobo: 3450000,
  },
  {
    slug: "jigawa",
    state: "Jigawa",
    city: "Dutse",
    ownerName: "Bello Sule",
    businessName: "Dutse Dunes Event Rentals",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 7,
    listing1Title: "Plush Outdoor Rugs & Floor Lounge Cushions (Set of 8)",
    listing1PriceKobo: 1200000,
    listing1Unit: "day",
    listing2Title: "Dual-Stand Halogen Floodlights & Extension Reel",
    listing2PriceKobo: 750000,
    listing2Unit: "day",
    bundleTitle: "Dutse Evening Lounge & Lighting Bundle",
    bundlePriceKobo: 1700000,
  },
  {
    slug: "kaduna",
    state: "Kaduna",
    city: "Kaduna",
    ownerName: "Hauwa Yakubu",
    businessName: "Crocodile City Catering & Mixology",
    category: "Catering",
    segments: ["Catering"],
    logoUrl: "/home/hero-catering.jpg",
    isFeatured: true,
    rating: 4.7,
    reviewCount: 17,
    listing1Title: "Tuwo, Jollof & Peppered Beef Buffet (25 Guests)",
    listing1PriceKobo: 2350000,
    listing1Unit: "package",
    listing2Title: "Fresh Zobo, Kunun Aya & Mocktail Bar (40 Guests)",
    listing2PriceKobo: 1250000,
    listing2Unit: "package",
    bundleTitle: "Kaduna Reception Buffet & Mocktail Combo",
    bundlePriceKobo: 3150000,
  },
  {
    slug: "kano",
    state: "Kano",
    city: "Kano",
    ownerName: "Sani Abdullahi",
    businessName: "Dala Royal Marquees & Seating",
    category: "Rentals",
    segments: ["Rentals", "Decor"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: true,
    rating: 4.8,
    reviewCount: 24,
    listing1Title: "Royal Cream Canopy Tent (50 Guests)",
    listing1PriceKobo: 2250000,
    listing1Unit: "event",
    listing2Title: "40 Plastic Banquet Chairs & 4 Folding Tables",
    listing2PriceKobo: 1350000,
    listing2Unit: "set",
    bundleTitle: "Kano Canopy, Tables & Seating Complete Set",
    bundlePriceKobo: 3200000,
  },
  {
    slug: "katsina",
    state: "Katsina",
    city: "Katsina",
    ownerName: "Maryam Dikko",
    businessName: "Katsina Heritage Decor & Drapery",
    category: "Decor",
    segments: ["Decor"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 10,
    listing1Title: "Embroidered Tent Drapery & Fairy Curtain Pack",
    listing1PriceKobo: 1550000,
    listing1Unit: "event",
    listing2Title: "6 Tall Gold Candleabras & Table Runners",
    listing2PriceKobo: 1050000,
    listing2Unit: "set of 6",
    bundleTitle: "Katsina Reception Drapery & Candlelight Bundle",
    bundlePriceKobo: 2250000,
  },
  {
    slug: "kebbi",
    state: "Kebbi",
    city: "Birnin Kebbi",
    ownerName: "Kabiru Argungu",
    businessName: "Argungu Sound, MCs & PA Systems",
    category: "Sound & DJ",
    segments: ["Sound & DJ"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 8,
    listing1Title: "Portable PA Speaker & Cordless Mic Pair",
    listing1PriceKobo: 1400000,
    listing1Unit: "day",
    listing2Title: "Event Acoustic Monitor & Audio Mixer Desk",
    listing2PriceKobo: 1100000,
    listing2Unit: "day",
    bundleTitle: "Birnin Kebbi Full Speech & Ceremony PA Pack",
    bundlePriceKobo: 2150000,
  },
  {
    slug: "kogi",
    state: "Kogi",
    city: "Lokoja",
    ownerName: "Samuel Audu",
    businessName: "Confluence Event Logistics & Rentals",
    category: "Rentals",
    segments: ["Rentals", "Other"],
    logoUrl: "/home/vendor-cta.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 13,
    listing1Title: "Portable 5kVA Silent Event Generator (4 Hours Fuel)",
    listing1PriceKobo: 2400000,
    listing1Unit: "event",
    listing2Title: "100-Litre Ice Chest & Beverage Cooler Pair",
    listing2PriceKobo: 650000,
    listing2Unit: "day",
    bundleTitle: "Lokoja Power & Cold Drinks Support Pack",
    bundlePriceKobo: 2700000,
  },
  {
    slug: "kwara",
    state: "Kwara",
    city: "Ilorin",
    ownerName: "Khadijat Saraki",
    businessName: "Ilorin Harmony Lighting & Staging",
    category: "Sound & DJ",
    segments: ["Sound & DJ", "Decor"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 16,
    listing1Title: "Modular Wooden Mini Stage Platform (8x8 ft)",
    listing1PriceKobo: 2100000,
    listing1Unit: "event",
    listing2Title: "LED Uplight Wash Pack (8 Fixtures)",
    listing2PriceKobo: 1050000,
    listing2Unit: "event",
    bundleTitle: "Ilorin Mini Stage & Lighting Package",
    bundlePriceKobo: 2750000,
  },
  {
    slug: "nasarawa",
    state: "Nasarawa",
    city: "Lafia",
    ownerName: "Grace Tanko",
    businessName: "Nasarawa Valley Catering & Chops",
    category: "Catering",
    segments: ["Catering"],
    logoUrl: "/vendors/tasty-bites.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 11,
    listing1Title: "Party Jollof & Pepper Chicken Tray (25 Guests)",
    listing1PriceKobo: 2200000,
    listing1Unit: "package",
    listing2Title: "Warm Puff-Puff & Meat Pie Party Pack (40 Guests)",
    listing2PriceKobo: 1100000,
    listing2Unit: "package",
    bundleTitle: "Lafia Celebration Buffet & Pastry Combo",
    bundlePriceKobo: 2900000,
  },
  {
    slug: "niger",
    state: "Niger",
    city: "Minna",
    ownerName: "Ibrahim Bago",
    businessName: "Shiroro Garden Venues & Lounge Sets",
    category: "Venues",
    segments: ["Venues", "Rentals"],
    logoUrl: "/home/hero-venue.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 12,
    listing1Title: "Shiroro Garden Courtyard Session (Half-Day)",
    listing1PriceKobo: 2600000,
    listing1Unit: "session",
    listing2Title: "Outdoor Rattan Sofa & Coffee Table Lounge",
    listing2PriceKobo: 1300000,
    listing2Unit: "set",
    bundleTitle: "Minna Garden Venue & VIP Lounge Package",
    bundlePriceKobo: 3400000,
  },
  {
    slug: "ogun",
    state: "Ogun",
    city: "Abeokuta",
    ownerName: "Folake Soyinka",
    businessName: "Olumo Rock Event Rentals & Canopy",
    category: "Rentals",
    segments: ["Rentals", "Decor"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: true,
    rating: 4.8,
    reviewCount: 22,
    listing1Title: "50 Banquet Chairs & 5 Dressed Round Tables",
    listing1PriceKobo: 2300000,
    listing1Unit: "set",
    listing2Title: "20x20 ft White Party Canopy & Sidewalls",
    listing2PriceKobo: 1900000,
    listing2Unit: "event",
    bundleTitle: "Abeokuta Full Canopy, Tables & Seating Deal",
    bundlePriceKobo: 3650000,
  },
  {
    slug: "ondo",
    state: "Ondo",
    city: "Akure",
    ownerName: "Adebayo Mimiko",
    businessName: "Sunshine State Decor & Florals",
    category: "Decor",
    segments: ["Decor"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.7,
    reviewCount: 14,
    listing1Title: "Gold Ring Arch with Faux Peony Arrangement",
    listing1PriceKobo: 1800000,
    listing1Unit: "event",
    listing2Title: "Ivory Sequined Backdrop & Pedestal Stands",
    listing2PriceKobo: 1350000,
    listing2Unit: "event",
    bundleTitle: "Akure Photo Backdrop & Pedestal Duo",
    bundlePriceKobo: 2700000,
  },
  {
    slug: "osun",
    state: "Osun",
    city: "Osogbo",
    ownerName: "Yewande Adeleke",
    businessName: "Osogbo Cultural Band & Sound",
    category: "Entertainment",
    segments: ["Entertainment", "Sound & DJ"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.8,
    reviewCount: 15,
    listing1Title: "Traditional Talking Drum & Cultural Troupe (2 Hours)",
    listing1PriceKobo: 2300000,
    listing1Unit: "event",
    listing2Title: "Outdoor Wireless Sound & MC Mic Package",
    listing2PriceKobo: 1450000,
    listing2Unit: "event",
    bundleTitle: "Osogbo Talking Drum & Ceremony Sound Pack",
    bundlePriceKobo: 3250000,
  },
  {
    slug: "plateau",
    state: "Plateau",
    city: "Jos",
    ownerName: "Pam Jang",
    businessName: "Tin City Chilled Bar & Event Grill",
    category: "Catering",
    segments: ["Catering"],
    logoUrl: "/home/hero-catering.jpg",
    isFeatured: true,
    rating: 4.7,
    reviewCount: 18,
    listing1Title: "Live Barbecue & Masa Platter (30 Guests)",
    listing1PriceKobo: 2150000,
    listing1Unit: "package",
    listing2Title: "Spiced Hot Chocolate & Mocktail Cart (35 Guests)",
    listing2PriceKobo: 1350000,
    listing2Unit: "package",
    bundleTitle: "Jos Plateau Grill & Cozy Beverage Bar Bundle",
    bundlePriceKobo: 3050000,
  },
  {
    slug: "sokoto",
    state: "Sokoto",
    city: "Sokoto",
    ownerName: "Alhassan Tambuwal",
    businessName: "Caliphate Banquet Tables & Pavilions",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 9,
    listing1Title: "10 Folding Rectangular Tables & White Cloths",
    listing1PriceKobo: 1450000,
    listing1Unit: "set of 10",
    listing2Title: "30 Padded Reception Chairs & Red Carpet Strip",
    listing2PriceKobo: 1650000,
    listing2Unit: "set",
    bundleTitle: "Sokoto Reception Tables, Chairs & Carpet Set",
    bundlePriceKobo: 2650000,
  },
  {
    slug: "taraba",
    state: "Taraba",
    city: "Jalingo",
    ownerName: "Darius Ishaku",
    businessName: "Mambilla Mist Cooling & Tent Hire",
    category: "Rentals",
    segments: ["Rentals"],
    logoUrl: "/vendors/royal-events.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 8,
    listing1Title: "Outdoor Water Mist Cooling Fans (Pair)",
    listing1PriceKobo: 950000,
    listing1Unit: "day",
    listing2Title: "16x16 ft Garden Gazebo Tent",
    listing2PriceKobo: 1950000,
    listing2Unit: "day",
    bundleTitle: "Jalingo Cool-Breeze Gazebo & Mist Fan Pack",
    bundlePriceKobo: 2500000,
  },
  {
    slug: "yobe",
    state: "Yobe",
    city: "Damaturu",
    ownerName: "Bukar Gaidam",
    businessName: "Yobe Starlight PA & Canopy Rentals",
    category: "Sound & DJ",
    segments: ["Sound & DJ", "Rentals"],
    logoUrl: "/vendors/vibetunes.jpg",
    isFeatured: false,
    rating: 4.5,
    reviewCount: 7,
    listing1Title: "Outdoor Battery-Powered PA System & 2 Mics",
    listing1PriceKobo: 1550000,
    listing1Unit: "day",
    listing2Title: "12x12 ft Shade Canopy & 15 Chairs",
    listing2PriceKobo: 1400000,
    listing2Unit: "day",
    bundleTitle: "Damaturu Canopy, Seating & Sound Bundle",
    bundlePriceKobo: 2550000,
  },
  {
    slug: "zamfara",
    state: "Zamfara",
    city: "Gusau",
    ownerName: "Mansur Yarima",
    businessName: "Gusau Gold Reception Chairs & Tables",
    category: "Rentals",
    segments: ["Rentals", "Decor"],
    logoUrl: "/home/hero-detail.jpg",
    isFeatured: false,
    rating: 4.6,
    reviewCount: 9,
    listing1Title: "30 Gold Banquet Chairs with Cream Cushions",
    listing1PriceKobo: 1850000,
    listing1Unit: "set of 30",
    listing2Title: "4 Round Reception Tables with Gold Overlays",
    listing2PriceKobo: 1200000,
    listing2Unit: "set of 4",
    bundleTitle: "Gusau Reception Table & Gold Chair Bundle",
    bundlePriceKobo: 2600000,
  },
];

const GENERATED_STATE_VENDORS: SeedVendorDefinition[] =
  REMAINING_STATE_BLUEPRINTS.map((bp, index) => {
    const phoneSuffix = String(101 + index).padStart(3, "0");
    return {
      user: {
        id: `vendor-user-state-${bp.slug}`,
        fullName: bp.ownerName,
        state: bp.state,
        city: bp.city,
        email: `${bp.slug}@flamingorentals.test`,
        phone: `08030000${phoneSuffix}`,
      },
      profile: {
        id: `vendor-state-${bp.slug}`,
        businessName: bp.businessName,
        logoUrl: bp.logoUrl,
        isFeatured: bp.isFeatured,
        primaryCategory: bp.category,
        segments: bp.segments,
        country: "Nigeria",
        state: bp.state,
        city: bp.city,
        averageRating: bp.rating,
        reviewCount: bp.reviewCount,
      },
      listings: [
        {
          id: `listing-state-${bp.slug}-1`,
          title: bp.listing1Title,
          slug: `${bp.slug}-primary-service`,
          description: `Verified ${bp.category.toLowerCase()} rental available in ${bp.city}, ${bp.state} with reliable setup and punctual delivery.`,
          category: bp.category,
          priceKobo: bp.listing1PriceKobo,
          totalQuantity: 5,
          pricingUnit: bp.listing1Unit,
        },
        {
          id: `listing-state-${bp.slug}-2`,
          title: bp.listing2Title,
          slug: `${bp.slug}-companion-service`,
          description: `Popular ${bp.category.toLowerCase()} add-on in ${bp.city}, ${bp.state} maintained to Flamingo quality standards.`,
          category: bp.category,
          priceKobo: bp.listing2PriceKobo,
          totalQuantity: 5,
          pricingUnit: bp.listing2Unit,
        },
      ],
    };
  });

export const SAMPLE_VENDORS: SeedVendorDefinition[] = [
  ...CORE_SAMPLE_VENDORS,
  ...GENERATED_STATE_VENDORS,
];

const CORE_SAMPLE_BUNDLES: SeedBundleDefinition[] = [
  {
    id: "bundle-royal-wedding-reception",
    vendorProfileId: "vendor-royal-events",
    title: "Complete Tent, Tables & Seating Package",
    description:
      "Outdoor reception setup with our 100-seater white marquee, 10 gold Chiavari chairs, 5 dressed banquet tables, and VIP red-carpet arrival.",
    priceKobo: 4300000, // ₦43,000 (regular ₦55,500)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-royal-marquee",
        listingId: "listing-marquee-tent",
        quantity: 1,
      },
      {
        id: "bundle-item-royal-chairs",
        listingId: "listing-chiavari-chairs",
        quantity: 1,
      },
      {
        id: "bundle-item-royal-tables",
        listingId: "listing-banquet-tables",
        quantity: 1,
      },
      {
        id: "bundle-item-royal-carpet",
        listingId: "listing-red-carpet-walkway",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-tasty-full-feast",
    vendorProfileId: "vendor-tasty-bites",
    title: "Party Feast, Small Chops & Drinks Bundle",
    description:
      "Hot Nigerian buffet tray paired with our small-chops platter and chilled soft drinks and zobo service.",
    priceKobo: 4150000, // ₦41,500 (regular ₦52,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-tasty-buffet",
        listingId: "listing-jollof-buffet",
        quantity: 1,
      },
      {
        id: "bundle-item-tasty-chops",
        listingId: "listing-small-chops-station",
        quantity: 1,
      },
      {
        id: "bundle-item-tasty-drinks",
        listingId: "listing-chilled-drinks-service",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-velvet-luxury-decor",
    vendorProfileId: "vendor-velvet-petal",
    title: "Signature Ballroom Decor Transformation",
    description:
      "Sweetheart stage floral installation, five rose-and-candle table centerpieces, and chiffon backdrop draping with fairy lights.",
    priceKobo: 4200000, // ₦42,000 (regular ₦54,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-velvet-stage",
        listingId: "listing-luxury-bridal-stage",
        quantity: 1,
      },
      {
        id: "bundle-item-velvet-centerpieces",
        listingId: "listing-floral-centerpieces",
        quantity: 1,
      },
      {
        id: "bundle-item-velvet-drapery",
        listingId: "listing-drapery-backdrop",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-vibetunes-afterparty",
    vendorProfileId: "vendor-vibetunes",
    title: "DJ, Sound, Uplighting & First-Dance FX Package",
    description:
      "Complete Abuja sound and atmosphere package combining our DJ speaker setup, 8 wireless DMX uplights, and cold sparkler/fog effects.",
    priceKobo: 3950000, // ₦39,500 (regular ₦50,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-vibe-dj",
        listingId: "listing-pro-dj-rig",
        quantity: 1,
      },
      {
        id: "bundle-item-vibe-lights",
        listingId: "listing-ambient-uplighting",
        quantity: 1,
      },
      {
        id: "bundle-item-vibe-fx",
        listingId: "listing-cold-sparklers-fog",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-lenscraft-memories",
    vendorProfileId: "vendor-lenscraft",
    title: "Event Coverage, 360° Booth & Photobook Bundle",
    description:
      "Memories captured with event photography and highlight reel, spinning 360° guest booth, and a 24-page linen keepsake album.",
    priceKobo: 4050000, // ₦40,500 (regular ₦51,500)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-lens-coverage",
        listingId: "listing-full-day-photo-video",
        quantity: 1,
      },
      {
        id: "bundle-item-lens-booth",
        listingId: "listing-360-photobooth",
        quantity: 1,
      },
      {
        id: "bundle-item-lens-album",
        listingId: "listing-hardcover-photobook",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-opal-ceremony-reception",
    vendorProfileId: "vendor-opal-atrium",
    title: "Garden Ceremony + Boutique Suite Venue Pack",
    description:
      "Access to both our waterfront ceremony lawn and air-conditioned boutique suite, plus VIP prep lounge.",
    priceKobo: 4450000, // ₦44,500 (regular ₦59,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-opal-lawn",
        listingId: "listing-opal-garden-lawn",
        quantity: 1,
      },
      {
        id: "bundle-item-opal-hall",
        listingId: "listing-opal-main-hall",
        quantity: 1,
      },
      {
        id: "bundle-item-opal-suite",
        listingId: "listing-opal-bridal-prep-suite",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-savannah-cocktail-grill",
    vendorProfileId: "vendor-savannah-grill",
    title: "Abuja Sundowner Grill, Cocktail & Dessert Station",
    description:
      "Interactive evening reception trio featuring our LED mobile cocktail bar, live suya & asun grill station, and waffle & gelato bar.",
    priceKobo: 4100000, // ₦41,000 (regular ₦52,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-savannah-cocktails",
        listingId: "listing-abuja-cocktail-bar",
        quantity: 1,
      },
      {
        id: "bundle-item-savannah-suya",
        listingId: "listing-suya-platter-service",
        quantity: 1,
      },
      {
        id: "bundle-item-savannah-dessert",
        listingId: "listing-dessert-waffle-bar",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-signature-soiree-oyo",
    vendorProfileId: "vendor-signature-soiree",
    title: "Ibadan Planning & Day-Of Coordination Suite",
    description:
      "Pair our event concept scheduling pack with two on-site day-of coordinators for stress-free execution in Oyo State.",
    priceKobo: 3900000, // ₦39,000 (regular ₦49,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-soiree-day",
        listingId: "listing-day-of-coordination",
        quantity: 1,
      },
      {
        id: "bundle-item-soiree-plan",
        listingId: "listing-end-to-end-planning",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-grand-canopy-rivers",
    vendorProfileId: "vendor-grand-canopy",
    title: "Port Harcourt Canopy & Cooling Mist Bundle",
    description:
      "Stay shaded and comfortable outdoors with our 100-guest pagoda canopy tent and pair of industrial cooling mist fans.",
    priceKobo: 3150000, // ₦31,500 (regular ₦37,500)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-canopy-tent",
        listingId: "listing-vip-dome-tent",
        quantity: 1,
      },
      {
        id: "bundle-item-canopy-fans",
        listingId: "listing-cooling-mist-fans",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-zuma-hills-fct",
    vendorProfileId: "vendor-zuma-hills",
    title: "Abuja Executive Room + Projector Bundle",
    description:
      "Half-day executive meeting and reception room complete with HD projector, screen, and speaker podium.",
    priceKobo: 3650000, // ₦36,500 (regular ₦42,500)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-zuma-hall",
        listingId: "listing-zuma-conference-hall",
        quantity: 1,
      },
      {
        id: "bundle-item-zuma-proj",
        listingId: "listing-zuma-projector-kit",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-owanbe-live-lagos",
    vendorProfileId: "vendor-owanbe-live",
    title: "Live Band & Professional MC Party Bundle",
    description:
      "Pair our 3-hour Afrobeats & Highlife ensemble with an engaging event compere for lively guest entertainment.",
    priceKobo: 3850000, // ₦38,500 (regular ₦46,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-owanbe-band",
        listingId: "listing-7-piece-live-band",
        quantity: 1,
      },
      {
        id: "bundle-item-owanbe-mc",
        listingId: "listing-bilingual-mc",
        quantity: 1,
      },
    ],
  },
  {
    id: "bundle-swiftvalet-lagos",
    vendorProfileId: "vendor-swiftvalet",
    title: "Protocol Security + Valet Arrival Bundle",
    description:
      "Combine four uniformed event security officers with two valet parking attendants for smooth VIP arrivals.",
    priceKobo: 2700000, // ₦27,000 (regular ₦32,000)
    status: "ACTIVE",
    items: [
      {
        id: "bundle-item-swift-sec",
        listingId: "listing-bouncer-protocol-team",
        quantity: 1,
      },
      {
        id: "bundle-item-swift-valet",
        listingId: "listing-valet-parking-crew",
        quantity: 1,
      },
    ],
  },
];

const GENERATED_STATE_BUNDLES: SeedBundleDefinition[] =
  REMAINING_STATE_BLUEPRINTS.map((bp) => ({
    id: `bundle-state-${bp.slug}`,
    vendorProfileId: `vendor-state-${bp.slug}`,
    title: bp.bundleTitle,
    description: `Save on combined ${bp.category.toLowerCase()} essentials in ${bp.city}, ${bp.state} with ${bp.businessName}.`,
    priceKobo: bp.bundlePriceKobo,
    status: "ACTIVE",
    items: [
      {
        id: `bundle-item-state-${bp.slug}-1`,
        listingId: `listing-state-${bp.slug}-1`,
        quantity: 1,
      },
      {
        id: `bundle-item-state-${bp.slug}-2`,
        listingId: `listing-state-${bp.slug}-2`,
        quantity: 1,
      },
    ],
  }));

export const SAMPLE_BUNDLES: SeedBundleDefinition[] = [
  ...CORE_SAMPLE_BUNDLES,
  ...GENERATED_STATE_BUNDLES,
];

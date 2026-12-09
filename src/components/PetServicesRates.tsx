'use client'

import { useState } from 'react'
import { useBaV2 } from '@/lib/ba-preview'

// ============================================
// CARDEN KENNELS & UNCOMMON DOG - RATES
// Last Updated: January 2026
// ============================================

const servicesData = {
  // BOARDING SERVICES @ Carden Kennels, Bangor
  boarding: {
    title: 'Boarding Services',
    subtitle: 'Rates are by calendar day and include daycare for dogs who have passed evaluations',
    packages: [
      {
        name: 'Classic Boarding',
        tagline: 'Comfortable Standard Care',
        description: 'A comfortable, safe environment for your dog while you\'re away. Includes regular feeding, outdoor breaks, and comfortable sleeping arrangements.',
        features: [
          'Climate-controlled sleeping area',
          'Regular outdoor potty breaks',
          'Fresh food & water daily',
          'Daily wellness check',
          'Daycare included (if evaluated)',
        ],
        pricing: [
          { label: '1 Pet', price: '$39', per: '/calendar day' },
        ],
        highlight: false,
      },
      {
        name: 'Deluxe, Senior or Cuddle Care',
        tagline: 'Extra Attention & Comfort',
        description: 'Enhanced care for dogs who need a little extra attention, whether they\'re seniors, need more cuddles, or simply deserve the deluxe treatment.',
        features: [
          'All Classic Boarding benefits',
          'Extra one-on-one attention',
          'Comfortable upgraded bedding',
          'Perfect for seniors or anxious pets',
          'Daycare included (if evaluated)',
        ],
        pricing: [
          { label: '1 Pet', price: '$42', per: '/calendar day' },
          { label: '2 Pets', price: '$66', per: '/calendar day' },
          { label: '3 Pets (if space permits)', price: '$99', per: '/calendar day' },
        ],
        highlight: false,
      },
      {
        name: 'Family Room',
        tagline: 'Spacious Shared Accommodations',
        description: 'A larger private space perfect for multi-pet families who want to stay together. Your pets will enjoy the comfort of being with their siblings.',
        features: [
          'Spacious private room',
          'Pets stay together',
          'Extra room to move around',
          'Great for bonded pairs/groups',
          'Daycare included (if evaluated)',
        ],
        pricing: [
          { label: '1 or 2 Pets', price: '$75', per: '/calendar day' },
          { label: '3 Pets', price: '$109', per: '/calendar day' },
        ],
        highlight: true,
      },
      {
        name: 'Suite',
        tagline: 'Premium Luxury Accommodations',
        description: 'Our most spacious and luxurious boarding option. Premium private suite with the most space, elevated bedding, and VIP treatment.',
        features: [
          'Largest private suite available',
          'Premium orthopedic bedding',
          'Maximum comfort & privacy',
          'VIP treatment',
          'Daycare included (if evaluated)',
        ],
        pricing: [
          { label: '1 or 2 Pets', price: '$84', per: '/calendar day' },
          { label: '3 Pets', price: '$129', per: '/calendar day' },
        ],
        highlight: true,
      },
      {
        name: 'Cat, Rabbit & Pocket Pet Boarding',
        tagline: 'Small Pet Accommodations',
        description: 'Safe, comfortable boarding for cats, rabbits, and other small pets. Each guest receives attentive care in a calm, quiet environment.',
        features: [
          'Quiet, stress-free environment',
          'Species-appropriate housing',
          'Fresh food & water daily',
          'Daily wellness check',
          'Litter/bedding maintained',
        ],
        pricing: [
          { label: 'Cats, Rabbits or Pocket Pets', price: '$25', per: '/calendar day' },
        ],
        highlight: false,
      },
    ],
  },

  // DAYCARE SERVICES
  daycare: {
    title: 'Daycare Services',
    subtitle: 'Application and successful evaluation required • Monday – Friday',
    packages: [
      {
        name: 'Daily Daycare',
        tagline: 'Standard Supervised Play',
        description: 'A balanced mix of play, rest, and socialization. Perfect for friendly, social dogs who enjoy group play and structured activity in a safe and engaging setting. Dogs are grouped based on size and play style.',
        features: [
          'Group play with carefully selected playmates',
          'Indoor & outdoor play areas',
          'Rest periods in a quiet space',
          'Constant supervision by trained staff',
          'Stress-free, enjoyable experience',
        ],
        pricing: [
          { label: 'Single Dog', price: '$34', per: '/day' },
          { label: '2 Dog Family (same day)', price: '$60', per: '/day' },
        ],
        highlight: false,
      },
      {
        name: 'Weekly Daycare Package',
        tagline: 'Best Value for Regular Visitors',
        description: 'The perfect solution for working pet parents. Your dog enjoys a full week of socialization, exercise, and fun while you\'re at work. Significant savings over daily rates.',
        features: [
          'All daily daycare benefits',
          'Monday through Friday coverage',
          'Consistent routine for your dog',
          'Best value - save over daily rate',
          'Regular socialization & exercise',
        ],
        pricing: [
          { label: 'Single Dog Weekly', price: '$150', per: '/week' },
        ],
        highlight: true,
      },
    ],
  },

  // GROOMING / BATHING SERVICES
  grooming: {
    title: 'Bathing & Grooming',
    subtitle: 'Professional grooming to keep your pup looking their best',
    packages: [
      {
        name: 'Small Dogs - Short Coat',
        tagline: 'Chihuahua, Jack Russell Terrier, Beagles',
        description: 'Complete bath service with hand drying for small, short-coated breeds.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Brush out',
          'Ear cleaning available',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$32', per: '' },
        ],
        highlight: false,
      },
      {
        name: 'Small Dogs - Long/Curly Coat',
        tagline: 'Bichon Frise, Shih Tzu, Pomeranian',
        description: 'Complete bath service with hand drying for small breeds with longer or curly coats that require extra attention.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Detailed brush out',
          'De-matting as needed',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$36–$44', per: '' },
        ],
        highlight: false,
      },
      {
        name: 'Medium Dogs - Short Coat',
        tagline: 'Labrador, Boxer, German Shorthaired Pointer',
        description: 'Complete bath service with hand drying for medium-sized, short-coated breeds.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Brush out',
          'Ear cleaning available',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$45–$49', per: '' },
        ],
        highlight: false,
      },
      {
        name: 'Medium Dogs - With Coat',
        tagline: 'Collie, Poodle Crosses, German Shepherd',
        description: 'Complete bath service with hand drying for medium breeds with longer coats requiring extra care.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Detailed brush out',
          'De-matting as needed',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$50–$59', per: '' },
        ],
        highlight: false,
      },
      {
        name: 'Large Breed - Short Coat',
        tagline: 'Great Dane, Mastiff',
        description: 'Complete bath service with hand drying for large, short-coated breeds.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Brush out',
          'Ear cleaning available',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$55+', per: '' },
        ],
        highlight: false,
      },
      {
        name: 'Large Breed - With Coat',
        tagline: 'Husky, Samoyed, Akita, Chow-Chow, Newfoundland',
        description: 'Complete bath service for large breeds with heavy coats. Full groom service may be needed - call for consultation.',
        features: [
          'Premium shampoo & conditioner',
          'Thorough hand drying',
          'Extensive brush out',
          'De-matting & de-shedding',
          'Call for consultation',
        ],
        pricing: [
          { label: 'Bath with Hand Drying', price: '$73–$195', per: '' },
        ],
        highlight: true,
      },
    ],
  },

  // ALA CARTE GROOMING SERVICES
  alacarte: {
    title: 'Ala Carte Services',
    subtitle: 'Some services may only be available at Carden Kennels. Ask your canine concierge for details.',
    items: [
      { name: 'Nail Trim', description: 'Professional nail trimming ($5 fee if 2 people required)', price: '$15' },
      { name: 'Sanitary Trim', description: 'Hygienic trimming for cleanliness', price: '$8–$20' },
      { name: 'Paw Trim', description: 'Trim fur between paw pads', price: '$8–$20' },
      { name: 'Face & Eye Trim', description: 'Tidy up around face and eyes', price: '$8–$20' },
    ],
  },

  // ADD-ON ACTIVITIES
  addons: {
    title: 'Add-On Activities',
    subtitle: 'Give your dog an extra special experience with personalized activities',
    items: [
      {
        name: 'Fetch & Zoomies',
        description: 'Private playtime in a fenced area with a team member. Frisbee, tug, ball, or any play your dog enjoys. Physical activity and mental stimulation!',
        price: '$15'
      },
      {
        name: 'Outdoor Walks',
        description: 'Leashed walk with their own person. At Uncommon Dog: private trails with wildlife and varied terrain. At Carden: outdoor walk and across to Bean Estates road. Your dog sets the pace!',
        price: '$15'
      },
      {
        name: 'Lure Coursing',
        description: 'Satisfy your dog\'s high-energy instincts! Dogs chase a mechanized lure around a course simulating unpredictable prey. Improves focus, agility, and is simply heaven for active dogs!',
        price: '$20'
      },
      {
        name: 'Brunches & Treats',
        description: 'House-made bedtime cookies, stuffed Kong toys, brunches, or licki mats. Varies by season and location - ask your canine concierge!',
        price: 'Varies'
      },
    ],
  },
}

// Booking URLs - Update these with your actual booking links
const bookingUrls = {
  bangor: 'https://cardenkennels.com/application/',
  holden: 'https://cardenkennels.com/application/',
}

// Contact info
const contactPhone = '(207) 307-7903'

// ============================================
// END OF EDITABLE SECTION
// ============================================

export default function PetServicesRates() {
  const v2 = useBaV2()
  const [activeTab, setActiveTab] = useState<'boarding' | 'daycare' | 'grooming'>('boarding')

  if (v2) {
    return (
      <div data-ba-pet-rates="" className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1290px] px-6">
          {/* Header */}
          <div className="mb-10 max-w-3xl">
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
              Rates &amp; Packages
            </p>
            <h2 className="font-lake-serif text-[36px] font-light leading-[1.08] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]">
              Our Services &amp; Rates
            </h2>
            <p className="mt-4 border-l-2 border-[#163822] pl-5 text-[18px] font-medium leading-[28px] text-[#1c2520]">
              Premium care packages designed with your pet&apos;s comfort and happiness in mind
            </p>
          </div>

          {/* Service Category Tabs */}
          <div className="mb-12 flex flex-wrap gap-2 border-b border-[#1c2520] pb-6" role="tablist" aria-label="Pet service categories">
            {(['boarding', 'daycare', 'grooming'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-none border px-6 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] ${
                  activeTab === tab
                    ? 'border-[#163822] bg-[#163822] text-white'
                    : 'border-[#d7ddd9] bg-white text-[#1c2520] [@media(hover:hover)]:hover:border-[#163822] [@media(hover:hover)]:hover:bg-[#f5f6f5]'
                }`}
              >
                {servicesData[tab].title}
              </button>
            ))}
          </div>

          {/* Active Service Section */}
          <div className="mb-16">
            <div className="mb-8 max-w-3xl">
              <h3 className="font-lake-serif text-[28px] font-light leading-[1.15] tracking-[-0.015em] text-[#163822] md:text-[32px]">
                {servicesData[activeTab].title}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-[#4a544e]">{servicesData[activeTab].subtitle}</p>
            </div>

            {/* Package Cards */}
            <div
              className={`grid gap-6 ${
                activeTab === 'daycare' ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {servicesData[activeTab].packages.map((pkg) => (
                <div
                  key={pkg.name}
                  className={`relative flex flex-col justify-between rounded-none border border-[#d7ddd9] border-t-2 ${
                    pkg.highlight
                      ? 'border-t-[#163822] bg-[#163822] text-white'
                      : 'border-t-[#163822] bg-white text-[#1c2520]'
                  }`}
                >
                  <div className="flex flex-1 flex-col p-6">
                    {/* Package Header */}
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className={`font-lake-serif text-[21px] font-medium leading-snug ${pkg.highlight ? 'text-white' : 'text-[#163822]'}`}>
                          {pkg.name}
                        </h4>
                        <p className={`mt-1 text-[13px] font-medium not-italic ${pkg.highlight ? 'text-white/80' : 'text-[#4a544e]'}`}>
                          {pkg.tagline}
                        </p>
                      </div>
                      {pkg.highlight && (
                        <span className="shrink-0 rounded-none border border-white/35 bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                          {activeTab === 'daycare' ? 'Best Value' : 'Premium'}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className={`mb-5 text-[15px] leading-[1.6] ${pkg.highlight ? 'text-white/90' : 'text-[#323234]'}`}>
                      {pkg.description}
                    </p>

                    {/* Features */}
                    <ul className="mb-6 space-y-2">
                      {pkg.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <svg
                            className={`mt-1 h-4 w-4 shrink-0 ${pkg.highlight ? 'text-[#e2c25a]' : 'text-[#163822]'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className={`text-[13.5px] leading-[1.5] ${pkg.highlight ? 'text-white/85' : 'text-[#4a544e]'}`}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Pricing Ledger */}
                    <div
                      className={`mt-auto rounded-none border-t pt-4 ${
                        pkg.highlight ? 'border-white/25' : 'border-[#d7ddd9]'
                      }`}
                    >
                      <div className="divide-y divide-current/15">
                        {pkg.pricing.map((price, i) => (
                          <div key={i} className="flex items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0">
                            <span className={`text-[14px] ${pkg.highlight ? 'text-white/85' : 'text-[#4a544e]'}`}>
                              {price.label}
                            </span>
                            <div className="shrink-0 text-right tabular-nums">
                              <span className={`text-[20px] font-medium ${pkg.highlight ? 'text-white' : 'text-[#163822]'}`}>
                                {price.price}
                              </span>
                              {price.per && (
                                <span className={`ml-1 text-[12px] ${pkg.highlight ? 'text-white/75' : 'text-[#5a625b]'}`}>
                                  {price.per}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ala Carte Services (shown with grooming) */}
          {activeTab === 'grooming' && (
            <div className="mb-16">
              <div className="mb-8 max-w-3xl">
                <h3 className="font-lake-serif text-[26px] font-light leading-snug text-[#163822]">
                  {servicesData.alacarte.title}
                </h3>
                <p className="mt-1.5 text-[15px] text-[#4a544e]">{servicesData.alacarte.subtitle}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {servicesData.alacarte.items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-none border border-[#d7ddd9] border-t-2 border-t-[#163822] bg-white p-5"
                  >
                    <div className="mb-2 flex items-baseline justify-between gap-3">
                      <h4 className="font-medium text-[#163822]">{item.name}</h4>
                      <span className="shrink-0 text-right font-semibold text-[#163822] tabular-nums">
                        {item.price}
                      </span>
                    </div>
                    <p className="text-[13.5px] leading-[1.55] text-[#4a544e]">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add-On Activities */}
          <div className="mb-16">
            <div className="mb-8 max-w-3xl">
              <h3 className="font-lake-serif text-[28px] font-light leading-snug text-[#163822]">
                {servicesData.addons.title}
              </h3>
              <p className="mt-1.5 text-[15px] text-[#4a544e]">{servicesData.addons.subtitle}</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {servicesData.addons.items.map((addon) => (
                <div
                  key={addon.name}
                  className="rounded-none border border-[#d7ddd9] border-t-2 border-t-[#163822] bg-white p-6"
                >
                  <div className="mb-2.5 flex items-baseline justify-between gap-4 border-b border-[#d7ddd9] pb-3">
                    <h4 className="text-[18px] font-medium text-[#163822]">{addon.name}</h4>
                    <span className="shrink-0 text-right text-[18px] font-semibold text-[#163822] tabular-nums">
                      {addon.price}
                    </span>
                  </div>
                  <p className="text-[15px] leading-[1.6] text-[#323234]">{addon.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="rounded-none border-t-2 border-t-[#c9a227] bg-[#163822] p-8 text-white md:p-12">
            <h3 className="font-lake-serif text-[28px] font-light leading-tight text-white md:text-[34px]">
              Ready to Book Your Pet&apos;s Stay?
            </h3>
            <p className="mt-3 max-w-xl text-[16px] leading-[1.6] text-white/85">
              Application and evaluation required for daycare participation. Contact us to get started!
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href={bookingUrls.bangor}
                className="inline-flex min-h-[48px] items-center justify-center rounded-none bg-white px-7 py-3 text-[13.5px] font-semibold uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:bg-[#eef1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Apply at Carden Kennels (Bangor)
              </a>
              <a
                href={bookingUrls.holden}
                className="inline-flex min-h-[48px] items-center justify-center rounded-none border border-white/60 bg-transparent px-7 py-3 text-[13.5px] font-semibold uppercase tracking-[0.08em] text-white transition-colors [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Apply at Uncommon Dog (Holden)
              </a>
            </div>
            <p className="mt-6 text-[15px] text-white/85">
              Questions? Call us at{' '}
              <a
                href={`tel:${contactPhone.replace(/[^0-9]/g, '')}`}
                className="inline-flex min-h-[44px] items-center font-semibold text-white underline underline-offset-4 [@media(hover:hover)]:hover:text-[#e2c25a]"
              >
                {contactPhone}
              </a>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-16 bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-amber-900 mb-4">
            Our Services & Rates
          </h2>
          <p className="text-xl text-amber-700 max-w-2xl mx-auto">
            Premium care packages designed with your pet's comfort and happiness in mind
          </p>
        </div>

        {/* Service Category Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {(['boarding', 'daycare', 'grooming'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 ${
                activeTab === tab
                  ? 'bg-amber-700 text-white shadow-lg shadow-amber-700/30 scale-105'
                  : 'bg-white text-amber-800 border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50'
              }`}
            >
              {servicesData[tab].title}
            </button>
          ))}
        </div>

        {/* Active Service Section */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-serif font-bold text-amber-900 mb-2">
              {servicesData[activeTab].title}
            </h3>
            <p className="text-amber-600">{servicesData[activeTab].subtitle}</p>
          </div>

          {/* Package Cards */}
          <div className={`grid gap-6 max-w-6xl mx-auto ${
            activeTab === 'grooming'
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : activeTab === 'boarding'
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : 'md:grid-cols-2'
          }`}>
            {servicesData[activeTab].packages.map((pkg, index) => (
              <div
                key={pkg.name}
                className={`relative rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl ${
                  pkg.highlight
                    ? 'bg-gradient-to-br from-amber-700 via-amber-600 to-amber-800 text-white shadow-xl shadow-amber-700/20'
                    : 'bg-white border-2 border-amber-100 shadow-lg'
                }`}
              >
                {pkg.highlight && (
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full uppercase tracking-wider">
                      {activeTab === 'daycare' ? 'Best Value' : 'Premium'}
                    </span>
                  </div>
                )}

                <div className="p-6">
                  {/* Package Header */}
                  <div className="mb-4">
                    <h4 className={`text-xl font-serif font-bold mb-1 ${pkg.highlight ? 'text-white' : 'text-amber-900'}`}>
                      {pkg.name}
                    </h4>
                    <p className={`text-sm italic ${pkg.highlight ? 'text-amber-100' : 'text-amber-600'}`}>
                      {pkg.tagline}
                    </p>
                  </div>

                  {/* Description */}
                  <p className={`mb-4 text-sm leading-relaxed ${pkg.highlight ? 'text-amber-50' : 'text-gray-600'}`}>
                    {pkg.description}
                  </p>

                  {/* Features */}
                  <div className="mb-4">
                    <ul className="space-y-1.5">
                      {pkg.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <svg
                            className={`w-4 h-4 flex-shrink-0 mt-0.5 ${pkg.highlight ? 'text-amber-200' : 'text-amber-600'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className={`text-xs ${pkg.highlight ? 'text-amber-50' : 'text-gray-600'}`}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing */}
                  <div className={`rounded-2xl p-4 ${pkg.highlight ? 'bg-white/10' : 'bg-amber-50'}`}>
                    <div className="space-y-2">
                      {pkg.pricing.map((price, i) => (
                        <div key={i} className="flex justify-between items-baseline">
                          <span className={`text-sm ${pkg.highlight ? 'text-amber-100' : 'text-gray-600'}`}>
                            {price.label}
                          </span>
                          <div className="text-right">
                            <span className={`text-lg font-bold ${pkg.highlight ? 'text-white' : 'text-amber-700'}`}>
                              {price.price}
                            </span>
                            {price.per && (
                              <span className={`text-xs ml-1 ${pkg.highlight ? 'text-amber-200' : 'text-gray-500'}`}>
                                {price.per}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ala Carte Services (shown with grooming) */}
        {activeTab === 'grooming' && (
          <div className="max-w-4xl mx-auto mb-16">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-serif font-bold text-amber-900 mb-2">
                {servicesData.alacarte.title}
              </h3>
              <p className="text-amber-600 text-sm">{servicesData.alacarte.subtitle}</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {servicesData.alacarte.items.map((item) => (
                <div
                  key={item.name}
                  className="bg-white rounded-2xl p-5 border-2 border-amber-100 hover:border-amber-300 hover:shadow-lg transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-amber-900">
                      {item.name}
                    </h4>
                    <span className="text-amber-600 font-bold whitespace-nowrap ml-2">
                      {item.price}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add-On Activities */}
        <div className="max-w-5xl mx-auto mb-16">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-serif font-bold text-amber-900 mb-2">
              {servicesData.addons.title}
            </h3>
            <p className="text-amber-600">{servicesData.addons.subtitle}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {servicesData.addons.items.map((addon) => (
              <div
                key={addon.name}
                className="bg-white rounded-2xl p-6 border-2 border-amber-100 hover:border-amber-300 hover:shadow-lg transition-all group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-bold text-amber-900 group-hover:text-amber-700 transition-colors">
                    {addon.name}
                  </h4>
                  <span className="text-amber-600 font-bold text-lg whitespace-nowrap ml-4">
                    {addon.price}
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{addon.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 rounded-3xl p-10 shadow-xl">
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-white mb-4">
            Ready to Book Your Pet's Stay?
          </h3>
          <p className="text-amber-100 mb-8 max-w-xl mx-auto">
            Application and evaluation required for daycare participation. Contact us to get started!
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <a
              href={bookingUrls.bangor}
              className="px-8 py-4 bg-white text-amber-700 font-bold rounded-full hover:bg-amber-50 transition-all shadow-lg"
            >
              Apply at Carden Kennels (Bangor)
            </a>
            <a
              href={bookingUrls.holden}
              className="px-8 py-4 bg-amber-900/30 text-white font-bold rounded-full border-2 border-white/30 hover:bg-amber-900/50 transition-all"
            >
              Apply at Uncommon Dog (Holden)
            </a>
          </div>
          <p className="text-amber-100">
            Questions? Call us at{' '}
            <a href={`tel:${contactPhone.replace(/[^0-9]/g, '')}`} className="font-semibold text-white underline hover:text-amber-200">
              {contactPhone}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

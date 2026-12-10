import type { Metadata } from 'next'
import Image from 'next/image'
import { Cormorant_Garamond, EB_Garamond, Pinyon_Script } from 'next/font/google'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { BOOKING_URL, PHONE, photos, included, tiers, faqs, history } from '@/data/long-lake-weddings'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, faq, offer, ref } from '@/lib/schema'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import ParkFaqRow from '@/components/property/lakeside/ParkFaqRow'
import '@/components/property/lakeside/parks-r7-phone.css'
import s from './weddings.module.css'

const cormorant = Cormorant_Garamond({
  weight: ['500', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-cormorant',
})

const garamond = EB_Garamond({
  weight: ['400'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-garamond',
})

const pinyon = Pinyon_Script({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-pinyon',
})

const PATH = '/long-lake-outdoor-center/weddings'

export const metadata: Metadata = {
  title: { absolute: 'Long Lake Weddings in Yankee Springs, Michigan' },
  description:
    'A 1939 lakeside camp wedding in Yankee Springs, Michigan. The lodge seats 120, cabins sleep 120, and weekend packages start at $3,800.',
  alternates: { canonical: PATH },
  openGraph: { ...og(PATH), images: [photos.coupleLakeshore.src] },
}

type Pic = { src: string; alt: string }

function Photo({ pic, className, sizes, dataAttr }: { pic: Pic; className: string; sizes: string; dataAttr?: Record<string, string> }) {
  return (
    <div className={`${s.photo} ${className}`} {...dataAttr}>
      <Image src={pic.src} alt={pic.alt} fill sizes={sizes} />
    </div>
  )
}

function Arch({ pic, caption, priority }: { pic: Pic; caption?: string; priority?: boolean }) {
  return (
    <div className={s.archSticky} data-ba-r7-wed-arch-wrap="">
      <div className={s.archWrap}>
        <div className={s.arch} data-ba-r7-wed-arch="">
          <Image src={pic.src} alt={pic.alt} fill sizes="(max-width: 1040px) 340px, 340px" priority={priority} />
        </div>
      </div>
      {caption && <span className={`${s.script} ${s.archCaption}`}>{caption}</span>}
    </div>
  )
}

const spaces = [
  {
    name: 'The Lakefront',
    pic: photos.coupleDock,
    body: 'Say your vows down at the lake, by the dock, with the water and the treeline behind you.',
  },
  {
    name: 'The Lodge',
    pic: photos.diningHall,
    body: 'The reception moves up to the timber-frame lodge: vaulted trusses, two stone fireplaces, and a full kitchen for your caterer.',
  },
  {
    name: 'The Cabins',
    pic: photos.cabinPorch,
    body: 'Nobody has to drive home. Your guests sleep in the cabins and bunkhouses, a short walk from the party.',
  },
]

export default function LongLakeWeddings() {
  return (
    <>
      <Navigation ctaLabel="Check Availability" ctaHref={BOOKING_URL} />
      <PageSchema
        url={PATH}
        name="Long Lake Weddings in Yankee Springs, Michigan"
        crumbName="Weddings"
        description="A 1939 lakeside camp wedding in Yankee Springs, Michigan. The lodge seats 120, cabins sleep 120, and weekend packages start at $3,800."
        crumbs={[{ name: 'Long Lake Outdoor Center', url: '/long-lake-outdoor-center' }]}
        image={photos.coupleLakeshore.src}
        mainEntity={`${ORIGIN}${PATH}#venue`}
        nodes={[
          {
            '@type': 'EventVenue',
            '@id': `${ORIGIN}${PATH}#venue`,
            name: 'Long Lake Outdoor Center',
            description: 'A rustic 1939 camp on a lake in the Michigan pines, between Grand Rapids and Kalamazoo. The whole property is yours for the wedding weekend.',
            url: `${ORIGIN}${PATH}`,
            image: `${ORIGIN}${photos.coupleLakeshore.src}`,
            telephone: '+1-616-644-9459',
            maximumAttendeeCapacity: 120,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 42.55,
              longitude: -85.4,
            },
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Yankee Springs',
              addressRegion: 'MI',
              addressCountry: 'US',
            },
          },
          {
            '@type': 'Service',
            '@id': `${ORIGIN}${PATH}#service`,
            name: 'Weddings at Long Lake Outdoor Center',
            serviceType: 'Wedding venue',
            provider: ref(ID.business),
            url: `${ORIGIN}${PATH}`,
            description: 'Exclusive use of the lodge, dining hall, 16 cabins, and 4 bunkhouses. Weekend packages and one-evening bookings are listed on this page.',
            offers: tiers.map((tier) =>
              offer({
                name: tier.year,
                price: tier.price.replace(/[^0-9.]/g, ''),
                url: tier.url,
                description: tier.note,
              }),
            ),
          },
          faq(PATH, faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <main data-ba-r7-weddings="" className={`${s.page} ${cormorant.variable} ${garamond.variable} ${pinyon.variable}`}>
        {/* Hero */}
        <section className={s.hero} data-ba-r7-wed-hero="">
          <Photo pic={photos.lakeDockWide} className={s.heroA} sizes="230px" />
          <Photo pic={photos.brideCabin} className={s.heroB} sizes="230px" />

          <div className={s.heroBox} data-ba-r7-wed-hero-box="">
            <span className={s.caps}>Yankee Springs, Michigan</span>
            <h1 className={s.display}>Long Lake Outdoor Center Weddings</h1>
            <span className={s.script}>where memories take root</span>
            <p>
              A rustic 1939 camp on a lake in the Michigan pines, between Grand Rapids and Kalamazoo.
              For your wedding weekend, the whole property is yours.
            </p>
            <div className={s.btnRow}>
              <a href={BOOKING_URL} className={`${s.outline} ${s.solid}`}>
                Check Availability
              </a>
              <a href={PHONE.href} className={s.outline}>
                Schedule a Tour
              </a>
            </div>
          </div>

          <Photo pic={photos.coupleLakeshore} className={s.heroC} sizes="(max-width: 720px) 100vw, 320px" dataAttr={{ 'data-ba-r7-wed-hero-photo': '' }} />
        </section>

        {/* The spaces, on deep green */}
        <section className={s.kraft} data-ba-r7-wed-spaces="">
          <span className={`${s.script} ${s.kraftIntro}`}>a glimpse into the pines</span>
          <div className={s.kraftGrid} data-ba-r7-wed-spaces-grid="">
            {spaces.map((space) => (
              <div key={space.name} className={s.kraftCard}>
                <h2 className={s.display}>{space.name}</h2>
                <div className={s.kraftFrame} data-ba-r7-wed-space-frame="">
                  <Image src={space.pic.src} alt={space.pic.alt} fill sizes="(max-width: 1040px) 100vw, 340px" />
                </div>
                <p>{space.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* The package */}
        <section className={s.section} data-ba-r7-wed-section="">
          <div className={s.inner}>
            <div className={s.sectionHead} data-ba-r7-wed-head="">
              <span className={s.script}>The weekend is yours</span>
              <h2 className={s.display}>The Wedding Package</h2>
              <p>The whole camp is yours from Friday at 3pm until 11am Sunday. Or book one evening, 3pm to midnight.</p>
            </div>

            <div className={`${s.withArch} ${s.withArchLeft}`} data-ba-r7-wed-with-arch="">
              <Arch pic={photos.brideCanoe} caption="friday to sunday" />
              <div className={s.packageStack}>
                <div className={s.packageBox} data-ba-r7-wed-package-box="">
                  <h3 className={s.display}>What’s Included</h3>
                  <ShowAllList total={included.length} visible={4} noun="inclusions">
                    <ul className={s.list}>
                      {included.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </ShowAllList>
                </div>
                <div className={s.priceBox} data-ba-r7-wed-price-box="">
                  <h3 className={s.display}>Pricing</h3>
                  <div className={s.tiers}>
                    {tiers.map((tier) => (
                      <div key={tier.year} className={s.tier}>
                        <span className={s.tierYear}>{tier.year}</span>
                        <span className={s.tierPrice}>{tier.price}</span>
                        <span className={s.tierNote}>{tier.note}</span>
                        {tier.url && (
                          <a href={tier.url} className={s.tierLink}>
                            Check dates
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className={s.priceFoot}>Cleaning is included. Pricing follows the year of your wedding.</p>
                  <a href={BOOKING_URL} className={`${s.outline} ${s.outlineLight}`}>
                    Check Availability
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* History */}
        <section className={s.section} data-ba-r7-wed-section="" style={{ paddingTop: 0 }}>
          <div className={`${s.inner} ${s.withArch}`} data-ba-r7-wed-with-arch="">
            <div className={s.historyText}>
              <PhoneLeadPhoto photo={photos.lodgeChimney} />
              <span className={s.script}>Since 1939</span>
              <h2 className={s.display}>Built by the Civilian Conservation Corps</h2>
              <PhoneReadMore height={108}>
                {history.map((para) => (
                  <p key={para.slice(0, 24)}>{para}</p>
                ))}
              </PhoneReadMore>
              <div className={s.historyPhotos}>
                <div className={s.historyPhoto} data-ba-r7-wed-history-photo="">
                  <Image src={photos.lodgePorch.src} alt={photos.lodgePorch.alt} fill sizes="(max-width: 1040px) 50vw, 360px" />
                </div>
                <div className={s.historyPhoto} data-ba-r7-wed-history-photo="">
                  <Image src={photos.lodgeFront.src} alt={photos.lodgeFront.alt} fill sizes="(max-width: 1040px) 50vw, 360px" />
                </div>
              </div>
            </div>
            <Arch pic={photos.diningHallTall} caption="the lodge" />
          </div>
        </section>

        {/* Camp map */}
        <section className={s.section} data-ba-r7-wed-section="" style={{ paddingTop: 0 }}>
          <div className={s.inner}>
            <div className={s.sectionHead} data-ba-r7-wed-head="">
              <span className={s.script}>Find your way</span>
              <h2 className={s.display}>The Camp Map</h2>
              <p>The ceremony spot by the lake, the lodge and kitchen, the bath house, and where everyone sleeps.</p>
            </div>
            <div className={s.mapFrame} data-ba-r7-wed-map-frame="">
              <Image
                src={photos.campMap.src}
                alt={photos.campMap.alt}
                width={2000}
                height={1125}
                sizes="(max-width: 1120px) 100vw, 1120px"
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className={s.section} data-ba-r7-wed-section="" style={{ paddingTop: 0 }}>
          <div className={s.inner}>
            <div className={s.sectionHead} data-ba-r7-wed-head="">
              <span className={s.script}>Good to know</span>
              <h2 className={s.display}>Questions Couples Ask</h2>
            </div>
            <div className={`${s.withArch} ${s.withArchLeft}`} data-ba-r7-wed-with-arch="">
              <Arch pic={photos.canoeVeil} caption="by the water" />
              <dl data-ba-r7-wed-faq-list="">
                {faqs.map((item) => (
                  <ParkFaqRow
                    key={item.q}
                    question={item.q}
                    className={s.faqItem}
                    titleClass=""
                    answerClass="m-0"
                  >
                    <p>{item.a}</p>
                  </ParkFaqRow>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Your story */}
        <section className={s.story} data-ba-r7-wed-story="">
          <PhoneLeadPhoto photo={photos.firePit} />
          <Photo pic={photos.fireplaceTall} className={s.storyA} sizes="120px" />
          <Photo pic={photos.cabinsLawn} className={s.storyB} sizes="220px" />
          <Photo pic={photos.firePit} className={s.storyC} sizes="180px" />
          <Photo pic={photos.pinePathTall} className={s.storyD} sizes="170px" />
          <Photo pic={photos.cabinFront} className={s.storyE} sizes="140px" />
          <Photo pic={photos.lakeDock} className={s.storyF} sizes="190px" />

          <div className={s.storyText}>
            <span className={s.script}>Your story belongs here</span>
            <h2 className={s.display}>Book Your Lakeside Wedding Weekend</h2>
            <p>
              Every love story is its own, and we can’t wait to host yours. Book your weekend, or reach
              out to schedule a tour of Long Lake Outdoor Center.
            </p>
            <p className={s.credit}>Wedding photos by Elle with Ellis and Indigo</p>
            <div className={s.btnRow}>
              <a href={BOOKING_URL} className={`${s.outline} ${s.solid}`}>
                Check Availability
              </a>
              <a href={PHONE.href} className={s.outline}>
                Call {PHONE.label}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

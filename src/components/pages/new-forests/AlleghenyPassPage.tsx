import Image from 'next/image'
import Footer from '@/components/Footer'
import PropertyHeader from '@/components/collection/PropertyHeader'
import PropertyFooter from '@/components/collection/PropertyFooter'
import CollectionBand from '@/components/collection/CollectionBand'
import UtilityLinks from '@/components/collection/UtilityLinks'
import { PageSchema } from '@/components/SchemaMarkup'
import { alleghenyDayUsePass as pass, PASS_PATH } from '@/content/defaults/allegheny-day-use-pass'
import { PHOTO_CREDITS } from '@/content/defaults/allegheny-photos'
import { LakesideShell, externalProps, pillPrimary } from '@/components/property/lakeside'
import { ALLEGHENY_BRAND, ALLEGHENY_CONTACT, ALLEGHENY_FOOTER_CONTACT, ALLEGHENY_NAV } from './AlleghenyPassFacts'
import { AlleghenyFooterGate, AlleghenyHeaderGate } from './AlleghenyShellGate'
import { PhotoCreditLine, WidgetTapTargets, CenterHero, CenterIntro, PhotoMosaic } from './model-layout'

const HUB = '/allegheny-national-forest'

/**
 * The 2027 Day Use Pass page, under the Allegheny hub: inner hero with the
 * name, a centred block with the fee, what it covers and how it works, one
 * centred Buy button into the booking app's date step, then a photo grid.
 * Every word comes from src/content/defaults/allegheny-day-use-pass.ts.
 */
export default function AlleghenyPassPage() {
  return (
    <main data-ba-allegheny-page="" className="min-h-screen">
      <AlleghenyHeaderGate ctaUrl={pass.buy.url}>
        <PropertyHeader brand={ALLEGHENY_BRAND} links={ALLEGHENY_NAV} cta={{ label: 'Buy the Pass', url: pass.buy.url, kind: 'external' }} />
      </AlleghenyHeaderGate>
      <PageSchema
        url={PASS_PATH}
        name={pass.seo.title}
        crumbName={pass.name}
        crumbs={[{ name: 'Allegheny National Forest', url: HUB }]}
        description={pass.seo.description}
        image={pass.hero.src}
      />

      <WidgetTapTargets />
      <LakesideShell>
        <CenterHero photo={pass.hero} title={pass.name} compact />

        <CenterIntro id="pass" heading="Day use pass for the Allegheny National Forest" paragraphs={[pass.summary]} centerText>
          <figure className="mt-8 flex flex-col items-center gap-6">
            <Image
              src={pass.art.src}
              alt={pass.art.alt}
              width={pass.art.width}
              height={pass.art.height}
              unoptimized
              priority
              sizes="(min-width: 768px) 480px, 100vw"
              className="h-auto w-full max-w-[420px] rounded-md shadow-[0_16px_50px_-20px_rgba(0,0,0,0.4)]"
            />
            <Image src={pass.logo.src} alt={pass.logo.alt} width={pass.logo.width} height={pass.logo.height} unoptimized sizes="120px" className="h-auto w-[104px] md:w-[120px]" />
          </figure>

          <p className="mt-8 text-center text-lake-ink">
            <span className="font-lake-serif text-[56px] leading-none md:text-[72px]">{pass.price}</span>{' '}
            <span className="text-[16px] text-lake-mute md:text-[17px]">{pass.priceNote}</span>
          </p>

          <div className="mx-auto mt-8 w-fit max-w-full">
          <p className="text-[16px] font-semibold text-lake-ink md:text-[17px]">What the pass covers:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-lake-moss">
            {pass.covers.map((c) => (
              <li key={c.label} className="text-[16px] leading-[1.6] text-lake-mute md:text-[17px]">
                <span className="font-medium text-lake-ink">{c.label}:</span> {c.value}
              </li>
            ))}
          </ul>

          <p className="mt-8 text-[16px] font-semibold text-lake-ink md:text-[17px]">How it works:</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 marker:text-lake-mute">
            {pass.steps.map((step) => (
              <li key={step} className="text-[16px] leading-[1.6] text-lake-mute md:text-[17px]">
                {step}
              </li>
            ))}
          </ol>
          </div>

          <div className="mt-10 flex justify-center">
            <a href={pass.buy.url} {...externalProps(pass.buy.url)} className={`${pillPrimary} w-full sm:w-auto`}>
              {pass.buy.label}
            </a>
          </div>
        </CenterIntro>

        <PhotoMosaic photos={pass.mosaic} />
        <PhotoCreditLine credits={PHOTO_CREDITS} />
      </LakesideShell>

      <AlleghenyFooterGate
        ctaUrl={pass.buy.url}
        ctaExternal
        companyFooter={
          <Footer
            phoneHref={ALLEGHENY_CONTACT.phoneHref}
            phoneDisplay={ALLEGHENY_CONTACT.phoneDisplay}
            email={ALLEGHENY_CONTACT.email}
          />
        }
      >
        <UtilityLinks />
        <CollectionBand current={HUB} />
        <PropertyFooter contact={ALLEGHENY_FOOTER_CONTACT} current={HUB} />
      </AlleghenyFooterGate>
    </main>
  )
}

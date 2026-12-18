'use client'

/**
 * Shared uniform search-and-filter listing for the 12 experience categories,
 * mounted in two layouts:
 * - "grouped" on /experiences/categories (one bar above "Browse by Activity"
 *   and "More Ways to Spend a Day"; empty groups fold away until cleared)
 * - "flat" on /experiences "Browse by Experience" (filters kept local so the
 *   page URL stays owned by #all-recreation-areas)
 */

import { useMemo, type ReactNode } from 'react'
import { ListingBar, ListingEmptyState, useListing } from '@/components/listing'
import CardRowView, { type CardRowItem } from '@/components/property/lakeside/CardRowView'
import { bandTint, bandWhite, frame } from '@/components/property/lakeside/styles'
import { useBaV2 } from '@/lib/ba-preview'
import {
  EXPERIENCE_CATEGORY_FEATURES,
  EXPERIENCE_CATEGORY_LISTING_ITEMS,
  type ExperienceCategoryListingItem,
} from '@/lib/experience-categories-listing'

export interface ExperienceCategoriesListingProps {
  mode: 'grouped' | 'flat'
  /** Set true ONLY on /experiences/categories; false on /experiences. */
  syncUrl?: boolean
  /** Server-rendered SectionHeader for "Browse by Activity" (grouped mode). */
  activityHeader?: ReactNode
  /** Server-rendered SectionHeader for "More Ways to Spend a Day" (grouped mode). */
  moreHeader?: ReactNode
}

const EXPERIENCE_CATEGORY_QUICK_IDS = EXPERIENCE_CATEGORY_FEATURES.map((f) => f.id)

function toCardItem(item: ExperienceCategoryListingItem, includeBlurb: boolean): CardRowItem {
  return {
    key: item.slug,
    title: item.name,
    meta: `${item.count} locations`,
    ...(includeBlurb ? { body: item.blurb } : {}),
    photo: { src: item.image, alt: item.name },
    href: item.href,
    linkLabel: 'Explore',
  }
}

export default function ExperienceCategoriesListing({
  mode,
  syncUrl = false,
  activityHeader,
  moreHeader,
}: ExperienceCategoriesListingProps) {
  const v2 = useBaV2()

  const listing = useListing({
    items: EXPERIENCE_CATEGORY_LISTING_ITEMS,
    features: EXPERIENCE_CATEGORY_FEATURES,
    quickFeatureIds: EXPERIENCE_CATEGORY_QUICK_IDS,
    maxQuickChips: 4,
    syncUrl: v2 && syncUrl,
    enableDriveTimes: false,
    noun: ['experience', 'experiences'],
  })

  const initialActivity = useMemo(
    () => EXPERIENCE_CATEGORY_LISTING_ITEMS.filter((c) => c.section === 'activity'),
    [],
  )
  const initialMore = useMemo(
    () => EXPERIENCE_CATEGORY_LISTING_ITEMS.filter((c) => c.section === 'more'),
    [],
  )

  const shownActivity = useMemo(
    () => listing.shown.filter((c) => c.section === 'activity'),
    [listing.shown],
  )
  const shownMore = useMemo(
    () => listing.shown.filter((c) => c.section === 'more'),
    [listing.shown],
  )

  const bar = (
    <div data-ba-v2-only="">
      <ListingBar
        listing={listing}
        defaultGroupLabel="Experience type"
        placeholder="Search experiences, parks or states"
        shortPlaceholder="Experience, park or state"
        searchAriaLabel="Search experiences, parks or states"
        toolbarAriaLabel="Filter experiences"
        suggestionsHeading="Experiences"
        noun={['experience', 'experiences']}
        enableDriveTimes={false}
      />
    </div>
  )

  if (mode === 'flat') {
    if (!v2) {
      return (
        <CardRowView
          columns={3}
          shape="wide"
          items={EXPERIENCE_CATEGORY_LISTING_ITEMS.map((c) => toCardItem(c, false))}
        />
      )
    }

    return (
      <div data-ba-listing-root="">
        {bar}
        {listing.shown.length === 0 ? (
          <ListingEmptyState onClear={listing.clearAll} showCompanyPhone />
        ) : (
          <CardRowView
            columns={3}
            shape="wide"
            phoneSwipe
            resetKey={listing.filterResetKey}
            items={listing.shown.map((c) => toCardItem(c, false))}
          />
        )}
      </div>
    )
  }

  // Grouped mode (/experiences/categories): ?v=1 stays completely untouched.
  if (!v2) {
    return (
      <>
        <section id="activity-categories" className={`py-14 md:py-24 lg:py-[120px] ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            {activityHeader}
            <div className="mt-10">
              <CardRowView
                columns={2}
                shape="wide"
                phoneSwipe
                items={initialActivity.map((c) => toCardItem(c, true))}
              />
            </div>
          </div>
        </section>

        <section className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line`}>
          <div className={frame}>
            {moreHeader}
            <div className="mt-10">
              <CardRowView
                columns={3}
                shape="wide"
                items={initialMore.map((c) => toCardItem(c, false))}
              />
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <div data-ba-listing-root="" id="activity-categories" className="scroll-mt-28">
      <div data-ba-v2-only="" className={`pb-2 pt-14 md:pt-20 ${bandWhite}`}>
        <div className={frame}>{bar}</div>
      </div>

      {listing.shown.length === 0 ? (
        <section className={`pb-14 pt-2 md:pb-20 ${bandWhite}`}>
          <div className={frame}>
            <ListingEmptyState onClear={listing.clearAll} showCompanyPhone />
          </div>
        </section>
      ) : (
        <>
          {shownActivity.length > 0 ? (
            <section data-ba-category-group="activity" className={`pb-14 pt-4 md:pb-20 md:pt-6 ${bandWhite}`}>
              <div className={frame}>
                {activityHeader}
                <div className="mt-10">
                  <CardRowView
                    columns={2}
                    shape="wide"
                    phoneSwipe
                    resetKey={listing.filterResetKey}
                    items={shownActivity.map((c) => toCardItem(c, true))}
                  />
                </div>
              </div>
            </section>
          ) : null}

          {shownMore.length > 0 ? (
            <section
              data-ba-category-group="more"
              className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line`}
            >
              <div className={frame}>
                {moreHeader}
                <div className="mt-10">
                  <CardRowView
                    columns={3}
                    shape="wide"
                    phoneSwipe
                    resetKey={listing.filterResetKey}
                    items={shownMore.map((c) => toCardItem(c, false))}
                  />
                </div>
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  )
}

/**
 * All 12 experience category details joined in one pure export.
 * PURE: relative .ts imports only (tests and place-directory load this directly).
 */

import { CORE_CATEGORY_DETAILS } from './experience-category-core.ts'
import { ACTIVITY_CATEGORY_DETAILS } from './experience-category-water.ts'
import { STAY_CATEGORY_DETAILS } from './experience-category-stays.ts'
import type { ExperienceCategoryDetail } from './experience-category-types.ts'

export type {
  CategoryExperienceEntry,
  CategoryFact,
  CategoryFaq,
  CategoryStep,
  ExperienceCategoryDetail,
} from './experience-category-types.ts'

export const EXPERIENCE_CATEGORY_DETAILS: Record<string, ExperienceCategoryDetail> = {
  ...CORE_CATEGORY_DETAILS,
  ...ACTIVITY_CATEGORY_DETAILS,
  ...STAY_CATEGORY_DETAILS,
}

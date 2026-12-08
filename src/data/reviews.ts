/**
 * Verified Google Business Profile reviews for BA Services, Inc.
 * Place ID: ChIJ7xmBfvtLrkwR-CotgOGx6C8 (1257 Hammond St, Bangor, ME 04401)
 * Pulled verbatim from Google Places API v1 on 2026-12-02.
 * Never alter reviewer wording or invent quotes.
 */

export const BA_GOOGLE_PLACE_ID = 'ChIJ7xmBfvtLrkwR-CotgOGx6C8'
export const BA_GOOGLE_MAPS_URL = 'https://www.google.com/maps?cid=3452204696455686904'
export const BA_GOOGLE_WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${BA_GOOGLE_PLACE_ID}`

export interface VerifiedReview {
  id: string
  author: string
  rating: number
  date: string
  dateLabel: string
  body: string
  googleMapsUri: string
  parkMentioned?: {
    name: string
    href: string
  }
}

export const VERIFIED_GOOGLE_REVIEWS: VerifiedReview[] = [
  {
    id: 'pam-brandenburg-2024',
    author: 'Pam Brandenburg',
    rating: 5,
    date: '2024-06-24',
    dateLabel: 'June 2024',
    body: 'Just wanted to give a shout out to John Lee and Jeremy at the Tipsaw campground. It was so refreshing to see these two young men go out of their way and work so hard for the campground. On a Sunday morning in a heavy rain storm they were out helping a fellow camper bring in a stuck slide. Very impressed!!  just wanted to send a “thank you” to them for keeping the campground looking great. Keep up the great work.',
    googleMapsUri:
      'https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sChdDSUhNMG9nS0VJQ0FnSURMd0lMTzlRRRAB!2m1!1s0x4cae4bfb7e8119ef:0x2fe8b1e1802d2af8',
    parkMentioned: {
      name: 'Tipsaw Lake Recreation Area',
      href: '/tipsaw-lake-recreation-area',
    },
  },
  {
    id: 'deron-king-2023',
    author: 'Deron King',
    rating: 5,
    date: '2023-05-06',
    dateLabel: 'May 2023',
    body: 'Great service, honest as the day is long. Highly recommended!!!',
    googleMapsUri:
      'https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sChZDSUhNMG9nS0VJQ0FnSURSci1ySlpBEAE!2m1!1s0x4cae4bfb7e8119ef:0x2fe8b1e1802d2af8',
  },
  {
    id: 'joan-ware-2021',
    author: 'Joan Ware',
    rating: 5,
    date: '2021-10-15',
    dateLabel: 'October 2021',
    body: 'Favorite place to camp. Wish Cornith was open all year.',
    googleMapsUri:
      'https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sChZDSUhNMG9nS0VJQ0FnSUQ2el9uZmFnEAE!2m1!1s0x4cae4bfb7e8119ef:0x2fe8b1e1802d2af8',
    parkMentioned: {
      name: 'Corinth Recreation Area',
      href: '/experiences/corinth-recreation-area',
    },
  },
]

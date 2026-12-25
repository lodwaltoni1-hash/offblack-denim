import type { CollectionMeta } from '../types';

/**
 * Replace pending merchant fields below with verified business details before live commercial launch.
 */
export const BRAND_CONFIG = {
  name: 'OFFBLACK',
  fullName: 'OFFBLACK DENIM',
  tagline: 'Not Made To Fit In.',
  supportingLine: 'Denim for those who move differently.',
  dropLabel: 'DROP 01',
  currency: 'INR',
  freeShippingThresholdInr: 1200,
  flatShippingInr: 79,
  dispatchRegion: 'India',
  // Unprovided merchant contact/legal fields are explicitly flagged instead of fabricated.
  supportEmail: 'Configure before launch (support email pending)',
  studioLocation: 'India — Studio address pending launch setup',
  instagramHandle: 'Instagram handle pending launch setup',
  businessNotice: 'Merchant legal entity name, GST registration, and verified contact channels should be added prior to commercial launch.',
  palette: [
    { name: 'Deep Black', hex: '#0B0B0C', ink: '#EAE8E3' },
    { name: 'Washed Charcoal', hex: '#1A1B1D', ink: '#EAE8E3' },
    { name: 'Concrete Grey', hex: '#4A4B4F', ink: '#EAE8E3' },
    { name: 'Muted Silver', hex: '#B8BCC2', ink: '#0B0B0C' },
    { name: 'Off-White', hex: '#EAE8E3', ink: '#0B0B0C' },
  ],
};

export const COLLECTION_CATALOG: CollectionMeta[] = [
  {
    slug: 'wide-leg-denim',
    title: 'Wide-Leg Denim',
    eyebrow: '01 / SILHOUETTE',
    description: 'Signature relaxed proportions engineered to fall cleanly from hip to hem with grounded volume.',
    image: '/images/charcoal-000.webp',
  },
  {
    slug: 'vintage-collection',
    title: 'Vintage Collection',
    eyebrow: '02 / WASH ARCHIVE',
    description: 'Enzyme-aged finishes, horizontal thigh fading, and lived-in twill texture inspired by archive denim.',
    image: '/images/indigo-front-ref.webp',
  },
  {
    slug: 'washed-black-collection',
    title: 'Washed Black',
    eyebrow: '03 / MONOCHROME',
    description: 'Charcoal-black pigments softened through multi-stage stone and enzyme washes for muted silver depth.',
    image: '/images/charcoal-detail-front.webp',
  },
  {
    slug: 'graphic-denim',
    title: 'Graphic Denim',
    eyebrow: '04 / EDITION PRINT',
    description: 'Restrained tonal coordinate prints and architectural markings layered lightly over washed twill.',
    image: '/images/graphic-stencil-000.webp',
  },
  {
    slug: 'limited-editions',
    title: 'Limited Editions',
    eyebrow: '05 / SMALL BATCH',
    description: 'Experimental dye studies and seasonal capsule runs released in disciplined, numbered quantities.',
    image: '/images/obsidian-000.webp',
  },
  {
    slug: 'new-arrivals',
    title: 'New Arrivals',
    eyebrow: '06 / DROP 01',
    description: 'The inaugural OFFBLACK denim drop anchored by the Off-Duty Wide-Leg silhouette in two core washes.',
    image: '/images/campaign-secondary.webp',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

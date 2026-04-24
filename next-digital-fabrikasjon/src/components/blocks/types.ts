import type { PortableTextBlock } from '@portabletext/types'
import type { SanityImageSource } from '@sanity/image-url/dist/types/types'

// Resolved internal reference (page or course) returned by GROQ dereference
export interface ResolvedPageRef {
  _id: string
  slug: { current: string }
  orgSlug: string
}

// Base block type with _key and _type
export interface BaseBlock {
  _key: string
  _type: string
}

// Sanity image with optional metadata
export interface SanityImage {
  _type: 'image'
  asset: SanityImageSource
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
  alt?: string
  caption?: string
}

// Hero Block
export interface HeroBlockProps extends BaseBlock {
  _type: 'heroBlock'
  title: string
  subtitle?: string
  backgroundImage?: SanityImage
  alignment?: 'left' | 'center' | 'right'
}

// Text Block
export interface TextBlockProps extends BaseBlock {
  _type: 'textBlock'
  heading?: string
  content: PortableTextBlock[]
  headingSize?: '16' | '20' | '30'
  textColor?: string
  contentColor?: string
}

// Image Block
export interface ImageBlockProps extends BaseBlock {
  _type: 'imageBlock'
  image: SanityImage
  alt?: string
  caption?: string
  size?: 'small' | 'medium' | 'large' | 'full'
  alignment?: 'left' | 'center' | 'right'
}

// Image Gallery Block
export interface GalleryImage extends SanityImage {
  _key?: string
  alt?: string
  caption?: string
}

export interface ImageGalleryBlockProps extends BaseBlock {
  _type: 'imageGalleryBlock'
  heading?: string
  images: GalleryImage[]
  columns?: 2 | 3 | 4
}

// CTA Block
export interface CtaBlockProps extends BaseBlock {
  _type: 'ctaBlock'
  heading?: string
  text?: string
  buttonText: string
  buttonLink?: string
  style?: 'primary' | 'secondary' | 'outline'
}

// Video Block
export interface VideoBlockProps extends BaseBlock {
  _type: 'videoBlock'
  title?: string
  videoUrl: string
  caption?: string
}

// Accordion Block
export interface AccordionItem {
  _key: string
  question: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any[]
}

export interface AccordionBlockProps extends BaseBlock {
  _type: 'accordionBlock'
  heading?: string
  items: AccordionItem[]
}

// Card Grid Block
export interface CardItem {
  _key: string
  icon?: SanityImage
  title: string
  description?: string
  pageRef?: ResolvedPageRef
  link?: string
}

export interface CardGridBlockProps extends BaseBlock {
  _type: 'cardGridBlock'
  heading?: string
  cards: CardItem[]
  columns?: 2 | 3 | 4
}

// Divider Block
export interface DividerBlockProps extends BaseBlock {
  _type: 'dividerBlock'
  style?: 'line' | 'dots' | 'space'
}

// Version List Block
export interface VersionListItem {
  _key: string
  title: string
  description?: PortableTextBlock[]
  image?: SanityImage
  pageRef?: ResolvedPageRef
  link?: string
}

export interface VersionListBlockProps extends BaseBlock {
  _type: 'versionListBlock'
  heading?: string
  headingAlignment?: 'left' | 'center' | 'right'
  selectLabel?: string
  items: VersionListItem[]
}

// Guide Block
export interface GuideInfoBox {
  title?: string
  items: string[]
}

export interface GuideCourseLink {
  label?: string
  courseRef?: ResolvedPageRef
  href?: string
}

export interface GuideStep {
  _key: string
  title: string
  content: PortableTextBlock[]
  infoBox?: GuideInfoBox
  courseLink?: GuideCourseLink
}

export interface GuideBlockProps extends BaseBlock {
  _type: 'guideBlock'
  icon?: SanityImage
  steps: GuideStep[]
}

// Material Card Block
export interface MaterialSpec {
  _key: string
  label: string
  value: string
}

export interface MaterialItem {
  _key: string
  name: string
  image?: SanityImage
  specs: MaterialSpec[]
  fordeler: string[]
  ulemper: string[]
  anbefalingBruk: string[]
}

export interface MaterialCardBlockProps extends BaseBlock {
  _type: 'materialCardBlock'
  heading?: string
  intro?: string
  materials: MaterialItem[]
}

// Text Image Block
export interface TextImageBlockProps extends BaseBlock {
  _type: 'textImageBlock'
  heading?: string
  content: PortableTextBlock[]
  image: SanityImage
  imagePosition?: 'left' | 'right'
}

// Staff Grid Block
export interface StaffMember {
  _key: string
  name: string
  role?: string
  education?: string
  location?: string
  photo?: SanityImage
  contact?: string
}

export interface StaffGridBlockProps extends BaseBlock {
  _type: 'staffGridBlock'
  heading?: string
  intro?: string
  staff: StaffMember[]
}

// Course Link Block
export interface CourseLinkBlockProps extends BaseBlock {
  _type: 'courseLinkBlock'
  label: string
  buttonLabel?: string
  icon?: SanityImage
  courseRef?: ResolvedPageRef
  href?: string
}

// Numbered List Block
export interface NumberedListItem {
  _key: string
  text?: PortableTextBlock[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content?: any[]
}

export interface NumberedListBlockProps extends BaseBlock {
  _type: 'numberedListBlock'
  items: NumberedListItem[]
}

// Tabs Block
export interface TabItem {
  _key: string
  title: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any[]
}

export interface TabsBlockProps extends BaseBlock {
  _type: 'tabsBlock'
  tabs: TabItem[]
}

// Union type of all blocks
export type PageBlock =
  | HeroBlockProps
  | TextBlockProps
  | ImageBlockProps
  | ImageGalleryBlockProps
  | CtaBlockProps
  | VideoBlockProps
  | AccordionBlockProps
  | CardGridBlockProps
  | DividerBlockProps
  | VersionListBlockProps
  | GuideBlockProps
  | MaterialCardBlockProps
  | StaffGridBlockProps
  | TextImageBlockProps
  | CourseLinkBlockProps
  | TabsBlockProps
  | NumberedListBlockProps
export type Settings = Record<string, string>;

export type Coach = {
  id: string;
  name: string;
  slug: string;
  role_type: "coach" | "expert" | "speaker";
  photo: string | null;
  bio: string | null;
  specialisation: string | null;
  certifications: string | null;
  instagram: string | null;
  other_link: string | null;
  sort_order: number;
  published: boolean;
  is_placeholder: boolean;
};

export type Partner = {
  id: string;
  name: string;
  slug: string;
  tier: "event_partner" | "sponsor" | "partner";
  logo: string | null;
  description: string | null;
  announcement: string | null;
  website: string | null;
  instagram: string | null;
  sort_order: number;
  published: boolean;
};

export type EventRow = {
  id: string;
  slug: string;
  title: string;
  presented_by: string | null;
  category: string;
  tagline: string | null;
  summary: string | null;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  time_note: string | null;
  venue: string | null;
  city: string | null;
  cover_image: string | null;
  video_url: string | null;
  schedule: string | null;
  faqs: string | null;
  capacity: number | null;
  registration_open: boolean;
  is_featured: boolean;
  published: boolean;
  is_placeholder: boolean;
};

export type EventWithRelations = EventRow & {
  coaches: Coach[];
  partners: Partner[];
};

export type Talk = {
  id: string;
  title: string;
  speaker_id: string | null;
  description: string | null;
  starts_at: string | null;
  venue: string | null;
  cover_image: string | null;
  recording_url: string | null;
  published: boolean;
  is_placeholder: boolean;
  speaker?: Coach | null;
};

export type Workout = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  image: string | null;
  difficulty: string;
  duration: string | null;
  schedule: string | null;
  sort_order: number;
  published: boolean;
  is_placeholder: boolean;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  body: string | null;
  cover_image: string | null;
  author_id: string | null;
  author_name: string | null;
  published_at: string;
  published: boolean;
  is_placeholder: boolean;
};

export type Story = {
  id: string;
  title: string;
  body: string | null;
  image: string | null;
  video_url: string | null;
  published: boolean;
  created_at: string;
};

export type Testimonial = {
  id: string;
  name: string;
  quote: string;
  context: string | null;
  photo: string | null;
  approved: boolean;
};

export type GalleryImage = {
  id: string;
  image_url: string;
  caption: string | null;
  album: "community" | "instagram" | "event";
  event_id: string | null;
  link_url: string | null;
  sort_order: number;
};

export type ActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, string>;
} | null;

/**
 * Admin resource definitions. Every content type in the dashboard is described here,
 * and the generic list, form and save logic is driven by these definitions.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "longtext"
  | "number"
  | "datetime"
  | "select"
  | "boolean"
  | "image"
  | "url"
  | "email"
  | "ref"
  | "multi";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** ref / multi: table to pick from and the column to display */
  refTable?: string;
  refLabel?: string;
  /** multi: join table and its two foreign key columns */
  joinTable?: string;
  joinSelf?: string;
  joinOther?: string;
  /** Auto-fill from another field (slug from title) */
  slugFrom?: string;
  default?: string | number | boolean;
  half?: boolean;
  readOnly?: boolean;
};

export type ColumnDef = {
  key: string;
  label: string;
  kind?: "text" | "date" | "datetime" | "boolean" | "image" | "badge";
};

export type ResourceDef = {
  key: string;
  table: string;
  label: string;
  singular: string;
  group: "Content" | "People" | "Inbox" | "Media";
  description?: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  order: { column: string; ascending: boolean };
  select?: string;
  searchColumns?: string[];
  canCreate?: boolean;
  canEdit?: boolean;
  canExport?: boolean;
  filter?: { param: string; column: string; refTable: string; refLabel: string; label: string };
};

const yesNo = (name: string, label: string, def = true, hint?: string): FieldDef => ({ name, label, type: "boolean", default: def, half: true, hint });

export const RESOURCES: ResourceDef[] = [
  {
    key: "events",
    table: "events",
    label: "Events",
    singular: "Event",
    group: "Content",
    description: "Create and manage events, their coaches, partners and registration settings.",
    order: { column: "starts_at", ascending: false },
    searchColumns: ["title", "venue", "city"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "cover_image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "starts_at", label: "Date", kind: "datetime" },
      { key: "venue", label: "Venue" },
      { key: "registration_open", label: "Registration", kind: "boolean" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Event title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "title", hint: "Leave blank to create from the title." },
      { name: "presented_by", label: "Presented by line", type: "text", placeholder: "Presented by FitForPurpose and Market Square" },
      { name: "category", label: "Category", type: "text", required: true, default: "Community Workout", half: true, hint: "e.g. Community Workout, Special Edition, Talk" },
      { name: "tagline", label: "Event message", type: "text", half: true, placeholder: "Come earn your Christmas feast..." },
      { name: "summary", label: "Short summary", type: "textarea", hint: "Shown on event cards." },
      { name: "description", label: "Full description", type: "longtext", hint: "Separate paragraphs with a blank line." },
      { name: "starts_at", label: "Starts", type: "datetime", required: true, half: true, hint: "Nigeria time (WAT)" },
      { name: "ends_at", label: "Ends", type: "datetime", half: true },
      { name: "time_note", label: "Time label", type: "text", half: true, placeholder: "8 AM prompt" },
      { name: "capacity", label: "Capacity", type: "number", half: true, hint: "Leave blank for unlimited." },
      { name: "venue", label: "Venue", type: "text", half: true },
      { name: "city", label: "City", type: "text", half: true },
      { name: "cover_image", label: "Cover image", type: "image" },
      { name: "video_url", label: "Highlight video (YouTube link)", type: "url" },
      { name: "schedule", label: "Schedule", type: "longtext", hint: "One item per line, e.g. 08:00 | Warm up. Leave blank if not confirmed." },
      { name: "faqs", label: "FAQs", type: "longtext", hint: "Question on the first line, answer below. Separate each FAQ with a blank line." },
      { name: "coaches", label: "Featured coaches", type: "multi", refTable: "coaches", refLabel: "name", joinTable: "event_coaches", joinSelf: "event_id", joinOther: "coach_id" },
      { name: "partners", label: "Event partners", type: "multi", refTable: "partners", refLabel: "name", joinTable: "event_partners", joinSelf: "event_id", joinOther: "partner_id" },
      yesNo("registration_open", "Registration open"),
      yesNo("is_featured", "Featured on homepage", false),
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "registrations",
    table: "event_registrations",
    label: "Registrations",
    singular: "Registration",
    group: "Inbox",
    description: "Everyone who registered for an event. Update attendance and export to CSV.",
    select: "*, events(title)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["full_name", "email", "phone", "reference"],
    canEdit: true,
    canExport: true,
    filter: { param: "event", column: "event_id", refTable: "events", refLabel: "title", label: "All events" },
    columns: [
      { key: "reference", label: "Ref" },
      { key: "full_name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "events.title", label: "Event" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "created_at", label: "Registered", kind: "datetime" },
    ],
    fields: [
      { name: "reference", label: "Booking reference", type: "text", readOnly: true, half: true },
      { name: "event_id", label: "Event", type: "ref", refTable: "events", refLabel: "title", required: true, half: true },
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true, half: true },
      { name: "phone", label: "Phone", type: "text", required: true, half: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "registered", label: "Registered" },
          { value: "attended", label: "Attended" },
          { value: "cancelled", label: "Cancelled" },
        ],
      },
    ],
  },
  {
    key: "workouts",
    table: "workouts",
    label: "Workouts",
    singular: "Workout",
    group: "Content",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["title", "category"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "category", label: "Category" },
      { key: "difficulty", label: "Level" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "title" },
      { name: "category", label: "Category", type: "text", required: true, half: true, hint: "e.g. Group Workouts, Strength Training, Cardio" },
      {
        name: "difficulty",
        label: "Difficulty",
        type: "select",
        half: true,
        default: "All levels",
        options: ["All levels", "Beginner", "Intermediate", "Advanced"].map((v) => ({ value: v, label: v })),
      },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "duration", label: "Duration", type: "text", half: true, placeholder: "45 minutes" },
      { name: "schedule", label: "Schedule", type: "text", half: true, placeholder: "Saturdays, 7 AM" },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "coaches",
    table: "coaches",
    label: "Coaches & Experts",
    singular: "Profile",
    group: "People",
    description: "Coaches, wellness professionals, nutrition experts and guest speakers.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name", "specialisation"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "photo", label: "", kind: "image" },
      { key: "name", label: "Name" },
      { key: "role_type", label: "Role", kind: "badge" },
      { key: "specialisation", label: "Specialisation" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      {
        name: "role_type",
        label: "Role",
        type: "select",
        half: true,
        default: "coach",
        options: [
          { value: "coach", label: "Coach" },
          { value: "expert", label: "Expert" },
          { value: "speaker", label: "Guest speaker" },
        ],
      },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name" },
      { name: "photo", label: "Professional photograph", type: "image" },
      { name: "specialisation", label: "Specialisation", type: "text" },
      { name: "bio", label: "Biography", type: "longtext", hint: "Only use details confirmed by the person." },
      { name: "certifications", label: "Certifications", type: "textarea" },
      { name: "instagram", label: "Instagram handle or link", type: "text", half: true, placeholder: "@handle" },
      { name: "other_link", label: "Website or other link", type: "url", half: true },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "talks",
    table: "talks",
    label: "Talks",
    singular: "Talk",
    group: "Content",
    select: "*, coaches(name)",
    order: { column: "starts_at", ascending: false },
    searchColumns: ["title"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "cover_image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "coaches.name", label: "Speaker" },
      { key: "starts_at", label: "Date", kind: "datetime" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "speaker_id", label: "Speaker", type: "ref", refTable: "coaches", refLabel: "name", half: true },
      { name: "starts_at", label: "Date and time", type: "datetime", half: true },
      { name: "venue", label: "Venue or platform", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "cover_image", label: "Cover image", type: "image" },
      { name: "recording_url", label: "Recording link", type: "url", hint: "For past talks." },
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "articles",
    table: "articles",
    label: "Nutrition Articles",
    singular: "Article",
    group: "Content",
    order: { column: "published_at", ascending: false },
    searchColumns: ["title", "category"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "cover_image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "category", label: "Category" },
      { key: "published_at", label: "Date", kind: "date" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "title" },
      { name: "category", label: "Category", type: "text", required: true, default: "Healthy Eating", half: true },
      { name: "published_at", label: "Publish date", type: "datetime", half: true },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "body", label: "Article", type: "longtext", hint: "Separate paragraphs with a blank line. Avoid unverified medical claims." },
      { name: "cover_image", label: "Cover image", type: "image" },
      { name: "author_id", label: "Expert author", type: "ref", refTable: "coaches", refLabel: "name", half: true },
      { name: "author_name", label: "Author name shown", type: "text", half: true },
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "stories",
    table: "community_stories",
    label: "Community Stories",
    singular: "Story",
    group: "Content",
    order: { column: "created_at", ascending: false },
    searchColumns: ["title"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "created_at", label: "Added", kind: "date" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Story", type: "longtext" },
      { name: "image", label: "Image", type: "image" },
      { name: "video_url", label: "Video (YouTube link)", type: "url" },
      yesNo("published", "Published"),
    ],
  },
  {
    key: "testimonials",
    table: "testimonials",
    label: "Testimonials",
    singular: "Testimonial",
    group: "Content",
    description: "Visitors submit these from the site. Only approved ones appear publicly.",
    order: { column: "created_at", ascending: false },
    searchColumns: ["name", "quote"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "name", label: "Name" },
      { key: "quote", label: "Quote" },
      { key: "context", label: "Event" },
      { key: "approved", label: "Approved", kind: "boolean" },
      { key: "created_at", label: "Received", kind: "date" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "context", label: "Event or session", type: "text", half: true },
      { name: "quote", label: "Testimonial", type: "textarea", required: true },
      { name: "photo", label: "Photo", type: "image" },
      yesNo("approved", "Approved (show on site)", false, "Only approve real testimonials from real members, with their permission."),
    ],
  },
  {
    key: "gallery",
    table: "gallery_images",
    label: "Photo Gallery",
    singular: "Photo",
    group: "Media",
    description: "Community photos, event galleries and the Instagram section.",
    select: "*, events(title)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["caption"],
    canCreate: true,
    canEdit: true,
    filter: { param: "album", column: "album", refTable: "", refLabel: "", label: "All albums" },
    columns: [
      { key: "image_url", label: "", kind: "image" },
      { key: "caption", label: "Caption" },
      { key: "album", label: "Album", kind: "badge" },
      { key: "events.title", label: "Event" },
      { key: "sort_order", label: "Order" },
    ],
    fields: [
      { name: "image_url", label: "Photo", type: "image", required: true },
      { name: "caption", label: "Caption", type: "text" },
      {
        name: "album",
        label: "Album",
        type: "select",
        half: true,
        default: "community",
        options: [
          { value: "community", label: "Community gallery" },
          { value: "event", label: "Event gallery" },
          { value: "instagram", label: "Instagram section" },
        ],
      },
      { name: "event_id", label: "Event", type: "ref", refTable: "events", refLabel: "title", half: true, hint: "Photos linked to an event show on its page." },
      { name: "link_url", label: "Link (e.g. Instagram post URL)", type: "url" },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
    ],
  },
  {
    key: "partners",
    table: "partners",
    label: "Partners & Sponsors",
    singular: "Partner",
    group: "People",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "logo", label: "", kind: "image" },
      { key: "name", label: "Name" },
      { key: "tier", label: "Type", kind: "badge" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      {
        name: "tier",
        label: "Type",
        type: "select",
        half: true,
        default: "event_partner",
        options: [
          { value: "event_partner", label: "Event partner" },
          { value: "sponsor", label: "Sponsor" },
          { value: "partner", label: "Partner" },
        ],
        hint: "Use Sponsor only when a sponsorship is confirmed.",
      },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name" },
      { name: "logo", label: "Logo", type: "image" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "announcement", label: "Partnership announcement", type: "textarea" },
      { name: "website", label: "Website", type: "url", half: true },
      { name: "instagram", label: "Instagram", type: "text", half: true },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("published", "Published"),
    ],
  },
  {
    key: "messages",
    table: "contact_messages",
    label: "Messages",
    singular: "Message",
    group: "Inbox",
    order: { column: "created_at", ascending: false },
    searchColumns: ["name", "email", "message", "organisation"],
    canEdit: true,
    canExport: true,
    filter: { param: "type", column: "enquiry_type", refTable: "", refLabel: "", label: "All enquiry types" },
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "enquiry_type", label: "Type", kind: "badge" },
      { key: "message", label: "Message" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "created_at", label: "Received", kind: "datetime" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", readOnly: true, half: true },
      { name: "email", label: "Email", type: "email", readOnly: true, half: true },
      { name: "phone", label: "Phone", type: "text", readOnly: true, half: true },
      { name: "organisation", label: "Organisation", type: "text", readOnly: true, half: true },
      { name: "enquiry_type", label: "Enquiry type", type: "text", readOnly: true },
      { name: "message", label: "Message", type: "longtext", readOnly: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "new", label: "New" },
          { value: "read", label: "Read" },
          { value: "archived", label: "Archived" },
        ],
      },
    ],
  },
  {
    key: "members",
    table: "members",
    label: "Members",
    singular: "Member",
    group: "Inbox",
    description: "People who joined the community through the website.",
    order: { column: "created_at", ascending: false },
    searchColumns: ["full_name", "email", "city"],
    canExport: true,
    columns: [
      { key: "full_name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "city", label: "City" },
      { key: "fitness_level", label: "Level" },
      { key: "interests", label: "Interests" },
      { key: "created_at", label: "Joined", kind: "date" },
    ],
    fields: [],
  },
  {
    key: "subscribers",
    table: "newsletter_subscribers",
    label: "Newsletter",
    singular: "Subscriber",
    group: "Inbox",
    order: { column: "created_at", ascending: false },
    searchColumns: ["email"],
    canExport: true,
    columns: [
      { key: "email", label: "Email" },
      { key: "created_at", label: "Subscribed", kind: "datetime" },
    ],
    fields: [],
  },
];

export function getResource(key: string) {
  return RESOURCES.find((r) => r.key === key);
}

export const SETTINGS_GROUPS: { title: string; fields: { key: string; label: string; type: "text" | "textarea" | "image" | "url"; hint?: string }[] }[] = [
  {
    title: "Brand",
    fields: [
      { key: "logo_url", label: "Official logo", type: "image", hint: "Transparent PNG or SVG works best. Replaces the temporary wordmark across the site." },
      { key: "brand_description", label: "Brand description", type: "textarea" },
    ],
  },
  {
    title: "Homepage hero",
    fields: [
      { key: "hero_eyebrow", label: "Small line above headline", type: "text" },
      { key: "hero_headline", label: "Headline", type: "text", hint: "The part after the first full stop is shown in red." },
      { key: "hero_text", label: "Supporting text", type: "textarea" },
      { key: "hero_image", label: "Hero photo", type: "image", hint: "Wide, high quality community photo. At least 1920px wide." },
    ],
  },
  {
    title: "Homepage sections",
    fields: [
      { key: "intro_headline", label: "Introduction headline", type: "text" },
      { key: "intro_text", label: "Introduction text", type: "textarea" },
      { key: "intro_image", label: "Introduction photo", type: "image" },
      { key: "experience_events_image", label: "Experiences: Events photo", type: "image" },
      { key: "experience_workouts_image", label: "Experiences: Workouts photo", type: "image" },
      { key: "experience_talks_image", label: "Experiences: Expert Talks photo", type: "image" },
      { key: "experience_nutrition_image", label: "Experiences: Nutrition photo", type: "image" },
      { key: "experience_community_image", label: "Experiences: Community photo", type: "image" },
      { key: "community_headline", label: "Community headline", type: "text" },
      { key: "join_headline", label: "Join section headline", type: "text" },
      { key: "join_text", label: "Join section text", type: "textarea" },
      { key: "join_image", label: "Join section photo", type: "image" },
      { key: "about_image", label: "About page photo", type: "image" },
    ],
  },
  {
    title: "Contact and social",
    fields: [
      { key: "instagram_url", label: "Instagram URL", type: "url" },
      { key: "instagram_handle", label: "Instagram handle", type: "text" },
      { key: "tiktok_url", label: "TikTok URL", type: "url" },
      { key: "youtube_url", label: "YouTube URL", type: "url" },
      { key: "x_url", label: "X (Twitter) URL", type: "url" },
      { key: "whatsapp_number", label: "Official WhatsApp number", type: "text", hint: "International format, e.g. +234 803 000 0000. Leave blank to hide WhatsApp." },
      { key: "contact_email", label: "Contact email", type: "text", hint: "Leave blank to hide." },
      { key: "contact_phone", label: "Contact phone", type: "text", hint: "Leave blank to hide." },
      { key: "address", label: "Address", type: "text", hint: "Leave blank to hide." },
    ],
  },
];

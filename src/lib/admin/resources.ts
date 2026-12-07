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
  /** ref: label for the empty option (default "None") */
  emptyLabel?: string;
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

export type FilterDef = {
  /** URL search param */
  param: string;
  /** Column to filter on (may be an embedded column, e.g. events.programme_id) */
  column: string;
  label: string;
  /** Options from a table... */
  refTable?: string;
  refLabel?: string;
  /** ...or fixed options (defaults to the options of the field with the same name) */
  options?: { value: string; label: string }[];
  /** Adds an option that matches rows where the column is empty */
  noneLabel?: string;
};

export const NONE = "__none";

export type ResourceGroup = "Overview" | "Organisation" | "Events" | "Programmes" | "Corporate" | "People" | "Content" | "Community" | "Inbox" | "Settings";

export type ResourceDef = {
  key: string;
  table: string;
  label: string;
  singular: string;
  group: ResourceGroup;
  description?: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  order: { column: string; ascending: boolean };
  select?: string;
  searchColumns?: string[];
  canCreate?: boolean;
  canEdit?: boolean;
  canExport?: boolean;
  filters?: FilterDef[];
  /** "owner": only owners may delete (inbound submissions) */
  deleteRole?: "owner";
  /** Field to show as an inline select in the list (defaults to "status" when it is a select) */
  inlineField?: string;
};

const yesNo = (name: string, label: string, def = true, hint?: string): FieldDef => ({ name, label, type: "boolean", default: def, half: true, hint });

const programmeField = (hint = "Leave as Fit For Purpose for organisation-wide content."): FieldDef => ({
  name: "programme_id",
  label: "Belongs to",
  type: "ref",
  refTable: "programmes",
  refLabel: "name",
  emptyLabel: "Fit For Purpose (whole organisation)",
  half: true,
  hint,
});

const programmeFilter: FilterDef = { param: "programme", column: "programme_id", label: "All programmes", refTable: "programmes", refLabel: "name", noneLabel: "Fit For Purpose only" };

export const EVENT_STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

export const ENQUIRY_STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "proposal_sent", label: "Proposal sent" },
  { value: "confirmed", label: "Confirmed" },
  { value: "closed", label: "Closed" },
];

export const PARTNER_TIERS = [
  { value: "event_partner", label: "Event partner" },
  { value: "partner", label: "Partner" },
  { value: "sponsor", label: "Sponsor" },
  { value: "corporate_partner", label: "Corporate partner" },
  { value: "community_partner", label: "Community partner" },
  { value: "wellness_collaboration", label: "Wellness collaboration" },
];

export const ROLE_OPTIONS = [
  { value: "coach", label: "Coach" },
  { value: "nutrition_expert", label: "Nutrition expert" },
  { value: "wellness_professional", label: "Wellness professional" },
  { value: "speaker", label: "Guest speaker" },
  { value: "expert", label: "Expert (other)" },
];

export const RESOURCES: ResourceDef[] = [
  /* ------------------------------------------------------------- */
  /* Events                                                         */
  /* ------------------------------------------------------------- */
  {
    key: "events",
    table: "events",
    label: "Events",
    singular: "Event",
    group: "Events",
    description: "Events across every programme: coaches, partners, status and registration settings.",
    select: "*, programmes(name)",
    order: { column: "starts_at", ascending: false },
    searchColumns: ["title", "venue", "city"],
    canCreate: true,
    canEdit: true,
    filters: [
      { param: "programme", column: "programme_id", label: "All programmes", refTable: "programmes", refLabel: "name", noneLabel: "No programme" },
      { param: "status", column: "status", label: "Any status", options: EVENT_STATUS_OPTIONS },
    ],
    columns: [
      { key: "cover_image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "programmes.name", label: "Programme" },
      { key: "starts_at", label: "Date", kind: "datetime" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "registration_open", label: "Registration", kind: "boolean" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Event title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "title", hint: "Leave blank to create from the title." },
      { name: "programme_id", label: "Programme", type: "ref", refTable: "programmes", refLabel: "name", half: true, hint: "BURN IT UP! events use the BURN IT UP! look." },
      { name: "category_id", label: "Category", type: "ref", refTable: "event_categories", refLabel: "name", half: true, required: true },
      { name: "status", label: "Status", type: "select", half: true, default: "scheduled", required: true, options: EVENT_STATUS_OPTIONS, hint: "Cancelled and postponed show a badge and hide registration." },
      { name: "presented_by", label: "Presented by line", type: "text", half: true, placeholder: "Presented by FitForPurpose and Market Square" },
      { name: "tagline", label: "Event message", type: "text", placeholder: "Come earn your Christmas feast..." },
      { name: "summary", label: "Short summary", type: "textarea", hint: "Shown on event cards." },
      { name: "description", label: "Full description", type: "longtext", hint: "Separate paragraphs with a blank line." },
      { name: "starts_at", label: "Starts", type: "datetime", required: true, half: true, hint: "Nigeria time (WAT, Africa/Lagos)" },
      { name: "ends_at", label: "Ends", type: "datetime", half: true, hint: "Optional. Used for the 'Happening now' badge." },
      { name: "time_note", label: "Time label", type: "text", half: true, placeholder: "8 AM prompt" },
      { name: "capacity", label: "Capacity", type: "number", half: true, hint: "Leave blank for unlimited." },
      { name: "venue", label: "Venue", type: "text", half: true },
      { name: "city", label: "City", type: "text", half: true },
      { name: "cover_image", label: "Cover image", type: "image" },
      { name: "video_url", label: "Highlight video (YouTube link)", type: "url" },
      { name: "registration_info", label: "Registration information", type: "longtext", hint: "Optional notes shown next to the registration form, e.g. what to bring. For paid events, explain how to get a ticket." },
      { name: "schedule", label: "Schedule", type: "longtext", hint: "One item per line, e.g. 08:00 | Warm up. Leave blank if not confirmed." },
      { name: "faqs", label: "FAQs", type: "longtext", hint: "Question on the first line, answer below. Separate each FAQ with a blank line." },
      { name: "coaches", label: "Featured coaches", type: "multi", refTable: "coaches", refLabel: "name", joinTable: "event_coaches", joinSelf: "event_id", joinOther: "coach_id" },
      { name: "partners", label: "Event partners", type: "multi", refTable: "partners", refLabel: "name", joinTable: "event_partners", joinSelf: "event_id", joinOther: "partner_id" },
      yesNo("registration_open", "Registration open"),
      yesNo("is_paid", "Paid event", false, "No payments are taken on the site. Paid events hide the free registration form and show the registration information instead."),
      yesNo("is_featured", "Featured (homepage countdown)", false),
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "registrations",
    table: "event_registrations",
    label: "Registrations",
    singular: "Registration",
    group: "Events",
    description: "Everyone who registered for an event. Update attendance and export to CSV.",
    select: "*, events!inner(title, programme_id)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["full_name", "email", "phone", "reference"],
    canEdit: true,
    canExport: true,
    deleteRole: "owner",
    filters: [
      { param: "event", column: "event_id", refTable: "events", refLabel: "title", label: "All events" },
      { param: "programme", column: "events.programme_id", refTable: "programmes", refLabel: "name", label: "All programmes" },
    ],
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
    key: "event-categories",
    table: "event_categories",
    label: "Event categories",
    singular: "Category",
    group: "Events",
    description: "Categories used to group and filter events.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "name", label: "Name" },
      { key: "slug", label: "Slug" },
      { key: "sort_order", label: "Order" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name", half: true },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
    ],
  },

  /* ------------------------------------------------------------- */
  /* Programmes                                                     */
  /* ------------------------------------------------------------- */
  {
    key: "programmes",
    table: "programmes",
    label: "Programmes",
    singular: "Programme",
    group: "Programmes",
    description: "The initiatives under Fit For Purpose. Each published programme appears in Our Initiatives.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name", "tagline"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "hero_image", label: "", kind: "image" },
      { key: "name", label: "Name" },
      { key: "theme", label: "Theme", kind: "badge" },
      { key: "sort_order", label: "Order" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name", half: true, hint: "Page address: /initiatives/slug" },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "summary", label: "Short description", type: "textarea", hint: "Shown on cards." },
      { name: "description", label: "Full description", type: "longtext", hint: "Separate paragraphs with a blank line. Only use confirmed details." },
      { name: "hero_image", label: "Hero image", type: "image" },
      { name: "logo", label: "Programme logo", type: "image" },
      { name: "accent_color", label: "Accent colour", type: "text", half: true, placeholder: "#1e4d40", hint: "Optional hex colour used on the programme page." },
      {
        name: "theme",
        label: "Theme",
        type: "select",
        half: true,
        default: "custom",
        options: [
          { value: "custom", label: "Parent style with optional accent" },
          { value: "parent", label: "Parent style" },
          { value: "burnitup", label: "BURN IT UP! style" },
        ],
      },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("has_dedicated_page", "Has its own dedicated page", false, "Only BURN IT UP! has one (/burnitup). Others use /initiatives/slug."),
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "workouts",
    table: "workouts",
    label: "Workouts",
    singular: "Workout",
    group: "Programmes",
    select: "*, programmes(name)",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["title", "category"],
    canCreate: true,
    canEdit: true,
    filters: [programmeFilter],
    columns: [
      { key: "image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "category", label: "Category" },
      { key: "programmes.name", label: "Programme" },
      { key: "difficulty", label: "Level" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "title", half: true },
      programmeField("BURN IT UP! workouts appear on /burnitup/workouts."),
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

  /* ------------------------------------------------------------- */
  /* Corporate                                                      */
  /* ------------------------------------------------------------- */
  {
    key: "corporate-enquiries",
    table: "corporate_enquiries",
    label: "Corporate enquiries",
    singular: "Enquiry",
    group: "Corporate",
    description: "Enquiries from the Corporate Wellness page. Move each one through the status steps and keep notes.",
    order: { column: "created_at", ascending: false },
    searchColumns: ["organisation_name", "contact_name", "email", "message"],
    canEdit: true,
    canExport: true,
    deleteRole: "owner",
    filters: [{ param: "status", column: "status", label: "Any status", options: ENQUIRY_STATUS_OPTIONS }],
    columns: [
      { key: "organisation_name", label: "Organisation" },
      { key: "contact_name", label: "Contact" },
      { key: "email", label: "Email" },
      { key: "programme_type", label: "Programme" },
      { key: "team_size", label: "Team size" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "created_at", label: "Received", kind: "datetime" },
    ],
    fields: [
      { name: "organisation_name", label: "Organisation", type: "text", readOnly: true, half: true },
      { name: "contact_name", label: "Contact person", type: "text", readOnly: true, half: true },
      { name: "email", label: "Email", type: "email", readOnly: true, half: true },
      { name: "phone", label: "Phone", type: "text", readOnly: true, half: true },
      { name: "programme_type", label: "Programme type", type: "text", readOnly: true, half: true },
      { name: "team_size", label: "Team size", type: "text", readOnly: true, half: true },
      { name: "message", label: "Message", type: "longtext", readOnly: true },
      { name: "status", label: "Status", type: "select", required: true, options: ENQUIRY_STATUS_OPTIONS },
      { name: "admin_notes", label: "Internal notes", type: "longtext", hint: "Only visible to the team." },
    ],
  },
  {
    key: "corporate-services",
    table: "corporate_services",
    label: "Corporate services",
    singular: "Service",
    group: "Corporate",
    description: "Services listed on the Corporate Wellness page and in the enquiry form.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["title"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "sort_order", label: "Order" },
      { key: "published", label: "Published", kind: "boolean" },
      { key: "is_placeholder", label: "Sample", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("published", "Published"),
      yesNo("is_placeholder", "Mark as sample content", false),
    ],
  },
  {
    key: "corporate-clients",
    table: "corporate_clients",
    label: "Confirmed clients",
    singular: "Client",
    group: "Corporate",
    description: "Organisations you have actually worked with. Nothing shows on the site until a record is both confirmed and published. Only add clients with their permission.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name"],
    canCreate: true,
    canEdit: true,
    columns: [
      { key: "logo", label: "", kind: "image" },
      { key: "name", label: "Name" },
      { key: "confirmed", label: "Confirmed", kind: "boolean" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "name", label: "Organisation name", type: "text", required: true },
      { name: "logo", label: "Logo", type: "image", hint: "Only use a logo you have permission to display." },
      { name: "description", label: "Short description of the work", type: "textarea" },
      { name: "website", label: "Website", type: "url", half: true },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("confirmed", "Confirmed client relationship", false, "Tick only for a real, confirmed client relationship."),
      yesNo("published", "Show on the website", false),
    ],
  },

  /* ------------------------------------------------------------- */
  /* People                                                         */
  /* ------------------------------------------------------------- */
  {
    key: "coaches",
    table: "coaches",
    label: "Coaches & Experts",
    singular: "Profile",
    group: "People",
    description: "Coaches, nutrition experts, wellness professionals and guest speakers.",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name", "specialisation"],
    canCreate: true,
    canEdit: true,
    filters: [{ param: "role", column: "role_type", label: "All roles", options: ROLE_OPTIONS }],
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
      { name: "role_type", label: "Role", type: "select", half: true, default: "coach", required: true, options: ROLE_OPTIONS },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name" },
      { name: "photo", label: "Professional photograph", type: "image" },
      { name: "specialisation", label: "Specialisation", type: "text" },
      { name: "bio", label: "Biography", type: "longtext", hint: "Only use details confirmed by the person." },
      { name: "certifications", label: "Certifications", type: "textarea", hint: "Only list certifications the person has confirmed." },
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
    group: "People",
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
    key: "partners",
    table: "partners",
    label: "Partners",
    singular: "Partner",
    group: "People",
    description: "Partners, sponsors and collaborators. Event partners are shown with the events they are linked to (set on each event).",
    select: "*, programmes(name)",
    order: { column: "sort_order", ascending: true },
    searchColumns: ["name"],
    canCreate: true,
    canEdit: true,
    filters: [{ param: "tier", column: "tier", label: "All types", options: PARTNER_TIERS }, programmeFilter],
    columns: [
      { key: "logo", label: "", kind: "image" },
      { key: "name", label: "Name" },
      { key: "tier", label: "Type", kind: "badge" },
      { key: "programmes.name", label: "Programme" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "tier", label: "Type", type: "select", half: true, default: "event_partner", required: true, options: PARTNER_TIERS, hint: "Use Sponsor only when a sponsorship is confirmed." },
      { name: "slug", label: "URL slug", type: "text", slugFrom: "name", half: true },
      programmeField(),
      { name: "logo", label: "Logo", type: "image" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "announcement", label: "Partnership announcement", type: "textarea" },
      { name: "website", label: "Website", type: "url", half: true },
      { name: "instagram", label: "Instagram", type: "text", half: true },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
      yesNo("published", "Published"),
    ],
  },

  /* ------------------------------------------------------------- */
  /* Content                                                        */
  /* ------------------------------------------------------------- */
  {
    key: "articles",
    table: "articles",
    label: "Nutrition & wellness",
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

  /* ------------------------------------------------------------- */
  /* Community                                                      */
  /* ------------------------------------------------------------- */
  {
    key: "stories",
    table: "community_stories",
    label: "Community stories",
    singular: "Story",
    group: "Community",
    select: "*, programmes(name)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["title"],
    canCreate: true,
    canEdit: true,
    filters: [programmeFilter],
    columns: [
      { key: "image", label: "", kind: "image" },
      { key: "title", label: "Title" },
      { key: "programmes.name", label: "Programme" },
      { key: "created_at", label: "Added", kind: "date" },
      { key: "published", label: "Published", kind: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      programmeField(),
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
    group: "Community",
    description: "Visitors submit these from the site. Only approved ones appear publicly.",
    select: "*, programmes(name)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["name", "quote"],
    canCreate: true,
    canEdit: true,
    filters: [programmeFilter],
    columns: [
      { key: "name", label: "Name" },
      { key: "quote", label: "Quote" },
      { key: "context", label: "Event" },
      { key: "programmes.name", label: "Programme" },
      { key: "approved", label: "Approved", kind: "boolean" },
      { key: "created_at", label: "Received", kind: "date" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "context", label: "Event or session", type: "text", half: true },
      programmeField(),
      { name: "quote", label: "Testimonial", type: "textarea", required: true },
      { name: "photo", label: "Photo", type: "image" },
      yesNo("approved", "Approved (show on site)", false, "Only approve real testimonials from real members, with their permission."),
    ],
  },
  {
    key: "gallery",
    table: "gallery_images",
    label: "Photo gallery",
    singular: "Photo",
    group: "Community",
    description: "Community photos, event galleries and the Instagram section.",
    select: "*, events(title), programmes(name)",
    order: { column: "created_at", ascending: false },
    searchColumns: ["caption"],
    canCreate: true,
    canEdit: true,
    filters: [{ param: "album", column: "album", label: "All albums" }, programmeFilter],
    columns: [
      { key: "image_url", label: "", kind: "image" },
      { key: "caption", label: "Caption" },
      { key: "album", label: "Album", kind: "badge" },
      { key: "events.title", label: "Event" },
      { key: "programmes.name", label: "Programme" },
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
      programmeField(),
      { name: "link_url", label: "Link (e.g. Instagram post URL)", type: "url" },
      { name: "sort_order", label: "Sort order", type: "number", default: 0, half: true },
    ],
  },
  {
    key: "members",
    table: "members",
    label: "Members",
    singular: "Member",
    group: "Community",
    description: "People who joined the community through the website.",
    order: { column: "created_at", ascending: false },
    searchColumns: ["full_name", "email", "city"],
    canExport: true,
    deleteRole: "owner",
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

  /* ------------------------------------------------------------- */
  /* Inbox                                                          */
  /* ------------------------------------------------------------- */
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
    deleteRole: "owner",
    filters: [
      {
        param: "type",
        column: "enquiry_type",
        label: "All enquiry types",
        options: ["general", "partnership", "sponsorship", "event_collaboration", "coach", "media"].map((v) => ({ value: v, label: v.replace("_", " ") })),
      },
    ],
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
    key: "subscribers",
    table: "newsletter_subscribers",
    label: "Newsletter",
    singular: "Subscriber",
    group: "Inbox",
    order: { column: "created_at", ascending: false },
    searchColumns: ["email"],
    canExport: true,
    deleteRole: "owner",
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

/** Filter options: fixed list, or the options of the field with the same column name. */
export function filterOptions(resource: ResourceDef, f: FilterDef) {
  return f.options ?? resource.fields.find((x) => x.name === f.column)?.options;
}

/* ------------------------------------------------------------------ */
/* Site content (site_settings), grouped into tabs                      */
/* ------------------------------------------------------------------ */

export type SettingField = { key: string; label: string; type: "text" | "textarea" | "image" | "url" | "color"; hint?: string };
export type SettingsTab = { key: string; title: string; description: string; sections: { title: string; fields: SettingField[] }[] };

const PH = "Values starting with [Placeholder are shown on the site with a visible Placeholder label until you replace them.";

export const SETTINGS_TABS: SettingsTab[] = [
  {
    key: "organisation",
    title: "Organisation",
    description: `The parent organisation: name, logo, story and brand colours. ${PH}`,
    sections: [
      {
        title: "Identity",
        fields: [
          { key: "org_name", label: "Organisation name", type: "text" },
          { key: "org_short_name", label: "Short name", type: "text" },
          { key: "org_logo_url", label: "Official logo", type: "image", hint: "Transparent PNG or SVG. Replaces the text lockup across the parent site." },
          { key: "org_tagline", label: "Tagline", type: "text" },
        ],
      },
      {
        title: "About",
        fields: [
          { key: "org_overview", label: "Overview", type: "textarea" },
          { key: "org_mission", label: "Mission", type: "textarea" },
          { key: "org_vision", label: "Vision", type: "textarea" },
          { key: "org_values", label: "Values", type: "textarea", hint: "One value per line." },
          { key: "org_objectives", label: "Objectives", type: "textarea", hint: "One objective per line." },
          { key: "about_image", label: "About page photo", type: "image" },
        ],
      },
      {
        title: "Brand colours",
        fields: [
          { key: "brand_primary", label: "Primary colour", type: "color", hint: "Buttons and key highlights. Leave blank to keep the temporary palette." },
          { key: "brand_accent", label: "Accent colour", type: "color", hint: "Used sparingly for small highlights." },
          { key: "brand_ink", label: "Text colour (ink)", type: "color" },
          { key: "brand_paper", label: "Background colour (paper)", type: "color" },
        ],
      },
    ],
  },
  {
    key: "home",
    title: "Parent homepage",
    description: "The Fit For Purpose homepage at /.",
    sections: [
      {
        title: "Hero",
        fields: [
          { key: "home_hero_headline", label: "Headline", type: "text", hint: "The part after the first full stop is shown in the primary colour." },
          { key: "home_hero_text", label: "Supporting text", type: "textarea" },
          { key: "home_hero_image", label: "Hero photo", type: "image", hint: "High quality community photo, portrait or square works best." },
        ],
      },
      {
        title: "Closing call to action",
        fields: [{ key: "final_cta_headline", label: "Final call to action headline", type: "text" }],
      },
    ],
  },
  {
    key: "corporate",
    title: "Corporate wellness",
    description: "The Corporate Wellness page at /corporate-wellness. Services and confirmed clients are managed under Corporate in the sidebar.",
    sections: [
      {
        title: "Corporate wellness page",
        fields: [
          { key: "corporate_headline", label: "Headline", type: "text" },
          { key: "corporate_intro", label: "Introduction", type: "textarea" },
          { key: "corporate_hero_image", label: "Hero photo", type: "image" },
          { key: "corporate_faqs", label: "FAQs", type: "textarea", hint: "Question on the first line, answer below. Separate each FAQ with a blank line." },
        ],
      },
    ],
  },
  {
    key: "burnitup",
    title: "BURN IT UP! programme",
    description: "The BURN IT UP! programme page at /burnitup.",
    sections: [
      {
        title: "Brand",
        fields: [
          { key: "logo_url", label: "BURN IT UP! logo", type: "image", hint: "Transparent PNG or SVG works best. Replaces the temporary wordmark on BURN IT UP! pages." },
          { key: "brand_description", label: "Brand description", type: "textarea" },
        ],
      },
      {
        title: "Hero",
        fields: [
          { key: "hero_headline", label: "Headline", type: "text", hint: "The part after the first full stop is shown in red." },
          { key: "hero_text", label: "Supporting text", type: "textarea" },
          { key: "hero_image", label: "Hero photo", type: "image", hint: "Wide, high quality community photo. At least 1920px wide." },
        ],
      },
      {
        title: "Sections",
        fields: [
          { key: "hero_eyebrow", label: "Introduction label", type: "text", hint: "Small line above the introduction headline." },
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
        ],
      },
    ],
  },
  {
    key: "contact",
    title: "Contact and social",
    description: "Shown in the footers and on the Contact page. Leave blank to hide.",
    sections: [
      {
        title: "Contact and social",
        fields: [
          { key: "instagram_url", label: "Instagram URL", type: "url", hint: "Currently the BURN IT UP! account. Replace with an organisation account if there is one." },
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
    ],
  },
];

export function getSettingsTab(key: string | undefined) {
  return SETTINGS_TABS.find((t) => t.key === key) ?? SETTINGS_TABS[0];
}

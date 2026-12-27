"use server";

import { z } from "zod";
import { createPublicClient, supabaseConfigured } from "@/lib/supabase/server";
import { VOLUNTEER_ROLES } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

const NOT_CONNECTED: ActionState = {
  ok: false,
  message: "We cannot take this form online just yet. Please email fitforpurposewi@gmail.com and we will reply to you there.",
};

const phoneRe = /^[+\d][\d\s()-]{6,24}$/;

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

function isBot(formData: FormData) {
  return Boolean(formData.get("company_website"));
}

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// ---------------------------------------------------------------
// Event registration
// ---------------------------------------------------------------
const registrationSchema = z.object({
  event_id: z.string().uuid({ message: "Please choose an event." }),
  full_name: z.string().min(2, "Enter your full name.").max(120),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().regex(phoneRe, "Enter a valid phone number."),
});

export async function registerForEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Registered." };

  const parsed = registrationSchema.safeParse({
    event_id: str(formData, "event_id"),
    full_name: str(formData, "full_name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!supabaseConfigured) return NOT_CONNECTED;
  const { data, error } = await createPublicClient().rpc("register_for_event", {
    p_event_id: parsed.data.event_id,
    p_full_name: parsed.data.full_name,
    p_email: parsed.data.email,
    p_phone: parsed.data.phone,
  });

  if (error) {
    const msg = error.message || "";
    if (msg.startsWith("ALREADY_REGISTERED")) {
      const ref = msg.split(":")[1] ?? "";
      return {
        ok: true,
        message: "You are already registered for this event.",
        data: { reference: ref, name: parsed.data.full_name, already: "1" },
      };
    }
    const known: Record<string, string> = {
      EVENT_NOT_FOUND: "This event is no longer available.",
      REGISTRATION_CLOSED: "Registration for this event is closed.",
      EVENT_PASSED: "This event has already taken place.",
      EVENT_FULL: "This event is fully booked.",
      EVENT_CANCELLED: "This event has been cancelled.",
    };
    const key = Object.keys(known).find((k) => msg.includes(k));
    if (!key) console.error("[registerForEvent]", error);
    return { ok: false, message: key ? known[key] : "We could not complete your registration. Please try again." };
  }

  return {
    ok: true,
    message: "You're in.",
    data: { reference: String(data), name: parsed.data.full_name },
  };
}

// ---------------------------------------------------------------
// Contact
// ---------------------------------------------------------------
const enquiryTypes = ["general", "partnership", "sponsorship", "event_collaboration", "coach", "media"] as const;

const contactSchema = z.object({
  name: z.string().min(2, "Enter your name.").max(120),
  email: z.string().email("Enter a valid email address."),
  phone: z.union([z.literal(""), z.string().regex(phoneRe, "Enter a valid phone number.")]),
  organisation: z.string().max(160),
  enquiry_type: z.enum(enquiryTypes, { message: "Choose an enquiry type." }),
  message: z.string().min(10, "Tell us a little more (at least 10 characters).").max(4000),
});

export async function submitContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Message sent." };

  const parsed = contactSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    organisation: str(formData, "organisation"),
    enquiry_type: str(formData, "enquiry_type") || "general",
    message: str(formData, "message"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!supabaseConfigured) return NOT_CONNECTED;
  const { error } = await createPublicClient()
    .from("contact_messages")
    .insert({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      organisation: parsed.data.organisation || null,
    });
  if (error) {
    console.error("[submitContact]", error);
    return { ok: false, message: "We could not send your message. Please try again." };
  }
  return { ok: true, message: "Message received. The team will get back to you." };
}

// ---------------------------------------------------------------
// Volunteers. Saved with the contact messages, so they appear in the same dashboard list.
// ---------------------------------------------------------------
const volunteerSchema = z.object({
  name: z.string().min(2, "Enter your full name.").max(120),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().regex(phoneRe, "Enter a valid phone number."),
  city: z.string().min(2, "Tell us where you are based.").max(80),
  roles: z.array(z.enum(VOLUNTEER_ROLES)).min(1, "Choose at least one way to help."),
  availability: z.string().max(80),
  message: z.string().max(2000),
});

export async function submitVolunteer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Thank you." };

  const parsed = volunteerSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    city: str(formData, "city"),
    roles: formData.getAll("roles").map(String),
    availability: str(formData, "availability"),
    message: str(formData, "message"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!supabaseConfigured) return NOT_CONNECTED;
  const v = parsed.data;
  const { error } = await createPublicClient()
    .from("contact_messages")
    .insert({
      name: v.name,
      email: v.email.toLowerCase(),
      phone: v.phone,
      organisation: null,
      enquiry_type: "general",
      message: [`VOLUNTEER APPLICATION`, `Based in: ${v.city}`, `Can help with: ${v.roles.join(", ")}`, `Available: ${v.availability || "Not stated"}`, v.message].filter(Boolean).join("\n"),
    });
  if (error) {
    console.error("[submitVolunteer]", error);
    return { ok: false, message: "We could not send your form. Please try again." };
  }
  return { ok: true, message: "We have your details. The team will be in touch about how you can help." };
}

// ---------------------------------------------------------------
// Newsletter
// ---------------------------------------------------------------
export async function subscribeNewsletter(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Subscribed." };

  const parsed = z.string().email("Enter a valid email address.").safeParse(str(formData, "email"));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message, fieldErrors: { email: parsed.error.issues[0].message } };

  if (!supabaseConfigured) return NOT_CONNECTED;
  const { error } = await createPublicClient().from("newsletter_subscribers").insert({ email: parsed.data.toLowerCase() });
  if (error && error.code !== "23505") {
    console.error("[subscribeNewsletter]", error);
    return { ok: false, message: "We could not subscribe you. Please try again." };
  }
  return { ok: true, message: error ? "You're already on the list." : "You're on the list. Watch your inbox." };
}

// ---------------------------------------------------------------
// Community membership
// ---------------------------------------------------------------
const memberSchema = z.object({
  full_name: z.string().min(2, "Enter your full name.").max(120),
  email: z.string().email("Enter a valid email address."),
  phone: z.union([z.literal(""), z.string().regex(phoneRe, "Enter a valid phone number.")]),
  city: z.string().max(80),
  fitness_level: z.string().max(40),
  interests: z.string().max(400),
});

export async function joinCommunity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Welcome." };

  const parsed = memberSchema.safeParse({
    full_name: str(formData, "full_name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    city: str(formData, "city"),
    fitness_level: str(formData, "fitness_level"),
    interests: formData.getAll("interests").map(String).join(", "),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!supabaseConfigured) return NOT_CONNECTED;
  const { error } = await createPublicClient()
    .from("members")
    .insert({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      fitness_level: parsed.data.fitness_level || null,
      interests: parsed.data.interests || null,
    });
  if (error && error.code !== "23505") {
    console.error("[joinCommunity]", error);
    return { ok: false, message: "We could not save your details. Please try again." };
  }
  return {
    ok: true,
    message: error ? "You're already part of the community. See you at the next event." : "Welcome to the community. We'll keep you posted on events and programmes.",
  };
}

// ---------------------------------------------------------------
// Testimonial submission (approved by admin before it shows)
// ---------------------------------------------------------------
const testimonialSchema = z.object({
  name: z.string().min(2, "Enter your name.").max(80),
  quote: z.string().min(10, "Share at least a sentence.").max(600, "Keep it under 600 characters."),
  context: z.string().max(120),
});

export async function submitTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Thanks." };

  const parsed = testimonialSchema.safeParse({
    name: str(formData, "name"),
    quote: str(formData, "quote"),
    context: str(formData, "context"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  if (!supabaseConfigured) return NOT_CONNECTED;
  const { error } = await createPublicClient()
    .from("testimonials")
    .insert({ ...parsed.data, context: parsed.data.context || null, approved: false });
  if (error) {
    console.error("[submitTestimonial]", error);
    return { ok: false, message: "We could not send your story. Please try again." };
  }
  return { ok: true, message: "Thank you. Your story will appear once the team has reviewed it." };
}

// ---------------------------------------------------------------
// Corporate wellness enquiry
// ---------------------------------------------------------------
const corporateSchema = z.object({
  organisation_name: z.string().min(2, "Enter your organisation's name.").max(160),
  contact_name: z.string().min(2, "Enter the contact person's name.").max(120),
  email: z.string().email("Enter a valid email address."),
  phone: z.union([z.literal(""), z.string().regex(phoneRe, "Enter a valid phone number.")]),
  programme_type: z.string().min(1, "Choose a programme type.").max(160),
  team_size: z.string().max(40, "Keep this short, e.g. 50 or 20 to 50."),
  message: z.string().min(10, "Tell us a little more (at least 10 characters).").max(4000),
});

export async function submitCorporateEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isBot(formData)) return { ok: true, message: "Enquiry sent." };

  const parsed = corporateSchema.safeParse({
    organisation_name: str(formData, "organisation_name"),
    contact_name: str(formData, "contact_name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    programme_type: str(formData, "programme_type"),
    team_size: str(formData, "team_size"),
    message: str(formData, "message"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!supabaseConfigured) return NOT_CONNECTED;
  const { error } = await createPublicClient()
    .from("corporate_enquiries")
    .insert({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      team_size: parsed.data.team_size || null,
    });
  if (error) {
    console.error("[submitCorporateEnquiry]", error);
    return { ok: false, message: "We could not send your enquiry. Please try again." };
  }
  return {
    ok: true,
    message: "Thank you. Your enquiry has reached our corporate wellness team, and we will be in touch to plan next steps.",
    data: { organisation: parsed.data.organisation_name },
  };
}

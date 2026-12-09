import type { Project } from "@/types/invitation";

export interface RsvpContact {
  phone: string;
  label: string;
}

export function getRsvpContacts(project: Project): RsvpContact[] {
  const extra = (project.extra_config?.rsvp_phones as RsvpContact[] | undefined) ?? [];
  if (extra.length > 0) return extra;
  return project.rsvp_phone ? [{ phone: project.rsvp_phone, label: "" }] : [];
}

/** WhatsApp principal + adicionales, sin vacíos ni repetidos, con el teléfono solo en dígitos. */
export function getAllRsvpContacts(project: Project): RsvpContact[] {
  const extra = (project.extra_config?.rsvp_phones as RsvpContact[] | undefined) ?? [];
  const all = [{ phone: project.rsvp_phone ?? "", label: "" }, ...extra];
  const byPhone = new Map<string, RsvpContact>();
  for (const contact of all) {
    const phone = (contact.phone ?? "").replace(/\D/g, "");
    // Un repetido solo aporta su etiqueta si el anterior no tenía.
    if (phone && !byPhone.get(phone)?.label) byPhone.set(phone, { phone, label: contact.label ?? "" });
  }
  return [...byPhone.values()];
}

export function getRsvpEmail(project: Project): string | null {
  return (project.extra_config?.rsvp_email as string) || null;
}

/** Fecha límite de confirmación ("2026-12-01") en texto. En UTC para que no se recorra un día. */
export function formatRsvpDate(value: string): string {
  return new Date(value).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** El buzón de deseos se muestra si no se apagó en el admin y hay a qué número enviar. */
export function showWishBox(project: Project): boolean {
  return project.extra_config?.show_buzon !== false && getAllRsvpContacts(project).length > 0;
}

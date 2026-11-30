import { QrCode, Users, Smartphone, MonitorPlay, BarChart3, ShieldCheck } from "lucide-react";

// PLACEHOLDER contact details: replace before launch (Phase 15 makes these editable in the admin).
export const site = {
  name: "Multi-Queue",
  email: "hello@example.com",
  phone: "+63 900 000 0000",
  address: "Taguig, Metro Manila, Philippines",
  hours: "Mon to Fri, 9:00 AM to 5:00 PM (PHT)",
  // Add the real profile addresses to show the icons in the footer. Empty means hidden (no dead links).
  social: { facebook: "", x: "", instagram: "", linkedin: "", youtube: "" } as Record<string, string>,
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
  { href: "/book-appointment", label: "Book Appointment" },
  { href: "/contact", label: "Contact" },
];

export const features = [
  { icon: QrCode, title: "QR check-in", text: "Each business gets its own QR code. Customers scan, fill in a short form and get a queue number in seconds." },
  { icon: Smartphone, title: "Customer portal", text: "Customers see their number, counter and how many people are ahead, and the page comes back after they close the browser." },
  { icon: Users, title: "Counters and concerns", text: "Set up counters, assign the concerns each one handles, and let the system route every customer to the right place." },
  { icon: MonitorPlay, title: "Live queue display", text: "Show currently serving numbers on a TV in your waiting area. No customer names, just numbers." },
  { icon: BarChart3, title: "Reports", text: "See waiting times, busiest hours and the most common concerns, and export them to CSV." },
  { icon: ShieldCheck, title: "Private by design", text: "Every business has its own data, staff and branding. One business can never see another's records." },
];

export const steps = [
  { title: "Book an appointment", text: "Tell us about your business and the dates you need access." },
  { title: "Get approved", text: "We review your request and set your access dates. You receive an email to create your password." },
  { title: "Set up and share your QR", text: "Add your counters, concerns and staff, then print your QR code." },
  { title: "Serve customers", text: "Call, skip, transfer and complete tickets from one live screen." },
];

export const faqs = [
  { q: "Do customers need an account?", a: "No. Customers scan your QR code, enter their name and concern, and get a queue number. There are no passwords and no email addresses." },
  { q: "What happens if a customer closes the browser?", a: "When they return on the same browser, their portal reopens with their ticket. If they cleared their browser data, they can recover the ticket with a private recovery code." },
  { q: "How does my business get access?", a: "Book an appointment. After approval you receive an email with a secure link to set your password. Access runs between the activation and expiration dates we agree on." },
  { q: "What happens when my access period ends?", a: "Your records are kept, but queue operations and new customer registrations pause until access is extended." },
  { q: "Can I run several counters?", a: "Yes. Counters can handle one or many concerns, and several counters can share a concern." },
  { q: "Do you send emails to customers?", a: "No. Customer updates appear inside the customer portal. Email is used only for business account setup and password resets." },
];

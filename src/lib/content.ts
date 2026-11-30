import { BarChart3, Building2, CalendarCheck, ClipboardCheck, Lightbulb, MonitorPlay, QrCode, Settings2, ShieldCheck, Smartphone, UserPlus, Users, Zap, Heart, Lock, ListChecks, Ticket, Monitor, FileText } from "lucide-react";

export const homeFeatures = [
  { icon: QrCode, tone: "blue", title: "QR Check-in", text: "Customers scan a QR code, fill out a simple form, and get a queue number instantly." },
  { icon: Smartphone, tone: "green", title: "Customer Portal", text: "Customers can view their queue number, counter, and live status in their own portal." },
  { icon: Users, tone: "purple", title: "Counters and Concerns", text: "Set up multiple counters and assign the concerns each one handles for faster, organized queuing." },
  { icon: MonitorPlay, tone: "orange", title: "Live Queue Display", text: "Show current serving numbers on a TV screen for a better customer experience." },
  { icon: BarChart3, tone: "red", title: "Reports and Analytics", text: "View daily queues, peak hours, common concerns, and export reports easily." },
  { icon: Building2, tone: "indigo", title: "Multi-Business Management", text: "A single platform for multiple businesses, each with its own private dashboard." },
] as const;

export const pageFeatures = [
  { icon: QrCode, tone: "blue", title: "QR Check-in", text: "Each business gets its own QR code. Customers scan, fill out a simple form, and get a queue number in seconds." },
  { icon: Smartphone, tone: "green", title: "Customer Portal", text: "Customers can view their queue number, counter and how many people are ahead in their own portal." },
  { icon: Users, tone: "purple", title: "Counters and Concerns", text: "Set up multiple counters, assign concerns to each counter, and let the system route customers to the right place." },
  { icon: MonitorPlay, tone: "orange", title: "Live Queue Display", text: "Show currently serving numbers on a TV screen in your waiting area. No customer names, just queue numbers." },
  { icon: BarChart3, tone: "red", title: "Reports and Analytics", text: "See waiting times, busiest hours and the most common concerns, and export reports to CSV." },
  { icon: ShieldCheck, tone: "blue", title: "Private by Design", text: "Every business has its own data, staff and branding. One business can never see another's records." },
] as const;

export const ownerSteps = [
  { icon: UserPlus, title: "Register an account", text: "Create your account and provide your basic information." },
  { icon: CalendarCheck, title: "Book an appointment", text: "Tell us about your business and select your preferred dates for queue dashboard access." },
  { icon: ClipboardCheck, title: "Get approved", text: "We review your request and set your access dates. You will be notified of the decision." },
  { icon: Settings2, title: "Set up your business", text: "Add your counters, services and staff, then print your QR code." },
  { icon: ListChecks, title: "Serve customers", text: "Call, skip, transfer and complete tickets from one live dashboard." },
] as const;

export const customerSteps = [
  { icon: QrCode, title: "Scan the business QR code", text: "Use your phone to scan the QR code displayed at the business location." },
  { icon: FileText, title: "Enter your complete name and select your concern", text: "Fill in your complete name and choose your concern or service." },
  { icon: Ticket, title: "Receive a queue number", text: "Get your queue number right away." },
  { icon: Smartphone, title: "Open your personal customer portal", text: "See your number, counter and queue position in one place." },
  { icon: Monitor, title: "Track your queue status", text: "Watch your status update live, then go to your counter when called." },
] as const;

export const homeSteps = [
  { icon: UserPlus, title: "Register Account", text: "Create your account in minutes." },
  { icon: CalendarCheck, title: "Book Appointment", text: "Request an appointment and your dashboard access dates." },
  { icon: ClipboardCheck, title: "Get Approved", text: "Our team reviews and activates your access." },
  { icon: Settings2, title: "Set Up Business", text: "Add counters, services and staff, then share your QR." },
  { icon: ListChecks, title: "Serve Customers", text: "Call, skip, transfer and complete tickets with ease." },
] as const;

export const values = [
  { icon: Users, tone: "blue", title: "Customer First", text: "We create solutions that make waiting less stressful and more convenient for everyone." },
  { icon: ShieldCheck, tone: "blue", title: "Reliable & Secure", text: "Your data and business information are kept separate and protected." },
  { icon: Lightbulb, tone: "orange", title: "Continuous Improvement", text: "We listen, adapt, and keep improving to serve you better every day." },
] as const;

// Goals, not results: the platform has not published usage figures, so these are shown as targets and labeled that way.
export const goals = [
  { icon: Building2, value: "100+", label: "Businesses (goal)" },
  { icon: Users, value: "10,000+", label: "Customers (goal)" },
  { icon: ListChecks, value: "1M+", label: "Queues managed (goal)" },
  { icon: Heart, value: "99%", label: "Satisfaction (goal)" },
] as const;

export const useCases = [
  { icon: Heart, tone: "red", title: "Clinics and dental offices", text: "Keep waiting rooms calm: patients check in by QR and watch their turn from their phone." },
  { icon: Building2, tone: "blue", title: "Service centers", text: "Route each concern to the right counter and see where the line is slowest." },
  { icon: Lock, tone: "purple", title: "Government offices", text: "Give every window its own queue while the front desk sees the whole picture." },
] as const;

export const strip = [
  { icon: Zap, tone: "blue", title: "Quick & Easy", text: "Get started in minutes" },
  { icon: ShieldCheck, tone: "green", title: "Your Data is Safe", text: "We keep your information secure" },
  { icon: Building2, tone: "purple", title: "Built for Businesses", text: "Designed for all types of services" },
  { icon: Heart, tone: "red", title: "Always Here to Help", text: "Our team is ready to assist you" },
] as const;

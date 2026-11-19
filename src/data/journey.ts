import type { LucideIcon } from "lucide-react";
import { DoorOpen, Luggage, ScanFace, ShieldCheck, Ticket } from "lucide-react";

export type Step = {
  id: "checkin" | "baggage" | "passport" | "security" | "boarding";
  name: string;
  short: string;
  time: string;
  icon: LucideIcon;
  /** The «include» chain from the use-case model, in order. */
  checks: string[];
  /** The «extend» path: when it triggers and what the system does. */
  exception: { when: string; then: string };
  sensors: string[];
};

export const JOURNEY: Step[] = [
  {
    id: "checkin",
    name: "Check-in",
    short: "Scan your booking at a kiosk. The booking is validated and your boarding pass issued.",
    time: "about 45 s",
    icon: Ticket,
    checks: ["Validate booking eligibility", "Verify passport", "Issue boarding pass"],
    exception: { when: "Booking invalid or a document problem", then: "The kiosk explains what failed and opens a recorded video call with remote operations." },
    sensors: ["Booking API", "Passport MRZ reader", "Kiosk camera"],
  },
  {
    id: "baggage",
    name: "Bag drop",
    short: "The belt weighs your bag against your allowance, then prints and reads its RFID tag.",
    time: "about 60 s",
    icon: Luggage,
    checks: ["Validate allowance and weight", "Issue baggage tag", "Validate baggage tag"],
    exception: { when: "Overweight bag or unreadable tag", then: "Pay the excess by card on screen, or repack; a bad tag is reprinted and read again." },
    sensors: ["Load cell scale", "Dimension laser", "RFID reader"],
  },
  {
    id: "passport",
    name: "Passport control",
    short: "Upload your passport photo and look at the camera. The system checks the two faces match.",
    time: "about 15 s",
    icon: ScanFace,
    checks: ["Read passport photo", "Match live face to passport photo", "Check watchlists and visa"],
    exception: { when: "The live face does not match the passport photo", then: "One retry, then a video interview with a remote officer. No cash, no counter." },
    sensors: ["Passport photo upload", "Face camera", "On-device face model"],
  },
  {
    id: "security",
    name: "Security",
    short: "CT scanners and AI find knives, liquids and batteries without opening your bag.",
    time: "about 2 min",
    icon: ShieldCheck,
    checks: ["Validate checkpoint access", "CT scan of cabin bag", "Confirm screening clearance"],
    exception: { when: "Screening alert or clearance pending", then: "The tray is diverted to a second automated scan; the operator sees the 3D image remotely." },
    sensors: ["3D CT X-ray", "Millimetre-wave body scanner", "Hall cameras"],
  },
  {
    id: "boarding",
    name: "Boarding",
    short: "Your face is your boarding pass at the gate. The flight manifest updates itself.",
    time: "about 5 s",
    icon: DoorOpen,
    checks: ["Verify identity and boarding eligibility", "Record boarding"],
    exception: { when: "Wrong gate, wrong time or identity mismatch", then: "The gate stays shut and shows the correct gate and time on screen." },
    sensors: ["Gate face camera", "Turnstile sensor", "Manifest sync"],
  },
];

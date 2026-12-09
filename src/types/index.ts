export type DemoRole = "participant" | "guardian" | "organizer" | "admin";
export type PublicationState =
  "draft" | "pending" | "published" | "rejected" | "closed" | "deactivated";
export type CategoryId =
  | "sports"
  | "arts"
  | "learning"
  | "volunteering"
  | "outdoors"
  | "community"
  | "internship"
  | "career"
  | "competition";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface Activity {
  id: string;
  title: string;
  categoryId: CategoryId;
  description: string;
  neighborhood: string;
  venue?: string;
  /** Venue location; missing or outside Dhaka falls back to the area centre on the map. */
  latitude?: number;
  longitude?: number;
  startsAt: string;
  endsAt: string;
  fee: number;
  stipend?: number;
  costType?: "Free" | "Paid" | "Stipend";
  submittedAt?: string;
  approvedAt?: string;
  currency: "BDT";
  minAge: number;
  maxAge: number | null;
  guardianRequired: boolean;
  organizerId: string;
  publicationState: PublicationState;
  organizerDetails?: string;
  reviewNote?: string;
  capacity?: number;
  availableSeats?: number;
  registrationDeadline?: string;
  image: string;
  imageAlt: string;
  isDemo: true;
}

export interface UserProfile {
  id: string;
  displayName: string;
  firstName: string;
  email?: string;
  phone?: string;
  age: number;
  neighborhood: string;
  interests: CategoryId[];
  guardianId?: string;
  isDemo: true;
}

export interface GuardianProfile {
  id: string;
  displayName: string;
  age: number;
  neighborhood: string;
  email: string;
  phone: string;
  dependentIds: string[];
  relationship: string;
  isDemo: true;
}

export interface Organizer {
  id: string;
  name: string;
  description: string;
  neighborhood: string;
  type?: string;
  phone?: string;
  verificationStatus: "verified" | "pending" | "unverified";
  isDemo: true;
}

export interface SavedActivity {
  id: string;
  userId: string;
  activityId: string;
  savedAt: string;
}

export interface InterestRecord {
  id: string;
  userId: string;
  activityId: string;
  createdAt: string;
  status: "interested" | "withdrawn";
}

export interface ActivitySubmission {
  id: string;
  activityId: string;
  organizerId: string;
  submittedAt: string | null;
  status: PublicationState;
  reviewNote?: string;
}

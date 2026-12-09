import { dhakaDateKey } from "../lib/activities.ts";
import type {
  Activity,
  CategoryId,
  Organizer,
  PublicationState,
} from "../types/index.ts";

const organizerDetails = [
  [
    "seed-school",
    "Palash Lane Learning School",
    "Shahbag",
    "Fictional school hosting weekend learning activities.",
  ],
  [
    "seed-sports",
    "Meghla Field Sports Club",
    "Mirpur",
    "Fictional club with junior teams and recreational training.",
  ],
  [
    "seed-university",
    "Shapla Horizon University",
    "Bashundhara",
    "Fictional university running student competitions and research placements.",
  ],
  [
    "seed-tech",
    "Byte Courtyard Dhaka",
    "Agargaon",
    "Fictional technology community running classes and student challenges.",
  ],
  [
    "seed-company",
    "River Loom Digital",
    "Gulshan",
    "Fictional private company offering supervised design and engineering placements.",
  ],
  [
    "seed-culture",
    "Krishnachura Arts House",
    "Shahbag",
    "Fictional cultural organization offering arts workshops and public performances.",
  ],
  [
    "seed-institute",
    "Lamp Lane Training Institute",
    "Karwan Bazar",
    "Fictional training institute teaching digital skills and career development.",
  ],
  [
    "seed-ngo",
    "Canopy Hands Foundation",
    "Ramna",
    "Fictional NGO organizing neighborhood volunteer projects.",
  ],
  [
    "seed-community",
    "Courtyard Neighbours Network",
    "Mohammadpur",
    "Fictional community organization running accessible neighborhood events.",
  ],
] as const;

export const expandedOrganizers: Organizer[] = organizerDetails.map(
  ([id, name, neighborhood, description], index) => ({
    id,
    name,
    neighborhood,
    description,
    verificationStatus: "verified",
    isDemo: true,
    type: [
      "academy",
      "club",
      "university",
      "club",
      "company",
      "club",
      "academy",
      "NGO",
      "club",
    ][index],
    phone: `01XXX-000-${501 + index}`,
  }),
);

type DemoListing = {
  id: string;
  title: string;
  categoryId: CategoryId;
  description: string;
  neighborhood: string;
  venue: string;
  point: [latitude: number, longitude: number];
  ages: [min: number, max: number];
  schedule: [
    day: number | "Friday" | "Saturday",
    hour: number,
    durationMinutes: number,
  ];
  organizer: (typeof organizerDetails)[number][0];
  imageAlt: string;
  fee?: number;
  stipend?: number;
  seats?: [capacity: number, available: number];
  state?: PublicationState;
  deadlineHours?: number;
  reviewNote?: string;
};

const listings: DemoListing[] = [
  {
    id: "kids-drawing-dhanmondi",
    title: "Kids' Drawing and Painting Class",
    categoryId: "arts",
    description:
      "Mix colors and paint a monsoon street scene with washable paints. Brushes, paper and aprons are provided, and children can take their work home.",
    neighborhood: "Dhanmondi",
    venue: "Pencil Courtyard Art Room",
    point: [23.7485, 90.3732],
    ages: [5, 12],
    schedule: ["Saturday", 10, 90],
    organizer: "seed-culture",
    fee: 300,
    seats: [18, 6],
    deadlineHours: 12,
    imageAlt: "Paintbrushes and a colorful artist’s palette",
  },
  {
    id: "junior-football-mirpur",
    title: "Junior Football Training",
    categoryId: "sports",
    description:
      "Practice passing, dribbling and small-sided games with junior coaches. Bring water, trainers and comfortable clothes. Beginners can join.",
    neighborhood: "Mirpur",
    venue: "Meghla Practice Field",
    point: [23.8256, 90.3659],
    ages: [7, 12],
    schedule: [1, 16, 90],
    organizer: "seed-sports",
    seats: [24, 9],
    deadlineHours: 5,
    imageAlt: "A football goal with a ball and flag",
  },
  {
    id: "childrens-stories-shahbag",
    title: "Children's Storytelling Session",
    categoryId: "arts",
    description:
      "Listen to two short Bengali stories, help make sound effects and draw a favorite character. Seating is on mats with chairs for accompanying adults.",
    neighborhood: "Shahbag",
    venue: "Palash Story Room",
    point: [23.7376, 90.3954],
    ages: [5, 12],
    schedule: [3, 11, 60],
    organizer: "seed-school",
    seats: [28, 17],
    imageAlt: "An open storybook with stars above it",
  },
  {
    id: "fun-science-aftabnagar",
    title: "Fun with Science Workshop",
    categoryId: "learning",
    description:
      "Build a paper bridge, test magnets and make a simple color spinner in small groups. Materials are included, and volunteers guide each table.",
    neighborhood: "Aftabnagar",
    venue: "Jolchhobi Science Room",
    point: [23.7678, 90.4468],
    ages: [8, 12],
    schedule: [5, 15, 120],
    organizer: "seed-school",
    fee: 200,
    seats: [20, 4],
    deadlineHours: 18,
    imageAlt: "A science flask, bubbles and a color wheel",
  },
  {
    id: "beginner-chess-uttara",
    title: "Beginner Chess Club",
    categoryId: "learning",
    description:
      "Learn how pieces move, solve a few puzzles and play a friendly practice game. Chess sets are provided and no ranking is required.",
    neighborhood: "Uttara",
    venue: "Northern Knights Reading Room",
    point: [23.8738, 90.3836],
    ages: [8, 17],
    schedule: [7, 16, 90],
    organizer: "seed-school",
    seats: [16, 5],
    deadlineHours: 24,
    imageAlt: "Chess pieces resting on a checkerboard",
  },
  {
    id: "kids-swimming-banani",
    title: "Kids' Swimming Lessons",
    categoryId: "sports",
    description:
      "A beginner session in a shallow teaching pool, with small groups, a lifeguard and a separate viewing area for guardians. Bring a swim cap and towel.",
    neighborhood: "Banani",
    venue: "Blue Reed Teaching Pool",
    point: [23.7936, 90.4042],
    ages: [6, 12],
    schedule: [10, 10, 75],
    organizer: "seed-sports",
    fee: 800,
    seats: [12, 2],
    deadlineHours: 24,
    imageAlt: "Water ripples, swimming goggles and a droplet",
  },
  {
    id: "junior-robotics-bashundhara",
    title: "Junior Robotics Challenge",
    categoryId: "competition",
    description:
      "In teams of two or three, assemble a simple kit robot and guide it through a marked course. The kit and practice time are included.",
    neighborhood: "Bashundhara",
    venue: "Shapla Maker Hall",
    point: [23.8211, 90.4499],
    ages: [10, 17],
    schedule: [16, 10, 210],
    organizer: "seed-university",
    fee: 500,
    seats: [36, 8],
    deadlineHours: 48,
    imageAlt: "A robot face with gear and battery motifs",
  },
  {
    id: "school-debate-mohammadpur",
    title: "School Debate Competition",
    categoryId: "competition",
    description:
      "School teams debate two age-appropriate topics in a friendly round-robin. Volunteer judges share feedback on arguments and delivery.",
    neighborhood: "Mohammadpur",
    venue: "Chandrabindu Assembly Hall",
    point: [23.7641, 90.3617],
    ages: [13, 17],
    schedule: [13, 14, 180],
    organizer: "seed-school",
    seats: [48, 14],
    deadlineHours: 36,
    imageAlt: "A microphone with two speech bubble motifs",
  },
  {
    id: "teen-photography-hatirjheel",
    title: "Teen Photography Workshop",
    categoryId: "arts",
    description:
      "Use a phone or camera to practice framing, reflections and motion along the lake. The group stays on pedestrian paths and returns before dark.",
    neighborhood: "Hatirjheel",
    venue: "Lake Thread Photo Meeting Point",
    point: [23.7586, 90.4144],
    ages: [13, 17],
    schedule: ["Friday", 15, 105],
    organizer: "seed-culture",
    fee: 250,
    seats: [16, 3],
    deadlineHours: 5,
    imageAlt: "A camera overlooking a lake and bridge",
  },
  {
    id: "youth-cricket-mirpur",
    title: "Youth Cricket Tournament",
    categoryId: "competition",
    description:
      "Neighborhood teams play short softball cricket matches. This fictional schedule reached team capacity and sign-up has closed.",
    neighborhood: "Mirpur",
    venue: "Meghla Boundary Ground",
    point: [23.8109, 90.3687],
    ages: [13, 17],
    schedule: [9, 9, 270],
    organizer: "seed-sports",
    state: "closed",
    seats: [64, 0],
    deadlineHours: 48,
    imageAlt: "A cricket bat, ball and set of stumps",
  },
  {
    id: "intro-python-aftabnagar",
    title: "Introduction to Python",
    categoryId: "learning",
    description:
      "Work through simple Python exercises on variables, loops and small functions. Bring a laptop if possible. The examples run in an offline editor.",
    neighborhood: "Aftabnagar",
    venue: "Byte Courtyard Study Lab",
    point: [23.7648, 90.4438],
    ages: [15, 25],
    schedule: [6, 18, 120],
    organizer: "seed-tech",
    seats: [24, 11],
    deadlineHours: 24,
    imageAlt: "A laptop showing code brackets and a cursor",
  },
  {
    id: "youth-wellbeing-dhanmondi",
    title: "Youth Mental Wellbeing Seminar",
    categoryId: "outdoors",
    description:
      "Discuss study pressure, healthy routines and ways to ask for support. The short group activities are optional, and no one has to share personal experiences.",
    neighborhood: "Dhanmondi",
    venue: "Open Window Discussion Room",
    point: [23.7413, 90.3729],
    ages: [13, 19],
    schedule: [8, 16, 90],
    organizer: "seed-community",
    seats: [32, 18],
    imageAlt: "An open window and a calm heart motif",
  },
  {
    id: "university-hackathon-bashundhara",
    title: "University Hackathon",
    categoryId: "competition",
    description:
      "Student teams spend a day prototyping a useful campus tool. A morning briefing covers judging, accessibility and what to bring.",
    neighborhood: "Bashundhara",
    venue: "Shapla Innovation Commons",
    point: [23.8184, 90.4523],
    ages: [18, 28],
    schedule: [24, 9, 480],
    organizer: "seed-university",
    fee: 500,
    state: "pending",
    seats: [72, 72],
    deadlineHours: 72,
    imageAlt: "A prototype sketch next to a laptop and lightning bolt",
  },
  {
    id: "cybersecurity-ctf-agargaon",
    title: "Cybersecurity CTF Competition",
    categoryId: "competition",
    description:
      "Teams solve fictional puzzle challenges on a closed training platform. A short orientation explains the competition rules and the boundaries of the sandbox.",
    neighborhood: "Agargaon",
    venue: "Byte Courtyard Practice Lab",
    point: [23.7804, 90.3767],
    ages: [18, 30],
    schedule: [15, 10, 240],
    organizer: "seed-tech",
    seats: [40, 13],
    deadlineHours: 24,
    imageAlt: "A shield badge and pennant on a digital grid",
  },
  {
    id: "software-internship-gulshan",
    title: "Software Engineering Internship",
    categoryId: "internship",
    description:
      "A fictional four-week placement with a mentor, a small software project and weekly reviews. The listed date is the introductory session. The stipend is for the placement.",
    neighborhood: "Gulshan",
    venue: "River Loom Engineering Room",
    point: [23.7919, 90.4158],
    ages: [18, 30],
    schedule: [22, 10, 90],
    organizer: "seed-company",
    stipend: 10000,
    seats: [8, 3],
    deadlineHours: 72,
    imageAlt: "A software workspace with a monitor and project cards",
  },
  {
    id: "graphic-internship-banani",
    title: "Graphic Design Internship",
    categoryId: "internship",
    description:
      "Build a small portfolio with guided tasks in layout, typography and illustration. The fictional placement lasts four weeks. The listed date is the orientation.",
    neighborhood: "Banani",
    venue: "River Loom Design Room",
    point: [23.7948, 90.4034],
    ages: [18, 28],
    schedule: [19, 11, 90],
    organizer: "seed-company",
    stipend: 8000,
    seats: [6, 2],
    deadlineHours: 48,
    imageAlt: "An illustration tablet, pen and color swatches",
  },
  {
    id: "research-assistantship-aftabnagar",
    title: "Research Assistantship Program",
    categoryId: "internship",
    description:
      "Help a small research team organize fictional survey records and prepare charts. The project runs for one month, with a briefing on the date shown.",
    neighborhood: "Aftabnagar",
    venue: "Shapla Field Research Annex",
    point: [23.7685, 90.4441],
    ages: [18, 30],
    schedule: [27, 14, 90],
    organizer: "seed-university",
    stipend: 5000,
    seats: [10, 4],
    deadlineHours: 72,
    imageAlt: "A clipboard, a magnifier and a small chart",
  },
  {
    id: "career-seminar-karwan-bazar",
    title: "Career Development Seminar",
    categoryId: "career",
    description:
      "Review sample CVs and practice introductions for a first job interview. Attendees can ask questions about entry-level hiring without sharing personal documents.",
    neighborhood: "Karwan Bazar",
    venue: "Lamp Lane Seminar Room",
    point: [23.7529, 90.3914],
    ages: [18, 35],
    schedule: [4, 17, 120],
    organizer: "seed-institute",
    seats: [45, 19],
    deadlineHours: 6,
    imageAlt: "A CV page, pen and an interview briefcase",
  },
  {
    id: "entrepreneurship-bootcamp-gulshan",
    title: "Entrepreneurship Bootcamp",
    categoryId: "community",
    description:
      "Work through a simple budget, interview practice and a short business pitch. The fee covers printed materials for the half-day program.",
    neighborhood: "Gulshan",
    venue: "Lamp Lane Ideas Room",
    point: [23.7856, 90.4141],
    ages: [18, 40],
    schedule: [18, 9, 240],
    organizer: "seed-institute",
    fee: 1000,
    seats: [24, 7],
    deadlineHours: 48,
    imageAlt: "A light bulb next to a rising chart and sticky note",
  },
  {
    id: "bengali-poetry-shahbag",
    title: "Bengali Poetry Evening",
    categoryId: "arts",
    description:
      "Listen to spoken Bengali poetry and join an optional open reading. Bring a short poem or come to listen. This is a drop-in evening.",
    neighborhood: "Shahbag",
    venue: "Krishnachura Reading Courtyard",
    point: [23.7397, 90.3968],
    ages: [16, 65],
    schedule: [0, 19, 90],
    organizer: "seed-culture",
    imageAlt: "A notebook and pen beside a crescent moon and feather",
  },
  {
    id: "traditional-pottery-old-dhaka",
    title: "Traditional Pottery Workshop",
    categoryId: "arts",
    description:
      "Shape a small clay bowl and decorate it with simple traditional patterns. Clay, tools and firing are included. Pieces can be collected later.",
    neighborhood: "Old Dhaka",
    venue: "Terracotta Steps Studio",
    point: [23.7109, 90.4092],
    ages: [12, 65],
    schedule: [11, 15, 120],
    organizer: "seed-culture",
    fee: 450,
    seats: [18, 5],
    deadlineHours: 24,
    imageAlt: "Terracotta bowls and a pottery wheel",
  },
  {
    id: "board-games-bashundhara",
    title: "Weekend Board Game Meetup",
    categoryId: "community",
    description:
      "Try a mix of cooperative and strategy games with hosts who explain the rules. This demo submission was returned so the organizer can clarify venue access.",
    neighborhood: "Bashundhara",
    venue: "Courtyard Table Room",
    point: [23.8159, 90.4534],
    ages: [16, 40],
    schedule: ["Saturday", 15, 150],
    organizer: "seed-community",
    fee: 200,
    state: "rejected",
    seats: [30, 30],
    deadlineHours: 18,
    reviewNote: "Please clarify step-free access and the meetup room number.",
    imageAlt: "Dice and game tokens on a tabletop",
  },
  {
    id: "community-tree-plantation-ramna",
    title: "Community Tree Plantation",
    categoryId: "volunteering",
    description:
      "Plant native saplings in a designated community garden and learn how to water and mulch them. Gloves and tools are available at the meeting point.",
    neighborhood: "Ramna",
    venue: "Canopy Hands Garden Plot",
    point: [23.7397, 90.4028],
    ages: [10, 70],
    schedule: [8, 8, 120],
    organizer: "seed-ngo",
    seats: [45, 16],
    deadlineHours: 10,
    imageAlt: "A sapling beside a garden trowel and watering can",
  },
  {
    id: "food-volunteering-mohammadpur",
    title: "Food Distribution Volunteering",
    categoryId: "volunteering",
    description:
      "Pack shelf-stable groceries, check labels and help set up a collection table. The team leader explains hygiene and distribution before the shift.",
    neighborhood: "Mohammadpur",
    venue: "Canopy Hands Sorting Room",
    point: [23.7594, 90.3612],
    ages: [18, 65],
    schedule: [2, 10, 150],
    organizer: "seed-ngo",
    seats: [22, 10],
    deadlineHours: 16,
    imageAlt: "Grocery boxes holding food parcels",
  },
  {
    id: "community-cleanup-hatirjheel",
    title: "Community Cleanup Campaign",
    categoryId: "volunteering",
    description:
      "Collect and sort litter along a short lakeside route with team leads. The organizer provides gloves, litter tongs and separate waste bags.",
    neighborhood: "Hatirjheel",
    venue: "Lake Thread Volunteer Meeting Point",
    point: [23.7559, 90.4185],
    ages: [13, 65],
    schedule: [21, 8, 120],
    organizer: "seed-ngo",
    state: "pending",
    seats: [38, 38],
    deadlineHours: 24,
    imageAlt: "A litter picker, gloves and recycling bags by the water",
  },
  {
    id: "weekend-cycling-purbachal",
    title: "Weekend Cycling Group",
    categoryId: "sports",
    description:
      "Ride an easy group loop with a stop for water and bike checks. Bring a roadworthy bicycle, helmet and lights. Riders stay with the group.",
    neighborhood: "Purbachal",
    venue: "East Meadow Cycling Meeting Point",
    point: [23.8502, 90.5087],
    ages: [16, 55],
    schedule: ["Saturday", 7, 135],
    organizer: "seed-sports",
    seats: [26, 8],
    deadlineHours: 10,
    imageAlt: "A bicycle on a quiet road with greenery",
  },
  {
    id: "womens-self-defense-dhanmondi",
    title: "Women's Self-Defense Workshop",
    categoryId: "sports",
    description:
      "Practice awareness, boundary-setting and simple movement drills with a fictional instructor. The beginner session uses mats and works in small groups.",
    neighborhood: "Dhanmondi",
    venue: "Meghla Movement Room",
    point: [23.7491, 90.3781],
    ages: [18, 60],
    schedule: [12, 16, 120],
    organizer: "seed-sports",
    seats: [20, 4],
    deadlineHours: 24,
    imageAlt: "A shield with hand and lightning motifs",
  },
  {
    id: "senior-yoga-ramna",
    title: "Senior Citizens' Morning Yoga",
    categoryId: "outdoors",
    description:
      "A gentle session with seated and standing options, breaks and slow breathing exercises. Chairs are available and a mat is optional.",
    neighborhood: "Ramna",
    venue: "Morning Canopy Lawn",
    point: [23.7373, 90.4022],
    ages: [50, 80],
    schedule: [1, 8, 60],
    organizer: "seed-community",
    seats: [25, 12],
    imageAlt: "A sunrise with a chair and leaf motif",
  },
  {
    id: "senior-digital-literacy-uttara",
    title: "Digital Literacy for Senior Citizens",
    categoryId: "learning",
    description:
      "Practice text size, video calls and spotting suspicious messages using sample content and loaner tablets. Participants do not need to share any passwords.",
    neighborhood: "Uttara",
    venue: "Lamp Lane Neighborhood Lab",
    point: [23.8769, 90.3791],
    ages: [50, 85],
    schedule: [9, 11, 120],
    organizer: "seed-institute",
    seats: [14, 6],
    deadlineHours: 18,
    imageAlt: "A tablet and phone beside video and messaging icons",
  },
  {
    id: "family-festival-sher-e-bangla-nagar",
    title: "Family Cultural Festival",
    categoryId: "arts",
    description:
      "An afternoon of folk music, puppet shows and hands-on paper crafts. Families can come at any time. Children stay with their guardian throughout the event.",
    neighborhood: "Sher-e-Bangla Nagar",
    venue: "Courtyard Festival Grounds",
    point: [23.7718, 90.3794],
    ages: [3, 90],
    schedule: [20, 14, 240],
    organizer: "seed-community",
    fee: 100,
    imageAlt: "A folk drum, music note and festive confetti",
  },
];

export function expandDemoActivities(now = new Date()): Activity[] {
  const dateKey = dhakaDateKey(now);
  const today = Date.parse(`${dateKey}T00:00:00+06:00`);
  const localWeekday = new Date(`${dateKey}T00:00:00Z`).getUTCDay();
  const hour = 3_600_000;
  const day = 24 * hour;
  const inDhaka = (ms: number) =>
    new Date(ms + 6 * hour).toISOString().slice(0, 19) + "+06:00";

  return listings.map((listing, index) => {
    const [when, startsHour, minutes] = listing.schedule;
    const weekday = when === "Friday" ? 5 : 6;
    const offset =
      typeof when === "number" ? when : (weekday - localWeekday + 7) % 7 || 7;
    const start = today + offset * day + startsHour * hour;
    const submitted = today - (8 + (index % 13)) * day + 10 * hour;
    const publicationState = listing.state ?? "published";

    return {
      id: listing.id,
      title: listing.title,
      categoryId: listing.categoryId,
      description: listing.description,
      neighborhood: listing.neighborhood,
      venue: `${listing.venue} (fictional)`,
      latitude: listing.point[0],
      longitude: listing.point[1],
      minAge: listing.ages[0],
      maxAge: listing.ages[1],
      guardianRequired: listing.ages[0] < 13,
      startsAt: inDhaka(start),
      endsAt: inDhaka(start + minutes * 60_000),
      registrationDeadline:
        listing.deadlineHours === undefined
          ? undefined
          : inDhaka(start - listing.deadlineHours * hour),
      fee: listing.fee ?? 0,
      stipend: listing.stipend,
      costType: listing.stipend ? "Stipend" : listing.fee ? "Paid" : "Free",
      currency: "BDT",
      capacity: listing.seats?.[0],
      availableSeats: listing.seats?.[1],
      organizerId: listing.organizer,
      publicationState,
      reviewNote: listing.reviewNote,
      submittedAt: inDhaka(submitted),
      approvedAt:
        publicationState === "published" || publicationState === "closed"
          ? inDhaka(submitted + day)
          : undefined,
      image: `/images/demo/${listing.id}.webp`,
      imageAlt: listing.imageAlt,
      isDemo: true,
    };
  });
}

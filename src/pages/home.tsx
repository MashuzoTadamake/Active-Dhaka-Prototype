import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  HeartHandshake,
  Leaf,
  MapPin,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/components/demo-context";
import { ActivityImage } from "@/components/activity-image";
import { ActivityCard } from "@/components/activity-card";
import { categories } from "@/data/demo";
import {
  categoryLabels,
  filterActivities,
  lowCostLimit,
  registrationStatus,
} from "@/lib/activities";
import type { CategoryId } from "@/types";

const categoryIcons = {
  sports: Bike,
  arts: Palette,
  learning: BookOpen,
  volunteering: HeartHandshake,
  outdoors: Leaf,
  community: Users,
  internship: BookOpen,
  career: Compass,
  competition: Sparkles,
};
export function HomePage() {
  const [query, setQuery] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const navigate = useNavigate();
  const { activities, discoveryAge } = useDemo();
  const neighborhoods = [
    ...new Set(
      activities
        .filter((a) => a.publicationState === "published")
        .map((a) => a.neighborhood),
    ),
  ].sort();
  const published = discoveryAge
    ? filterActivities(
        activities.filter((activity) => !registrationStatus(activity)),
        { age: discoveryAge, sort: "deadline" },
      )
    : [];
  const freeActivities = filterActivities(published, { fee: "free" }).slice(
    0,
    3,
  );
  const lowCostActivities = filterActivities(published, {
    fee: "low-cost",
  }).slice(0, 3);
  function search(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (neighborhood) params.set("neighborhood", neighborhood);
    navigate(`/explore?${params}`);
  }
  return (
    <>
      <section className="hero">
        <div className="site-container hero-grid">
          <div className="hero-content">
            <h1>
              A little curiosity.
              <br />A more <span>active life.</span>
            </h1>
            <p className="hero-description">
              Find your people. Try something new. Discover activities in Dhaka
              that fit your age, interests, and everyday life.
            </p>
            <form className="hero-search" onSubmit={search}>
              <div className="search-query">
                <Search size={19} />
                <label className="sr-only" htmlFor="home-search">
                  What would you like to try?
                </label>
                <input
                  id="home-search"
                  placeholder="What would you like to try?"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="search-location">
                <MapPin size={17} />
                <label className="sr-only" htmlFor="home-neighborhood">
                  Neighborhood
                </label>
                <select
                  id="home-neighborhood"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                >
                  <option value="">All Dhaka</option>
                  {neighborhoods.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <ChevronDown size={13} />
              </div>
              <Button type="submit" size="icon" aria-label="Search activities">
                <ArrowRight />
              </Button>
            </form>
            <div className="popular-searches">
              <span>A little inspiration:</span>
              {(["sports", "arts", "volunteering"] as CategoryId[]).map((c) => (
                <Link key={c} to={`/explore?category=${c}`}>
                  {categoryLabels[c]}
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
            <div className="hero-assurance">
              <ShieldCheck size={18} />
              <span>Age-aware discovery</span>
              <span className="small-dot" />
              <span>Organizer verification preview</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <ActivityImage
                src="/images/community.jpg"
                alt="Illustrative photo of friends enjoying time together outdoors"
                lazy={false}
              />
            </div>
            <div className="hero-note">
              <span className="hero-note-icon">
                <Sparkles size={21} />
              </span>
              <div>
                <strong>Less scrolling. More living.</strong>
                <span>There’s a whole city to discover.</span>
              </div>
            </div>
            <div className="hero-sticker">
              <Compass size={24} />
              <span>
                Go on.
                <br />
                Try something new.
              </span>
            </div>
            <span className="photo-disclaimer">
              Illustrative photography · fictional activities
            </span>
          </div>
        </div>
      </section>
      <section className="category-section site-container">
        <div className="section-heading">
          <div>
            <h2>What moves you?</h2>
            <p>
              A familiar interest or a fresh start. There’s a place for both.
            </p>
          </div>
          <Link className="text-link" to="/explore">
            Explore all activities <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((category) => {
            const Icon = categoryIcons[category.id];
            return (
              <Link
                key={category.id}
                to={`/explore?category=${category.id}`}
                className={`category-tile tile-${category.id}`}
              >
                <span className="category-icon">
                  <Icon size={25} strokeWidth={1.6} />
                </span>
                <strong>{category.name}</strong>
                <span>
                  {published.filter((a) => a.categoryId === category.id).length}{" "}
                  sample{" "}
                  {published.filter((a) => a.categoryId === category.id)
                    .length === 1
                    ? "activity"
                    : "activities"}{" "}
                  <ArrowUpRight size={13} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="featured-section">
        <div className="site-container">
          <div className="section-heading">
            <div>
              <h2>Your next good plan starts here.</h2>
              <p>
                {discoveryAge
                  ? `Age ${discoveryAge} matches, ordered by the nearest registration deadline.`
                  : "Enter a guest age to see suitable activities."}
              </p>
            </div>
            <Link className="text-link" to="/explore?sort=deadline">
              View all activities <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="activity-grid">
            {published.length === 0 && (
              <p className="profile-section-empty">
                {discoveryAge
                  ? "No active listings match this age yet."
                  : "Enter your guest age above to see activities that fit."}
              </p>
            )}
            {published.slice(0, 3).map((activity) => (
              <ActivityCard activity={activity} key={activity.id} />
            ))}
          </div>
          <p className="verification-footnote">
            <ShieldCheck size={14} />
            Shield icons represent sample organizer verification. No organizer
            has been verified in real life.
          </p>
        </div>
      </section>
      <section className="site-container budget-section">
        <div className="section-heading">
          <div>
            <h2>Good plans. No price tag.</h2>
            <p>
              Give your time, follow a curiosity, or simply get outside. These
              samples are free.
            </p>
          </div>
          <Link className="text-link" to="/explore?fee=free">
            Explore free activities <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="activity-grid">
          {discoveryAge && !freeActivities.length && (
            <p className="profile-section-empty">
              No free activities match this age yet.
            </p>
          )}
          {freeActivities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      </section>
      <section className="low-cost-section">
        <div className="site-container">
          <div className="section-heading">
            <div>
              <h2>A small spend. A new experience.</h2>
              <p>
                Paid sample activities from ৳1 to ৳{lowCostLimit}. A little room
                for something different.
              </p>
            </div>
            <Link className="text-link" to="/explore?fee=low-cost">
              Explore low-cost activities <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="activity-grid">
            {lowCostActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
          {lowCostActivities.length === 0 && (
            <div className="profile-section-empty">
              <p>
                {discoveryAge
                  ? `No low-cost samples match age ${discoveryAge} yet. Try the free activities.`
                  : "Enter a guest age to see low-cost activities."}
              </p>
              <Button variant="outline" asChild>
                <Link to="/explore?fee=free">
                  Explore free activities <ArrowRight />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
      <section className="site-container how-it-works">
        <div className="section-heading">
          <div>
            <h2>From “maybe” to your next plan.</h2>
            <p>
              How Active Dhaka works — a few simple steps, at your own pace.
            </p>
          </div>
          <Link className="text-link" to="/explore">
            Explore activities <ArrowUpRight size={17} />
          </Link>
        </div>
        <ol>
          <li>
            <strong>Find what fits</strong>
            <p>
              Search by interest, area, age, date, and budget. See the simple
              reasons an activity might suit you.
            </p>
          </li>
          <li>
            <strong>Check the details</strong>
            <p>
              Read the age range, guardian requirements, organizer information,
              deadline, and fictional fee.
            </p>
          </li>
          <li>
            <strong>Keep a good idea</strong>
            <p>
              Save an activity or mark interest. Return to My activities in this
              browser. Demo registration never books a real place.
            </p>
          </li>
        </ol>
      </section>
      <section className="site-container thoughtful-section">
        <div className="thoughtful-intro">
          <span className="thoughtful-mark">
            <HeartHandshake size={34} strokeWidth={1.4} />
          </span>
          <h2>
            A little more thought.
            <br />A better way to explore.
          </h2>
          <p>
            Built around the things that matter when finding something for
            yourself or your family.
          </p>
          <Link className="text-link" to="/profile">
            Meet your demo profile <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="thoughtful-list">
          <div>
            <span>
              <Users size={21} />
            </span>
            <div>
              <h3>The right fit for your age</h3>
              <p>
                See age ranges and guardian requirements before you make a plan.
              </p>
            </div>
          </div>
          <div>
            <span>
              <ShieldCheck size={21} />
            </span>
            <div>
              <h3>Know who’s behind it</h3>
              <p>
                Clear organizer details and sample verification labels, all in
                one place.
              </p>
            </div>
          </div>
          <div>
            <span>
              <Check size={21} />
            </span>
            <div>
              <h3>Your interests. Your pace.</h3>
              <p>
                Save your favourites and explore simple matches, with no real
                sign-up required.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="site-container role-section">
        <div className="role-section-heading">
          <h2>One city. Different ways to take part.</h2>
          <p>Explore every side of the prototype.</p>
        </div>
        <div className="role-links">
          {[
            ["Participant", "Your next plan", "/my-activities"],
            ["Guardian", "Explore for your family", "/profile"],
            ["Organizer", "Bring people together", "/organizer"],
            ["Admin", "See the review process", "/admin"],
          ].map(([name, text, to]) => (
            <Link key={name} to={to}>
              <span>{name}</span>
              <strong>{text}</strong>
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <section className="site-container">
        <div className="community-cta">
          <div>
            <h2>
              Your city has more
              <br />
              in store for you.
            </h2>
            <p>Start with an interest. See where it takes you.</p>
          </div>
          <Button variant="amber" size="lg" asChild>
            <Link to="/explore">
              Find your next activity <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

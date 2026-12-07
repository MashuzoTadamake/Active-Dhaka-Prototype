import { Search, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ActivityCard } from "@/components/activity-card";
import { PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/components/demo-context";
import { categories } from "@/data/demo";
import {
  categoryLabels,
  filterActivities,
  filterError,
  lowCostLimit,
  type DiscoveryFilters,
  type DiscoveryPreferences,
} from "@/lib/activities";
import type { CategoryId } from "@/types";

const filterKeys = [
  "q",
  "category",
  "neighborhood",
  "fee",
  "maxFee",
  "from",
  "to",
  "sort",
] as const;
export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const { profile, activities } = useDemo();
  const neighborhoods = [
    ...new Set(
      activities
        .filter((a) => a.publicationState === "published")
        .map((a) => a.neighborhood),
    ),
  ].sort();
  const filters: DiscoveryFilters = Object.fromEntries(
    filterKeys.map((key) => [key, params.get(key) ?? ""]),
  );
  const includeOtherAges = params.get("ages") === "all";
  filters.age = includeOtherAges ? "" : String(profile.age);
  const results = filterActivities(activities, filters);
  const error = filterError(filters);
  const hasFilters = includeOtherAges || filterKeys.some((key) => filters[key]);
  const budget = filters.maxFee
    ? Number(filters.maxFee)
    : filters.fee === "free"
      ? 0
      : filters.fee === "low-cost"
        ? lowCostLimit
        : undefined;
  const preferences: DiscoveryPreferences = {
    age: profile.age,
    interests:
      filters.category && Object.hasOwn(categoryLabels, filters.category)
        ? [filters.category as CategoryId]
        : profile.interests,
    selectedInterest: Boolean(filters.category),
    neighborhood: filters.neighborhood || profile.neighborhood,
    budget,
  };
  function update(key: keyof DiscoveryFilters | "ages", value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  return (
    <div className="site-container page-content">
      <PageHeading
        title="Find your kind of active."
        description="A new skill, a favourite sport, or a little time for your community. Make room for what fits you."
      />
      <div className="discovery-controls">
        <div className="explore-search">
          <Search size={18} />
          <label htmlFor="explore-search" className="sr-only">
            Search activities
          </label>
          <Input
            id="explore-search"
            value={filters.q}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Search activities, interests, or places"
          />
        </div>
        <fieldset className="discovery-filters">
          <legend className="sr-only">Activity filters</legend>
          <div className="discovery-field">
            <label htmlFor="neighborhood">Dhaka area</label>
            <select
              id="neighborhood"
              value={filters.neighborhood}
              onChange={(e) => update("neighborhood", e.target.value)}
            >
              <option value="">All Dhaka</option>
              {filters.neighborhood &&
                !neighborhoods.includes(filters.neighborhood) && (
                  <option value={filters.neighborhood}>Unknown area</option>
                )}
              {neighborhoods.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="discovery-field">
            <label htmlFor="discovery-age">Selected profile age</label>
            <Input
              id="discovery-age"
              value={`${profile.age} years · ${profile.firstName}`}
              readOnly
              aria-describedby="discovery-help"
            />
          </div>
          <div className="discovery-field">
            <label htmlFor="discovery-fee">Activity price</label>
            <select
              id="discovery-fee"
              value={filters.fee}
              onChange={(e) => update("fee", e.target.value)}
            >
              <option value="">Any price</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
              <option value="low-cost">Low-cost · ৳1–৳300</option>
              {filters.fee &&
                !["free", "paid", "low-cost"].includes(filters.fee) && (
                  <option value={filters.fee}>Unknown price option</option>
                )}
            </select>
          </div>
          <div className="discovery-field">
            <label htmlFor="discovery-budget">Maximum budget (৳)</label>
            <Input
              id="discovery-budget"
              type="number"
              min="0"
              max="9999999.99"
              step="0.01"
              inputMode="decimal"
              placeholder="No limit"
              value={filters.maxFee}
              onChange={(e) => update("maxFee", e.target.value)}
            />
          </div>
          <div className="discovery-field">
            <label htmlFor="discovery-from">Activity date from</label>
            <Input
              id="discovery-from"
              type="date"
              value={filters.from}
              onChange={(e) => update("from", e.target.value)}
            />
          </div>
          <div className="discovery-field">
            <label htmlFor="discovery-to">Activity date to</label>
            <Input
              id="discovery-to"
              type="date"
              value={filters.to}
              onChange={(e) => update("to", e.target.value)}
            />
          </div>
        </fieldset>
        <p id="discovery-help" className="discovery-help">
          Age suitability follows the selected demo profile. Guardian
          requirements still apply. Dates use Dhaka time.
        </p>
        {error && (
          <p className="filter-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="category-filters" aria-label="Filter by category">
        <Button
          variant={!filters.category ? "default" : "outline"}
          size="sm"
          aria-pressed={!filters.category}
          onClick={() => update("category", "")}
        >
          All activities
        </Button>
        {categories.map((c) => (
          <Button
            key={c.id}
            variant={filters.category === c.id ? "default" : "outline"}
            size="sm"
            aria-pressed={filters.category === c.id}
            onClick={() => update("category", c.id)}
          >
            {c.name}
          </Button>
        ))}
      </div>
      <label className="age-comparison-toggle">
        <input
          type="checkbox"
          checked={includeOtherAges}
          onChange={(e) => update("ages", e.target.checked ? "all" : "")}
        />
        Show all ages for comparison
      </label>
      <div className="discovery-explanation">
        <strong>Why an activity might fit</strong>
        <p>
          Age eligibility always uses the active fictional profile. Other
          matches use your filters and the interests of {profile.displayName}{" "}
          (age {profile.age}, {profile.neighborhood}). Labels explain matching
          age, interests, budget, or area. They are not an AI score or a
          guardian approval.
        </p>
      </div>
      <div className="results-heading discovery-results">
        <p role="status">
          <strong>{results.length}</strong> sample{" "}
          {results.length === 1 ? "activity" : "activities"}
          {filters.neighborhood
            ? ` in ${filters.neighborhood}`
            : " across Dhaka"}
        </p>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasFilters}
          onClick={() => setParams({})}
        >
          <X />
          Clear filters
        </Button>
        <div className="sort-control">
          <label htmlFor="discovery-sort">Sort by</label>
          <select
            id="discovery-sort"
            value={filters.sort || "date"}
            onChange={(e) => update("sort", e.target.value)}
          >
            <option value="date">Date · soonest first</option>
            <option value="date-desc">Date · latest first</option>
            <option value="price">Price · low to high</option>
            <option value="price-desc">Price · high to low</option>
            {filters.sort &&
              !["date", "date-desc", "price", "price-desc"].includes(
                filters.sort,
              ) && <option value={filters.sort}>Unknown sort option</option>}
          </select>
        </div>
      </div>
      {results.length ? (
        <div className="activity-grid">
          {results.map((activity) => (
            <ActivityCard
              activity={activity}
              preferences={preferences}
              exploreSearch={params.toString()}
              key={activity.id}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={30} />
          <h2>No activities found just yet.</h2>
          <p>
            {error ||
              "Try a wider date range, a different age or area, or clear your filters to explore all published samples."}
          </p>
          <Button variant="outline" onClick={() => setParams({})}>
            Clear all filters
          </Button>
        </div>
      )}
      <p className="page-end-note">
        All events, prices, availability, and verification labels are fictional.
        Saving or marking interest never reserves a place.
      </p>
    </div>
  );
}

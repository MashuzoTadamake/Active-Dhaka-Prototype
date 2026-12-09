import { lazy, Suspense, useState } from "react";
import { Columns2, List, Map as MapIcon, Search, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ActivityCard } from "@/components/activity-card";
import { PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/components/demo-context";
import { MapBoundary } from "@/components/map-boundary";
import { mapGroups } from "@/lib/map";
import { categories } from "@/data/demo";
import {
  categoryLabels,
  filterActivities,
  filterError,
  lowCostLimit,
  weekDays,
  type DiscoveryFilters,
  type DiscoveryPreferences,
} from "@/lib/activities";
import type { CategoryId } from "@/types";

const ActivityMap = lazy(() =>
  import("@/components/activity-map").then((m) => ({ default: m.ActivityMap })),
);

const filterKeys = [
  "q",
  "category",
  "neighborhood",
  "fee",
  "day",
  "maxFee",
  "from",
  "to",
  "sort",
] as const;
export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const { profile, activities, discoveryAge, ageOverride } = useDemo();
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
  filters.age = discoveryAge;
  // Without an age (a guest before entering one), Explore and its map show every age.
  const results = filterActivities(activities, filters);
  const error = filterError(filters);
  const hasFilters = filterKeys.some((key) => filters[key]);
  const viewParam = params.get("view");
  const view =
    viewParam === "map" || viewParam === "split" ? viewParam : "list";
  function clearFilters() {
    const next = new URLSearchParams(window.location.search);
    filterKeys.forEach((key) => next.delete(key));
    setParams(next);
  }
  const [activeId, setActiveId] = useState<string | null>(null);
  const mapped = results.length - mapGroups(results).unplaced.length;
  function selectFromMap(id: string) {
    setActiveId(id);
    if (view === "split")
      document
        .querySelector(`[data-activity-id="${CSS.escape(id)}"]`)
        ?.scrollIntoView({
          block: "nearest",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
  }
  const budget = filters.maxFee
    ? Number(filters.maxFee)
    : filters.fee === "free"
      ? 0
      : filters.fee === "low-cost"
        ? lowCostLimit
        : undefined;
  const preferences: DiscoveryPreferences = {
    age: discoveryAge ? profile.age : undefined,
    interests:
      filters.category && Object.hasOwn(categoryLabels, filters.category)
        ? [filters.category as CategoryId]
        : profile.interests,
    selectedInterest: Boolean(filters.category),
    neighborhood: filters.neighborhood || profile.neighborhood,
    budget,
  };
  function update(key: keyof DiscoveryFilters | "view", value: string) {
    // The URL can update before a large result set finishes rendering.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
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
            <label htmlFor="discovery-fee">Activity price</label>
            <select
              id="discovery-fee"
              value={filters.fee}
              onChange={(e) => update("fee", e.target.value)}
            >
              <option value="">Any price</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
              <option value="stipend">Stipend</option>
              <option value="low-cost">Low-cost · ৳1–৳300</option>
              {filters.fee &&
                !["free", "paid", "stipend", "low-cost"].includes(
                  filters.fee,
                ) && <option value={filters.fee}>Unknown price option</option>}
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
          <div className="discovery-field">
            <label htmlFor="discovery-day">Day of the week</label>
            <select
              id="discovery-day"
              value={filters.day}
              onChange={(event) => update("day", event.target.value)}
            >
              <option value="">Any day</option>
              {weekDays.map((day) => (
                <option key={day}>{day}</option>
              ))}
            </select>
          </div>
        </fieldset>
        <p id="discovery-help" className="discovery-help">
          {discoveryAge
            ? `Showing matches for age ${discoveryAge}${ageOverride ? " (temporary age)" : ""}. Participation uses the profile’s actual age.`
            : "Showing activities for every age. Enter a guest age above to see only those that fit."}{" "}
          Dates use Dhaka time.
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
          onClick={clearFilters}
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
            <option value="newest">Newest</option>
            <option value="deadline">Registration deadline</option>
            <option value="seats">Seats remaining</option>
            <option value="date">Date · soonest first</option>
            <option value="date-desc">Date · latest first</option>
            <option value="price">Price · low to high</option>
            <option value="price-desc">Price · high to low</option>
            {filters.sort &&
              ![
                "date",
                "date-desc",
                "price",
                "price-desc",
                "newest",
                "deadline",
                "seats",
              ].includes(filters.sort) && (
                <option value={filters.sort}>Unknown sort option</option>
              )}
          </select>
        </div>
        <div className="view-switch" role="group" aria-label="Results view">
          {(
            [
              ["list", List, "List view", results.length],
              ["map", MapIcon, "Map view", mapped],
              ["split", Columns2, "Split view", null],
            ] as const
          ).map(([id, Icon, label, count]) => (
            <button
              key={id}
              type="button"
              className={`view-switch-option view-${id}`}
              aria-pressed={view === id}
              onClick={() => update("view", id === "list" ? "" : id)}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
              {count !== null && (
                <span className="view-switch-count" aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      {!results.length ? null : view === "list" ? (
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
        <div className={`explore-${view}`}>
          {view === "split" && (
            <div className="activity-grid explore-split-list">
              {results.map((activity) => (
                <div
                  key={activity.id}
                  data-activity-id={activity.id}
                  className={`map-card-slot${activeId === activity.id ? " is-map-active" : ""}`}
                  onMouseEnter={() => setActiveId(activity.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(activity.id)}
                >
                  <ActivityCard
                    activity={activity}
                    preferences={preferences}
                    exploreSearch={params.toString()}
                  />
                </div>
              ))}
            </div>
          )}
          <div className="explore-map-pane">
            <MapBoundary
              fallback={
                <div className="empty-state" role="alert">
                  <h2>The map could not load.</h2>
                  <p>
                    Every matching activity is still available in List view.
                  </p>
                  <Button variant="outline" onClick={() => update("view", "")}>
                    Show List view
                  </Button>
                </div>
              }
            >
              <Suspense
                fallback={
                  <p className="map-loading" role="status">
                    Loading map…
                  </p>
                }
              >
                <ActivityMap
                  activities={results}
                  exploreSearch={params.toString()}
                  activeId={activeId}
                  onSelect={selectFromMap}
                />
              </Suspense>
            </MapBoundary>
          </div>
        </div>
      )}
      {results.length ? null : (
        <div className="empty-state">
          <Search size={30} />
          <h2>No activities found just yet.</h2>
          <p>
            {error ||
              "Try a different keyword, browse by activity type, or clear your filters."}
          </p>
          <Button variant="outline" onClick={clearFilters}>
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

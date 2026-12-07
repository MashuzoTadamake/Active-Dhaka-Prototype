import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ActivityCard } from "@/components/activity-card";
import { PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activities, categories } from "@/data/demo";
import { filterActivities } from "@/lib/activities";

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const neighborhood = params.get("neighborhood") ?? "";
  const results = filterActivities(activities, query, category, neighborhood);
  function update(key: string, value: string) {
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
  const hasFilters = Boolean(query || category || neighborhood);
  return (
    <div className="site-container page-content">
      <PageHeading
        title="Find your kind of active."
        description="A new skill, a favourite sport, or a little time for your community. Start exploring."
      />
      <div className="explore-toolbar">
        <div className="explore-search">
          <Search size={18} />
          <label htmlFor="explore-search" className="sr-only">
            Search activities
          </label>
          <Input
            id="explore-search"
            value={query}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Search activities, interests, or places"
          />
        </div>
        <div className="filter-field">
          <label htmlFor="neighborhood">
            <SlidersHorizontal size={15} />
            Neighborhood
          </label>
          <select
            id="neighborhood"
            value={neighborhood}
            onChange={(e) => update("neighborhood", e.target.value)}
          >
            <option value="">All Dhaka</option>
            {[...new Set(activities.map((a) => a.neighborhood))]
              .sort()
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </select>
        </div>
      </div>
      <div className="category-filters" aria-label="Filter by category">
        <Button
          variant={category === "" ? "default" : "outline"}
          size="sm"
          aria-pressed={category === ""}
          onClick={() => update("category", "")}
        >
          All activities
        </Button>
        {categories.map((c) => (
          <Button
            key={c.id}
            variant={category === c.id ? "default" : "outline"}
            size="sm"
            aria-pressed={category === c.id}
            onClick={() => update("category", c.id)}
          >
            {c.name}
          </Button>
        ))}
      </div>
      <div className="results-heading">
        <p role="status">
          <strong>{results.length}</strong> sample{" "}
          {results.length === 1 ? "activity" : "activities"}
          {neighborhood ? ` in ${neighborhood}` : " across Dhaka"}
        </p>
        {hasFilters && (
          <Button size="sm" variant="ghost" onClick={() => setParams({})}>
            <X />
            Clear filters
          </Button>
        )}
        <span>Fictional listings · Jan–Feb 2027</span>
      </div>
      {results.length > 0 ? (
        <div className="activity-grid">
          {results.map((activity) => (
            <ActivityCard activity={activity} key={activity.id} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={30} />
          <h2>No activities found just yet.</h2>
          <p>
            Try another interest or neighborhood, or clear your filters to see
            every published sample.
          </p>
          <Button variant="outline" onClick={() => setParams({})}>
            Clear all filters
          </Button>
        </div>
      )}
      <p className="page-end-note">
        Age and guardian requirements appear on each activity’s detail page.
        Personal recommendations and eligibility checks are planned for a later
        prompt.
      </p>
    </div>
  );
}

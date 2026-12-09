import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import { Plus, ShieldCheck } from "lucide-react";
import { useDemo } from "@/components/demo-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { categories } from "@/data/demo";
import { costTypeOf, formatDate } from "@/lib/activities";
import { organizerInformation } from "@/lib/demo-role";
import {
  canCloseListing,
  defaultCover,
  listingStatus,
  parseListingForm,
} from "@/lib/listings";
import { ActivityImage } from "@/components/activity-image";
import { coverError, writeCover } from "@/lib/covers";
import { areaCentre, dhakaCentre, isDhakaPoint } from "@/lib/map";
import { MapBoundary } from "@/components/map-boundary";
import { OrganizationFields } from "./accounts";
import type { Activity, Organizer, PublicationState } from "@/types";

const PickerMap = lazy(() =>
  import("@/components/activity-map").then((m) => ({ default: m.PickerMap })),
);

function LocationField({
  activity,
  area,
}: {
  activity?: Activity;
  area: string;
}) {
  const [lat, setLat] = useState(activity?.latitude?.toString() ?? "");
  const [lng, setLng] = useState(activity?.longitude?.toString() ?? "");
  const point: [number, number] | undefined =
    lat && lng && isDhakaPoint(Number(lat), Number(lng))
      ? [Number(lat), Number(lng)]
      : undefined;
  return (
    <fieldset className="workflow-wide location-picker">
      <legend>Venue location on the map (optional)</legend>
      <p>
        Click the map to place the venue, then drag the marker to adjust it.
        Without a location, the listing appears at the centre of a known Dhaka
        area.
      </p>
      <MapBoundary
        fallback={
          <p className="filter-error" role="alert">
            The map could not load. Enter the coordinates below instead.
          </p>
        }
      >
        <Suspense
          fallback={
            <p className="map-loading" role="status">
              Loading map…
            </p>
          }
        >
          <PickerMap
            point={point}
            centre={areaCentre(area) ?? dhakaCentre}
            onPick={(picked) => {
              setLat(picked.lat.toFixed(6));
              setLng(picked.lng.toFixed(6));
            }}
          />
        </Suspense>
      </MapBoundary>
      <div className="location-picker-fields">
        <label>
          Latitude
          <Input
            name="latitude"
            inputMode="decimal"
            value={lat}
            onChange={(event) => setLat(event.target.value)}
          />
        </label>
        <label>
          Longitude
          <Input
            name="longitude"
            inputMode="decimal"
            value={lng}
            onChange={(event) => setLng(event.target.value)}
          />
        </label>
      </div>
      <p className="location-picker-status" role="status">
        {point
          ? `Selected location: ${lat}, ${lng}`
          : lat || lng
            ? "Enter a location inside Dhaka (latitude 23.6–24, longitude 90.2–90.6)."
            : "No location selected."}
      </p>
    </fieldset>
  );
}

function ActivityForm({
  activity,
  organizer,
  onSave,
  onCancel,
}: {
  activity?: Activity;
  organizer: Organizer;
  onSave: (activity: Activity) => void;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  const [cost, setCost] = useState(activity ? costTypeOf(activity) : "");
  const [category, setCategory] = useState<Activity["categoryId"] | "">(
    activity?.categoryId ?? "",
  );
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [remove, setRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [imageError, setImageError] = useState("");
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => formRef.current?.querySelector("input")?.focus(), []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const result = parseListingForm(
      new FormData(event.currentTarget),
      activity,
      organizer.id,
    );
    if (!result.activity) {
      setError(result.error);
      return;
    }
    if (imageError) return;
    const listing = result.activity;
    if (
      remove ||
      (!activity?.image.startsWith("upload:") &&
        activity?.categoryId !== listing.categoryId)
    )
      listing.image = defaultCover(listing.categoryId);
    if (file) {
      setBusy(true);
      try {
        const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
        const signature =
          file.type === "image/png"
            ? [137, 80, 78, 71, 13, 10, 26, 10]
            : [255, 216, 255];
        if (!signature.every((byte, index) => header[index] === byte))
          throw new Error("Invalid image format");
        (await createImageBitmap(file)).close();
      } catch {
        setImageError("This file could not be opened as a JPEG or PNG image.");
        setBusy(false);
        return;
      }
      try {
        listing.image = `upload:${crypto.randomUUID()}`;
        await writeCover(listing.image, file);
      } catch {
        setError(
          "The cover could not be saved. Check browser storage and try again.",
        );
        setBusy(false);
        return;
      }
    }
    listing.imageAlt = `Cover for ${listing.title}`;
    onSave(listing);
  }
  return (
    <Card className="workflow-panel">
      <form ref={formRef} className="workflow-form" onSubmit={submit}>
        <h2>{activity ? "Edit activity" : "Create activity"}</h2>
        <p>
          Use fictional details. Each submission goes to the admin queue before
          it appears in Explore. Dates and times use Dhaka time.
        </p>
        <div className="workflow-fields">
          <label>
            Title
            <Input
              name="title"
              defaultValue={activity?.title}
              required
              maxLength={100}
            />
          </label>
          <div className="workflow-select">
            <label htmlFor="listing-category">Activity type</label>
            <select
              id="listing-category"
              name="category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as Activity["categoryId"] | "")
              }
              required
            >
              <option value="">Choose a type</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <label className="workflow-wide">
            Description
            <textarea
              name="description"
              defaultValue={activity?.description}
              required
              rows={3}
              maxLength={2000}
            />
          </label>
          <label>
            Dhaka area
            <Input
              name="neighborhood"
              defaultValue={activity?.neighborhood}
              required
              maxLength={70}
            />
          </label>
          <label>
            Venue
            <Input
              name="venue"
              defaultValue={activity?.venue}
              required
              maxLength={120}
            />
          </label>
          <LocationField
            activity={activity}
            area={activity?.neighborhood ?? organizer.neighborhood}
          />
          <label>
            Starts at
            <Input
              name="startsAt"
              type="datetime-local"
              defaultValue={activity?.startsAt.slice(0, 16)}
              required
            />
          </label>
          <label>
            Ends at
            <Input
              name="endsAt"
              type="datetime-local"
              defaultValue={activity?.endsAt.slice(0, 16)}
              required
            />
          </label>
          <label>
            Registration deadline
            <Input
              name="registrationDeadline"
              type="datetime-local"
              defaultValue={activity?.registrationDeadline?.slice(0, 16)}
            />
          </label>
          <label>
            Available seats (optional)
            <Input
              name="capacity"
              type="number"
              min="0"
              step="1"
              defaultValue={activity?.availableSeats ?? activity?.capacity}
            />
          </label>
          <label>
            Minimum age
            <Input
              name="minAge"
              type="number"
              min="0"
              max="120"
              defaultValue={activity?.minAge}
              required
            />
          </label>
          <label>
            Maximum age
            <Input
              name="maxAge"
              type="number"
              min="0"
              max="120"
              defaultValue={activity ? (activity.maxAge ?? 120) : ""}
              required
            />
          </label>
          <div className="workflow-select">
            <label htmlFor="listing-cost">Cost type</label>
            <select
              id="listing-cost"
              name="costType"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
              required
            >
              <option value="">Choose cost type</option>
              <option>Free</option>
              <option>Paid</option>
              <option>Stipend</option>
            </select>
          </div>
          {cost === "Paid" && (
            <label>
              Amount (BDT)
              <Input
                name="fee"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={activity?.fee || ""}
                required
              />
            </label>
          )}
          <label className="workflow-check">
            <input
              name="guardianRequired"
              type="checkbox"
              defaultChecked={activity?.guardianRequired}
            />{" "}
            Guardian must accompany participants under 18
          </label>
          <label className="workflow-wide">
            Organizer details for {organizer.name}
            <textarea
              name="organizerDetails"
              defaultValue={activity?.organizerDetails ?? organizer.description}
              rows={2}
              maxLength={600}
            />
          </label>
        </div>
        <fieldset className="workflow-fields">
          <legend>Cover image</legend>
          <label>
            JPEG or PNG, up to 2 MB
            <Input
              type="file"
              accept="image/jpeg,image/png"
              disabled={busy}
              onChange={(event) => {
                const chosen = event.target.files?.[0];
                if (!chosen) return;
                const message = coverError(chosen);
                setImageError(message);
                setFile(message ? undefined : chosen);
              }}
            />
          </label>
          <div>
            {(preview || activity?.image || category) && (
              <ActivityImage
                className="listing-cover-preview"
                src={
                  preview ||
                  (!remove &&
                  (activity?.image.startsWith("upload:") ||
                    activity?.categoryId === category)
                    ? activity?.image
                    : undefined) ||
                  (category ? defaultCover(category) : undefined)
                }
                alt="Cover preview"
              />
            )}
            {(file ||
              (!remove && activity?.image.startsWith("upload:")) ||
              imageError) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setFile(undefined);
                  setRemove(true);
                  setImageError("");
                  const input =
                    formRef.current?.querySelector<HTMLInputElement>(
                      'input[type="file"]',
                    );
                  if (input) input.value = "";
                }}
              >
                Use default cover
              </Button>
            )}
          </div>
        </fieldset>
        {imageError && (
          <p className="filter-error" role="alert">
            {imageError}
          </p>
        )}
        {error && (
          <p className="filter-error" role="alert">
            {error}
          </p>
        )}
        <div className="workflow-actions">
          <Button type="submit" disabled={busy || Boolean(imageError)}>
            {activity ? "Resubmit for review" : "Submit for review"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}

const statuses: PublicationState[] = [
  "pending",
  "published",
  "rejected",
  "closed",
  "deactivated",
  "draft",
];

export function OrganizerPage() {
  const {
    role,
    account,
    catalog,
    accounts,
    submitListing,
    changeListingStatus,
    leadsFor,
    markContacted,
    updateOrganization,
  } = useDemo();
  const [editing, setEditing] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [profileError, setProfileError] = useState("");
  const organizer = account?.organization;
  if (role !== "organizer" || !organizer)
    return (
      <>
        <PageHeading
          title="Organizer dashboard"
          description="Log in as a demo organizer to manage your listings."
        />
        <Button asChild>
          <Link to="/login">Go to demo login</Link>
        </Button>
      </>
    );
  const listings = catalog.filter(
    (activity) => activity.organizerId === account.id,
  );
  const visible = listings.filter(
    (activity) => !status || activity.publicationState === status,
  );
  function change(activity: Activity, next: "closed" | "deactivated") {
    if (
      !window.confirm(
        `${next === "closed" ? "Close" : "Deactivate"} “${activity.title}”?`,
      )
    )
      return;
    changeListingStatus(activity.id, next);
    setNotice(`${activity.title} is ${next}.`);
  }
  return (
    <>
      <PageHeading
        title="Organizer dashboard"
        description="Manage your listings, send them for review and see who is interested."
      >
        <Button onClick={() => setEditing("new")}>
          <Plus /> Create activity
        </Button>
      </PageHeading>
      <DemoNote>
        Demo Mode · Use fictional details only. Interest records do not send
        messages or make bookings.
      </DemoNote>
      <Card className="organizer-overview">
        <div className="organizer-avatar" aria-hidden="true">
          {organizer.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h2>{organizer.name}</h2>
          <p>
            {organizer.neighborhood}, Dhaka ·{" "}
            {organizer.type ?? "Fictional organizer"}
          </p>
        </div>
        <Badge>
          <ShieldCheck size={13} /> {organizer.verificationStatus} · sample
        </Badge>
      </Card>
      <details className="workflow-panel workflow-details">
        <summary>Edit organizer profile</summary>
        <form
          className="workflow-form"
          onSubmit={(event) => {
            event.preventDefault();
            const message = updateOrganization(
              new FormData(event.currentTarget),
            );
            setProfileError(message);
            if (!message) setNotice("Organizer profile updated.");
          }}
        >
          <div className="workflow-fields">
            <OrganizationFields organization={organizer} />
          </div>
          {profileError && (
            <p className="filter-error" role="alert">
              {profileError}
            </p>
          )}
          <Button>Save organizer profile</Button>
        </form>
      </details>
      <div className="workspace-stats">
        <div>
          <strong>{listings.length}</strong>
          <span>My listings</span>
        </div>
        <div>
          <strong>
            {
              listings.filter(
                (activity) => activity.publicationState === "pending",
              ).length
            }
          </strong>
          <span>Pending review</span>
        </div>
        <div>
          <strong>
            {
              listings.filter(
                (activity) => activity.publicationState === "published",
              ).length
            }
          </strong>
          <span>Approved</span>
        </div>
        <div>
          <strong>
            {listings.reduce(
              (total, activity) => total + leadsFor(activity.id).length,
              0,
            )}
          </strong>
          <span>Interest records</span>
        </div>
      </div>
      {editing && (
        <ActivityForm
          key={editing}
          activity={listings.find((activity) => activity.id === editing)}
          organizer={organizer}
          onCancel={() => setEditing(null)}
          onSave={(activity) => {
            submitListing(activity);
            setEditing(null);
            setNotice(`${activity.title} is pending review.`);
          }}
        />
      )}
      {notice && (
        <p className="workflow-notice" role="status">
          {notice}
        </p>
      )}
      <section className="dashboard-section">
        <h2>My Listings</h2>
        <div className="sort-control">
          <label htmlFor="listing-status">Filter by status</label>
          <select
            id="listing-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {listingStatus(item)}
              </option>
            ))}
          </select>
        </div>
        <div className="workflow-list">
          {!visible.length && (
            <p className="profile-section-empty">
              No listings match this status.
            </p>
          )}
          {visible.map((activity) => {
            const leads = leadsFor(activity.id);
            return (
              <Card key={activity.id} className="workflow-panel">
                <div className="workflow-row">
                  <div>
                    <h3>
                      <Link
                        className="text-link"
                        to={`/activities/${activity.id}`}
                      >
                        {activity.title}
                      </Link>
                    </h3>
                    <p>
                      {activity.neighborhood} ·{" "}
                      {activity.availableSeats ?? "Unknown"} seats remaining ·{" "}
                      {leads.length} interested
                    </p>
                  </div>
                  <Badge
                    className={`status-${activity.publicationState} workflow-status`}
                  >
                    {listingStatus(activity.publicationState)}
                  </Badge>
                </div>
                {activity.reviewNote && (
                  <p className="workflow-reason">
                    <strong>Rejection reason</strong> {activity.reviewNote}
                  </p>
                )}
                <div className="workflow-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(activity.id)}
                  >
                    Edit listing
                  </Button>
                  {canCloseListing(activity) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => change(activity, "closed")}
                    >
                      Close listing
                    </Button>
                  )}
                  {activity.publicationState !== "deactivated" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => change(activity, "deactivated")}
                    >
                      Deactivate listing
                    </Button>
                  )}
                </div>
                <details className="workflow-details">
                  <summary>Interest leads ({leads.length})</summary>
                  {!leads.length && <p>No one has expressed interest yet.</p>}
                  <div className="workflow-list">
                    {leads.map(({ person, at, contacted }) => {
                      const guardian = accounts.find(
                        (candidate) => candidate.id === person.guardianId,
                      );
                      const { fields, rule } = organizerInformation(
                        person,
                        guardian,
                      );
                      return (
                        <div className="workflow-panel" key={person.id}>
                          <p>
                            <strong>
                              {person.age < 13
                                ? "Guardian"
                                : person.age < 18
                                  ? "Teen"
                                  : "Adult"}
                            </strong>{" "}
                            ·{" "}
                            {at
                              ? formatDate(at, {
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "Timestamp unavailable"}
                          </p>
                          <p>{rule}</p>
                          <dl className="workflow-facts">
                            {fields.map(([label, value]) => (
                              <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                              </div>
                            ))}
                          </dl>
                          {contacted ? (
                            <Badge>Contacted</Badge>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                markContacted(activity.id, person.id)
                              }
                            >
                              Mark Contacted
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </details>
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}

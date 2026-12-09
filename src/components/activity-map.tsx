import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Button } from "./ui/button";
import { ActivityImage } from "./activity-image";
import {
  ageRange,
  categoryLabels,
  costLabel,
  formatDate,
  registrationStatus,
} from "@/lib/activities";
import { dhakaBounds, dhakaCentre, mapGroups } from "@/lib/map";
import type { Activity } from "@/types";

// shortcut: public OSM tiles suit a low-traffic demo; use a tile provider with an SLA for production.
const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const attribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function pin(kind: string, count: number) {
  return L.divIcon({
    className: "",
    html: `<span class="map-pin pin-${kind}">${count > 1 ? `<b>${count}</b>` : ""}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });
}

function Tiles() {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <TileLayer
        url={tileUrl}
        attribution={attribution}
        eventHandlers={{ tileerror: () => setFailed(true) }}
      />
      {failed && (
        <p className="map-tile-error" role="status">
          Map tiles could not load. Markers still work, and List view has every
          result.
        </p>
      )}
    </>
  );
}

function FitTo({ points }: { points: [number, number][] }) {
  const map = useMap();
  const key = JSON.stringify(points); // refit only when the marker set changes
  useEffect(() => {
    const bounds: [number, number][] = JSON.parse(key);
    if (bounds.length)
      // No animation: quick filter changes would interrupt an animated zoom and strand markers off-screen.
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: false });
  }, [key, map]);
  return null;
}

export function ActivityMap({
  activities,
  exploreSearch,
}: {
  activities: Activity[];
  exploreSearch: string;
}) {
  const { groups, unplaced } = mapGroups(activities);
  const kindOf = (group: (typeof groups)[number]) =>
    new Set(group.activities.map((a) => a.categoryId)).size > 1
      ? "mixed"
      : group.activities[0].categoryId;
  const legend = [...new Set(groups.map(kindOf))];
  return (
    <section className="activity-map" aria-label="Activity map of Dhaka">
      <MapContainer
        center={dhakaCentre}
        zoom={12}
        minZoom={10}
        maxBounds={dhakaBounds}
        maxBoundsViscosity={0.8}
        className="activity-map-canvas"
      >
        <Tiles />
        <FitTo points={groups.map((group) => group.point)} />
        {groups.map((group) => (
          <Marker
            key={group.point.join(",")}
            position={group.point}
            icon={pin(kindOf(group), group.activities.length)}
            title={
              group.activities.length > 1
                ? `${group.activities.length} activities at this location`
                : group.activities[0].title
            }
          >
            <Popup maxWidth={260} minWidth={220} maxHeight={360}>
              <div className="map-popup">
                {group.activities.length > 1 && (
                  <p className="map-popup-note">
                    {group.activities.length} activities share this location.
                  </p>
                )}
                {group.activities.map((activity) => (
                  <article key={activity.id}>
                    <ActivityImage
                      src={activity.image}
                      alt=""
                      className="map-popup-image"
                    />
                    <p
                      className={`map-popup-category pin-${activity.categoryId}`}
                    >
                      {categoryLabels[activity.categoryId]}
                    </p>
                    <h3>{activity.title}</h3>
                    <dl>
                      <div>
                        <dt>Ages</dt>
                        <dd>{ageRange(activity)}</dd>
                      </div>
                      <div>
                        <dt>Where</dt>
                        <dd>
                          {activity.venue ? `${activity.venue}, ` : ""}
                          {activity.neighborhood}
                        </dd>
                      </div>
                      <div>
                        <dt>When</dt>
                        <dd>
                          {formatDate(activity.startsAt, {
                            weekday: "short",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </dd>
                      </div>
                      <div>
                        <dt>Cost</dt>
                        <dd>{costLabel(activity)}</dd>
                      </div>
                    </dl>
                    {registrationStatus(activity) && (
                      <p className="map-popup-note">
                        {registrationStatus(activity)}
                      </p>
                    )}
                    <Button asChild size="sm">
                      <Link
                        to={`/activities/${activity.id}`}
                        state={{ exploreSearch }}
                      >
                        View details
                      </Link>
                    </Button>
                  </article>
                ))}
                {!group.exact && (
                  <p className="map-popup-note">
                    Approximate location: centre of{" "}
                    {group.activities[0].neighborhood}. The exact venue was not
                    provided.
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <ul className="map-legend" aria-label="Map legend">
        {legend.map((kind) => (
          <li key={kind}>
            <span
              className={`map-legend-swatch pin-${kind}`}
              aria-hidden="true"
            />
            {kind === "mixed"
              ? "Several types at one location"
              : categoryLabels[kind]}
          </li>
        ))}
      </ul>
      {unplaced.length > 0 && (
        <p className="map-unplaced" role="note">
          {unplaced.length} matching{" "}
          {unplaced.length === 1 ? "activity has" : "activities have"} no map
          location yet and {unplaced.length === 1 ? "appears" : "appear"} only
          in List view.
        </p>
      )}
    </section>
  );
}

function PickHandler({ onPick }: { onPick: (point: L.LatLng) => void }) {
  useMapEvents({ click: (event) => onPick(event.latlng) });
  return null;
}

function FollowPoint({ point }: { point?: [number, number] }) {
  const map = useMap();
  const [lat, lng] = point ?? [];
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) map.panTo([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

export function PickerMap({
  point,
  centre,
  onPick,
}: {
  point?: [number, number];
  centre: [number, number];
  onPick: (point: L.LatLng) => void;
}) {
  return (
    <MapContainer
      center={point ?? centre}
      zoom={14}
      minZoom={10}
      maxBounds={dhakaBounds}
      maxBoundsViscosity={0.8}
      className="location-picker-map"
    >
      <Tiles />
      <PickHandler onPick={onPick} />
      <FollowPoint point={point} />
      {point && (
        <Marker
          position={point}
          draggable
          title="Selected venue location"
          icon={pin("selected", 1)}
          eventHandlers={{
            dragend: (event) => onPick(event.target.getLatLng()),
          }}
        />
      )}
    </MapContainer>
  );
}

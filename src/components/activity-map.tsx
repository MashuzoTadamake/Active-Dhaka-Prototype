import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, RotateCcw } from "lucide-react";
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
  costTypeOf,
  formatDate,
  registrationStatus,
} from "@/lib/activities";
import { areaCentres, dhakaBounds, dhakaCentre, mapGroups } from "@/lib/map";
import type { Activity } from "@/types";

// shortcut: public OSM tiles suit a low-traffic demo; use a tile provider with an SLA for production.
const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const attribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const icons = new Map<string, L.DivIcon>();
function pin(kind: string, count: number, active = false) {
  const key = `${kind}|${count}|${active}`;
  if (!icons.has(key))
    icons.set(
      key,
      L.divIcon({
        className: "",
        html: `<span class="map-marker${active ? " is-active" : ""}"><span class="map-pin pin-${kind}"></span>${count > 1 ? `<b class="map-pin-count">${count}</b>` : ""}</span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30],
      }),
    );
  return icons.get(key)!;
}

const motion = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// No animation: quick filter changes would interrupt an animated zoom and strand markers off-screen.
function fitAll(map: L.Map, points: [number, number][]) {
  if (points.length)
    map.fitBounds(points, { padding: [40, 40], maxZoom: 14, animate: false });
  else map.setView(dhakaCentre, 12, { animate: false });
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

const areas = Object.keys(areaCentres);
const areaName = (name: string) =>
  name === "sher-e-bangla nagar"
    ? "Sher-e-Bangla Nagar"
    : name.replace(/(^| )\w/g, (letter) => letter.toUpperCase());

export function ActivityMap({
  activities,
  exploreSearch,
  activeId,
  onSelect,
}: {
  activities: Activity[];
  exploreSearch: string;
  activeId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [area, setArea] = useState("");
  const { groups, unplaced } = mapGroups(activities);
  const points = groups.map((group) => group.point);
  const key = JSON.stringify(points); // refit only when the marker set changes
  useEffect(() => {
    if (map) fitAll(map, JSON.parse(key));
    setArea("");
  }, [key, map]);
  // Leaflet only tracks window resizes; split layouts and view switches resize the container too.
  useEffect(() => {
    if (!map) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  const kindOf = (group: (typeof groups)[number]) =>
    new Set(group.activities.map((a) => a.categoryId)).size > 1
      ? "mixed"
      : group.activities[0].categoryId;
  const legend = [...new Set(groups.map(kindOf))];
  // Popups never wider than the map, so they fit at 320px.
  const popupWidth = Math.min(260, (map?.getSize().x ?? 400) - 60);
  function jump(name: string) {
    if (!map) return;
    setArea(name);
    if (name) map.flyTo(areaCentres[name], 14, { animate: motion() });
    else fitAll(map, points);
  }
  function focus(point: [number, number]) {
    if (!map) return;
    // Land the pin near the bottom edge so its popup has room above it.
    const zoom = Math.max(map.getZoom(), 14);
    const target = map.unproject(
      map.project(point, zoom).subtract([0, map.getSize().y / 2 - 30]),
      zoom,
    );
    map.flyTo(target, zoom, { animate: motion(), duration: 0.6 });
  }
  return (
    <section className="activity-map" aria-label="Activity map of Dhaka">
      <div className="map-toolbar">
        <div
          className="map-area-pills"
          role="group"
          aria-label="Zoom map to an area"
        >
          <button
            type="button"
            className="map-area-pill"
            aria-pressed={!area}
            onClick={() => {
              setArea("");
              map?.flyTo(dhakaCentre, 12, { animate: motion() });
            }}
          >
            All Dhaka
          </button>
          {areas.map((name) => (
            <button
              key={name}
              type="button"
              className="map-area-pill"
              aria-pressed={area === name}
              onClick={() => jump(name)}
            >
              {areaName(name)}
            </button>
          ))}
        </div>
        <button type="button" className="map-reset" onClick={() => jump("")}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset Dhaka view
        </button>
      </div>
      <MapContainer
        ref={setMap}
        center={dhakaCentre}
        zoom={12}
        minZoom={10}
        maxBounds={dhakaBounds}
        maxBoundsViscosity={0.8}
        className="activity-map-canvas"
      >
        <Tiles />
        {groups.map((group) => {
          const active = group.activities.some((a) => a.id === activeId);
          return (
            <Marker
              key={group.point.join(",")}
              position={group.point}
              icon={pin(kindOf(group), group.activities.length, active)}
              zIndexOffset={active ? 1000 : 0}
              title={
                group.activities.length > 1
                  ? `${group.activities.length} activities at this location`
                  : group.activities[0].title
              }
              eventHandlers={{
                click: () => {
                  onSelect?.(group.activities[0].id);
                  focus(group.point);
                },
              }}
            >
              <Popup
                maxWidth={popupWidth}
                minWidth={popupWidth}
                maxHeight={300}
                autoPan={false}
              >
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
                      <div className="map-popup-tags">
                        <span
                          className={`map-tag map-tag-category pin-${activity.categoryId}`}
                        >
                          {categoryLabels[activity.categoryId]}
                        </span>
                        <span className="map-tag">
                          Ages {ageRange(activity)}
                        </span>
                      </div>
                      <h3>{activity.title}</h3>
                      <p className="map-popup-line">
                        <MapPin size={13} aria-hidden="true" />
                        <span>
                          {`${activity.venue ? `${activity.venue}, ` : ""}${activity.neighborhood}`}
                        </span>
                      </p>
                      <p className="map-popup-line">
                        <CalendarDays size={13} aria-hidden="true" />
                        <span>
                          {formatDate(activity.startsAt, {
                            weekday: "short",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                      </p>
                      {registrationStatus(activity) && (
                        <p className="map-popup-note">
                          {registrationStatus(activity)}
                        </p>
                      )}
                      <div className="map-popup-foot">
                        <span
                          className={`map-tag map-tag-cost cost-${costTypeOf(activity).toLowerCase()}`}
                        >
                          {costLabel(activity)}
                        </span>
                        <Button asChild size="sm">
                          <Link
                            to={`/activities/${activity.id}`}
                            state={{ exploreSearch }}
                          >
                            View details
                          </Link>
                        </Button>
                      </div>
                    </article>
                  ))}
                  {!group.exact && (
                    <p className="map-popup-note">
                      Approximate location: centre of{" "}
                      {group.activities[0].neighborhood}. The exact venue was
                      not provided.
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      <details className="map-legend" open>
        <summary>
          Map key · {legend.length} {legend.length === 1 ? "type" : "types"}
        </summary>
        <ul aria-label="Map legend">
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
      </details>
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

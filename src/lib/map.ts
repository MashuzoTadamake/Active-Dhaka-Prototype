import type { Activity } from "../types/index.ts";

export const dhakaCentre: [number, number] = [23.8103, 90.4125];
// Greater Dhaka box; anything outside is treated as an invalid venue location.
export const dhakaBounds: [[number, number], [number, number]] = [
  [23.6, 90.2],
  [24.0, 90.6],
];
// Approximate fictional area centres, used when a listing has no exact venue (WBS 8.1(d)).
export const areaCentres: Record<string, [number, number]> = {
  aftabnagar: [23.7672, 90.4447],
  badda: [23.7806, 90.4265],
  dhanmondi: [23.7461, 90.3742],
  gulshan: [23.7925, 90.4078],
  mirpur: [23.8223, 90.3654],
  mohammadpur: [23.7662, 90.3589],
  uttara: [23.8759, 90.3795],
};

export function isDhakaPoint(lat: unknown, lng: unknown) {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    lat >= dhakaBounds[0][0] &&
    lat <= dhakaBounds[1][0] &&
    lng >= dhakaBounds[0][1] &&
    lng <= dhakaBounds[1][1]
  );
}

export function areaCentre(area: string) {
  return areaCentres[area.trim().toLowerCase()];
}

export function activityPosition(
  activity: Pick<Activity, "latitude" | "longitude" | "neighborhood">,
) {
  if (isDhakaPoint(activity.latitude, activity.longitude))
    return {
      point: [activity.latitude, activity.longitude] as [number, number],
      exact: true,
    };
  const point = areaCentre(activity.neighborhood);
  return point ? { point, exact: false } : null;
}

/** Groups activities at the same spot so overlapping markers become one marker with a list. */
export function mapGroups<T extends Activity>(activities: T[]) {
  const groups = new Map<
    string,
    { point: [number, number]; exact: boolean; activities: T[] }
  >();
  const unplaced: T[] = [];
  for (const activity of activities) {
    const position = activityPosition(activity);
    if (!position) {
      unplaced.push(activity);
      continue;
    }
    const key = position.point.map((n) => n.toFixed(5)).join(",");
    const group = groups.get(key);
    if (group) group.activities.push(activity);
    else groups.set(key, { ...position, activities: [activity] });
  }
  return { groups: [...groups.values()], unplaced };
}

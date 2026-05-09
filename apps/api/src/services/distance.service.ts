export async function calculateDrivingDistance(
  farmerLat: number,
  farmerLng: number,
  expertAddress: string
): Promise<number> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY is not set");

  const origin = `${farmerLat},${farmerLng}`;
  const url =
    `https://maps.googleapis.com/maps/api/distancematrix/json` +
    `?origins=${encodeURIComponent(origin)}` +
    `&destinations=${encodeURIComponent(expertAddress)}` +
    `&key=${key}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Distance Matrix HTTP error: ${res.status}`);

  console.log('this is response from google maps api..........:',res)

  const data = (await res.json()) as {
    status: string;
    rows: { elements: { status: string; distance: { value: number } }[] }[];
  };

  if (data.status !== "OK") throw new Error(`Distance Matrix API: ${data.status}`);

  const element = data.rows[0]?.elements[0];
  if (!element || element.status !== "OK") {
    throw new Error(`Distance Matrix element: ${element?.status ?? "NO_RESULT"}`);
  }

  return element.distance.value / 1000; // metres → km
}

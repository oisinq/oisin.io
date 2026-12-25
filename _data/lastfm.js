export default async function () {
  const apiKey = process.env.LASTFM_API_KEY;
  if (!apiKey) return [];

  const url = new URL("https://ws.audioscrobbler.com/2.0/");
  url.search = new URLSearchParams({
    method: "user.gettopalbums",
    user: "oisin1001",
    api_key: apiKey,
    format: "json",
    period: "7day",
    limit: "7",
  });

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Last.fm unavailable");
    const { topalbums } = await response.json();
    return topalbums.album.map((album) => ({
      artist: album.artist.name,
      title: album.name,
      imageSrc: album.image?.find((image) => image.size === "extralarge")?.["#text"],
      alt: `Album art for the album "${album.name}" by ${album.artist.name}`,
      url: album.url,
    }));
  } catch {
    // The request URL contains the API key. Keep it out of build logs.
    console.warn("Could not load Last.fm albums. Skipping the weekly list.");
    return [];
  }
}

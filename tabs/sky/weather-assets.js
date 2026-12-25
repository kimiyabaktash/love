// Only the weather scene a card actually shows is fetched, after boot, so first
// paint stays light; the phase gradient shows until it arrives.
export const loadWeatherArt = key => Kimia.get('lib/art').loadArt(`--wx-${key}`, `weather-${key}`);


import { json } from '@sveltejs/kit';

const USERNAME = 'leekproof';
const API_URL = `https://sonosphere.fm/api/user/nowplaying?name=${USERNAME}`;

type TrackResponse = {
	playing: boolean;
	title: string | null;
	artist: string | null;
	album: string | null;
	duration: number | null;
	coverArt: string | null;
};

let lastSuccessfulTrack: TrackResponse | null = null;

function unavailable() {
	return json(
		lastSuccessfulTrack ?? {
			playing: false,
			title: null,
			artist: null,
			album: null,
			duration: null,
			coverArt: null
		}
	);
}

export async function GET() {
	try {
		const response = await fetch(API_URL, {
			signal: AbortSignal.timeout(15000),
			headers: {
				Accept: 'application/json'
			}
		});

		if (!response.ok) {
			throw new Error(`Sonosphere returned ${response.status}`);
		}

		const data = await response.json();

		// Currently playing
		if (data.t === 'nowplaying' && data.nowPlaying) {
			const track = data.nowPlaying;

			const result: TrackResponse = {
				playing: true,
				title: track.title ?? null,
				artist: track.artist ?? null,
				album: track.album ?? null,
				duration: track.duration != null
					? track.duration * 1000
					: null,
				coverArt: track.imageUrl ?? null
			};

			if (result.title && result.artist) {
				lastSuccessfulTrack = result;
				return json(result);
			}
		}

		// Nothing playing: retain the last successful track
		if (lastSuccessfulTrack) {
			return json({
				...lastSuccessfulTrack,
				playing: false
			});
		}

		return unavailable();
	} catch (error) {
		console.error('Sonosphere unavailable:', error);
		return unavailable();
	}
}

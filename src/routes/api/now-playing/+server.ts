
import { json } from '@sveltejs/kit';

const USERNAME = 'leekproof';

const SONOSPHERE_URL =
	`https://sonosphere.fm/api/user/nowplaying?name=${USERNAME}`;

const LISTENBRAINZ_URL =
	`https://api.listenbrainz.org/1/user/${USERNAME}/playing-now`;

type TrackResponse = {
	playing: boolean;
	status: string | null;
	title: string | null;
	artist: string | null;
	album: string | null;
	duration: number | null;
	coverArt: string | null;
};

let lastSuccessfulTrack: TrackResponse | null = null;

const emptyTrack: TrackResponse = {
	playing: false,
	status: null,
	title: null,
	artist: null,
	album: null,
	duration: null,
	coverArt: null
};

function unavailable() {
	return json(lastSuccessfulTrack ?? emptyTrack);
}

function saveTrack(track: TrackResponse) {
	if (track.title && track.artist) {
		lastSuccessfulTrack = track;
		return json(track);
	}

	return null;
}

async function fetchSonosphere(): Promise<TrackResponse | null> {
	const response = await fetch(SONOSPHERE_URL, {
		signal: AbortSignal.timeout(10000),
		headers: {
			Accept: 'application/json'
		}
	});

	if (!response.ok) {
		throw new Error(`Sonosphere returned ${response.status}`);
	}

	const data = await response.json();

	if (data.t === 'nowplaying' && data.nowPlaying) {
		const track = data.nowPlaying;

		return {
			playing: true,
			status: null,
			title: track.title ?? null,
			artist: track.artist ?? null,
			album: track.album ?? null,
			duration: track.duration != null
				? track.duration * 1000
				: null,
			coverArt: track.imageUrl ?? null
		};
	}

	return null;
}

async function fetchListenBrainz(): Promise<TrackResponse | null> {
	const response = await fetch(LISTENBRAINZ_URL, {
		signal: AbortSignal.timeout(10000),
		headers: {
			Accept: 'application/json'
		}
	});

	if (!response.ok) {
		throw new Error(`ListenBrainz returned ${response.status}`);
	}

	const data = await response.json();
	const payload = data.payload;
	const track = payload?.listens?.[0]?.track_metadata;

	if (!track) return null;

	const playing = payload?.playing_now === true;
	const additional = track.additional_info ?? {};

	return {
		playing,
		status: playing ? null : 'last listened to',
		title: track.track_name ?? null,
		artist: track.artist_name ?? null,
		album: additional.release_name ?? null,
		duration: additional.duration_ms ?? null,
		coverArt: additional.art?.[0]?.['#text'] ?? null
	};
}

export async function GET() {
	// Try Sonosphere first
	try {
		const track = await fetchSonosphere();

		if (track) {
			const result = saveTrack(track);
			if (result) return result;
		} else if (lastSuccessfulTrack) {
			return json({
				...lastSuccessfulTrack,
				playing: false,
				status: 'last listened to'
			});
		}
	} catch (error) {
		console.warn(
			'Sonosphere unavailable:',
			error instanceof Error ? error.message : error
		);
	}

	// Fall back to ListenBrainz
	try {
		const track = await fetchListenBrainz();

		if (track) {
			const result = saveTrack(track);
			if (result) return result;
		}
	} catch (error) {
		console.warn(
			'ListenBrainz unavailable:',
			error instanceof Error ? error.message : error
		);
	}

	return unavailable();
}

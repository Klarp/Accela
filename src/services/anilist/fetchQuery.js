import { anilistQueue } from './anilistQueue.js';

export async function fetchQuery(query, options) {
	const response = await fetch('https://graphql.anilist.co', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Accept': 'application/json',
		},
		body: JSON.stringify({ query, variables: options }),
		signal: AbortSignal.timeout(15_000),
	});

	if (!response.ok) {
		const error = new Error(`AniList returned HTTP ${response.status}`);
		error.status = response.status;
		error.retryAfter = response.headers.get('retry-after');

		if (response.status === 429) {
			pauseForRateLimit(error.retryAfter);
		}

		throw error;
	}

	const result = await response.json();

	if (result.errors?.length) {
		throw new Error('AniList returned GraphQL errors', {
			cause: result.errors,
		});
	}

	return result.data.Page;
}

let pausedUntil = 0;
let resumeTimer;

function pauseForRateLimit(retryAfter) {
	const now = Date.now();
	const value = retryAfter?.trim();
	const seconds = value && /^\d+$/.test(value) ? Number(value) : NaN;
	const date = value && !/^\d+$/.test(value) ? Date.parse(value) : NaN;

	const delay = Number.isFinite(seconds)
		? seconds * 1_000
		: Number.isFinite(date) ? Math.max(0, date - now) : 60_000;

	pausedUntil = Math.max(pausedUntil, now + delay);
	anilistQueue.pause();
	clearTimeout(resumeTimer);

	function resumeWhenReady() {
		const remaining = pausedUntil - Date.now();
		if (remaining > 0) {
			resumeTimer = setTimeout(resumeWhenReady, Math.min(remaining, 2_147_483_647));
		} else {
			anilistQueue.start();
		}
	}

	resumeWhenReady();
}
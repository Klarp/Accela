import PQueue from 'p-queue';

export const anilistQueue = new PQueue(
	{
		intervalCap: 29,
		interval: 60_000,
		strict: true,
	});
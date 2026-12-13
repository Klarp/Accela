import { MessageFlags } from 'discord.js';
import { MediaPage } from '../../models/mediaPage.js';
import { StudioPage } from '../../models/studioPage.js';
import { StaffPage } from '../../models/staffPage.js';
import { staffQuery, mediaQuery, studioQuery } from './queries.js';
import { formatSelectedOptions } from '../../utils/formatters.js';
import { messageHandler } from '../../utils/messageHandler.js';
import { fetchQuery } from './fetchQuery.js';
import { anilistQueue } from './anilistQueue.js';

export async function searchQuery(interaction, options) {
	try {
		await interaction.deferReply();
		// Page results from the query
		let pageResults;

		if (options.type === 'ANIME' || options.type === 'MANGA') {
			const pageData = await addQuery(mediaQuery, options, interaction);
			if (pageData === null) return;

			if (!Array.isArray(pageData?.media)) {
				throw new Error('AniList returned an invalid page response');
			}

			if (!pageData || !pageData.media || pageData.media.length === 0) {
				const selectedOptions = formatSelectedOptions(options);
				await interaction.editReply(
					`No results found for "${options.search}"\n\n**With filters:**\n${selectedOptions}`,
				);
				return;
			}

			pageResults = new MediaPage(pageData, { ...options });
		} else if (options.type === 'STAFF') {
			const pageData = await addQuery(staffQuery, { search: options.search }, interaction);
			if (pageData === null) return;

			if(!Array.isArray(pageData?.staff)) {
				throw new Error('Anilist returned an invalid page response');
			}

			if (!pageData || !pageData.staff || pageData.staff.length === 0) {
				await interaction.editReply(
					`No results found for "${options.search}"`,
				);
				return;
			}

			pageResults = new StaffPage(pageData, { ...options });
		} else if(options.type === 'STUDIO') {
			const pageData = await addQuery(studioQuery, { search: options.search }, interaction);
			if (pageData === null) return;

			if(!Array.isArray(pageData?.studios)) {
				throw new Error('AniList returned an anvalid page response');
			}

			if (!pageData || !pageData.studios || pageData.studios.length === 0) {
				await interaction.editReply(
					`No results found for "${options.search}"`,
				);
				return;
			}

			pageResults = new StudioPage(pageData, { ...options });
		} else {
			throw new Error('Invalid type in options');
		}

		if (options.version === 'v2') {
			const mediaContainer = await pageResults.createMessagev2();
			return messageHandler(interaction, mediaContainer, pageResults, options);
		}
		const pageContent = await pageResults.createMessage();
		return await messageHandler(interaction, pageContent, pageResults, options);
	} catch(err) {
		console.error(`Failed to send information on "${options.search}":`, err);
		if (interaction.deferred) {
			await interaction.editReply({
				content: `An error occured while fetching information for "${options.search}"`,
			});
		} else if (interaction.replied) {
			await interaction.followUp({
				content: `An error occurred while fetching information for "${options.search}"`,
        		flags: MessageFlags.Ephemeral,
			});
		} else {
			await interaction.reply({
				content: `An error occured while fetching information for "${options.search}"`,
				flags: MessageFlags.Ephemeral,
			});
		}
	}
}

// Adds query to the queue
async function addQuery(pageQuery, options, interaction) {
	const controller = new AbortController();
	const queueTimeout = new Error('AniList queue wait timed out');
	const timer = setTimeout(() => controller.abort(queueTimeout), 5 * 60_000);

	try {
		if (anilistQueue.size >= 58) {
			await interaction.editReply('The search queue is busy. Please try again later.');
			return null;
		}

		return await anilistQueue.add(async () => {
			clearTimeout(timer);
			return await fetchQuery(pageQuery, options);
		}, { signal: controller.signal });
	} catch(error) {
		if (error === queueTimeout) {
			console.error('AniList queue wait timed out:', error);
			await interaction.editReply('The search queue is busy. Please try again later');
			return null;
		}
		throw error;
	} finally {
		clearTimeout(timer);
	}
}
import { EmbedBuilder } from 'discord.js';

export class StudioInfo {
	constructor(studio = {}) {
		const {
			name,
			id,
			siteUrl,
			isAnimationStudio,
			media = {},
		} = studio;

		this.name = name || '';
		this.id = id;
		this.siteUrl = siteUrl;
		this.isAnimationStudio = isAnimationStudio;
		this.media = media ?? {};
	}

	// Deprecated
	buildEmbed() {
		const studioEmbed = new EmbedBuilder()
			.setAuthor({
				name: 'AniList [Unoffical]',
				url: 'https://anilist.co',
				iconURL: 'https://anilist.co/img/icons/android-chrome-512x512.png',
			})
			.setColor('#2e51a2')
			.setTitle(this.name || 'Error: Studio Name Missing')
			.setURL(this.siteUrl);

		const edges = this.media.edges ?? [];

		if (edges.length === 0) {
			studioEmbed.setDescription('No associated media found');
		}

		for (const edge of edges) {
			const media = edge?.node;
			if (!media) continue;
			if (media.isAdult !== false) {
				studioEmbed.addFields({
					name: 'Blocked Media',
					value: 'Media blocked by content filter',
					inline: true,
				});
				continue;
			}

			const mediaName = media.title?.romaji || 'Unknown';
			const mediaLink = media.siteUrl ? `[View on AniList](${media.siteUrl})` : '';
			const studioRole = edge.isMainStudio ? 'Main studio' : 'Associated studio';
			const fieldName = mediaName.length > 50
				? `${mediaName.substring(0, 47)}...`
				: mediaName;

			studioEmbed.addFields({
				name: fieldName,
				value: `${studioRole}\n${mediaLink}`,
				inline: true,
			});
		}

		const animationStudio = this.isAnimationStudio === true ? '✅'
			: this.isAnimationStudio === false ? '❌' : 'Unknown';


		studioEmbed.setFooter({ text: `AniList ID: ${this.id} | Animation Studio: ${animationStudio}` });
		return studioEmbed;
	}
}
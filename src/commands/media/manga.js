import { SlashCommandBuilder } from 'discord.js';
import { searchQuery } from '../../services/anilist/searchQuery.js';

export default {
	cooldown: 5,
	data: new SlashCommandBuilder()
		.setName('manga')
		.setDescription('Finds information on a manga (AniList)')
		.addSubcommand((subcommand) =>
			subcommand
				.setName('v1')
				.setDescription('Classic version using embeds')
				.addStringOption(option =>
					option.setName('name')
						.setDescription('The name of the manga')
						.setRequired(true),
				)
				.addStringOption(option =>
					option.setName('status')
						.setDescription('The status of the manga')
						.addChoices(
							{ name: 'Finished', value: 'FINISHED' },
							{ name: 'Releasing', value: 'RELEASING' },
							{ name: 'Not Yet Released', value: 'NOT_YET_RELEASED' },
							{ name: 'Cancelled', value: 'CANCELLED' },
							{ name: 'Hiatus (rip)', value: 'HIATUS' },
						),
				)
				.addStringOption(option =>
					option.setName('format')
						.setDescription('The format of the manga')
						.addChoices(
							{ name: 'Manga', value: 'MANGA' },
							{ name: 'Novel', value: 'NOVEL' },
							{ name: 'One Shot', value: 'ONE_SHOT' },
						),
				),
		)
		.addSubcommand((subcommand) =>
			subcommand
				.setName('v2')
				.setDescription('New version using containers')
				.addStringOption(option =>
					option.setName('name')
						.setDescription('The name of the manga')
						.setRequired(true),
				)
				.addStringOption(option =>
					option.setName('status')
						.setDescription('The status of the manga')
						.addChoices(
							{ name: 'Finished', value: 'FINISHED' },
							{ name: 'Releasing', value: 'RELEASING' },
							{ name: 'Not Yet Released', value: 'NOT_YET_RELEASED' },
							{ name: 'Cancelled', value: 'CANCELLED' },
							{ name: 'Hiatus (rip)', value: 'HIATUS' },
						),
				)
				.addStringOption(option =>
					option.setName('format')
						.setDescription('The format of the manga')
						.addChoices(
							{ name: 'Manga', value: 'MANGA' },
							{ name: 'Novel', value: 'NOVEL' },
							{ name: 'One Shot', value: 'ONE_SHOT' },
						),
				),
		),
	async execute(interaction) {
		const mediaName = interaction.options.getString('name');
		const mediaStatus = interaction.options.getString('status');
		const mediaFormat = interaction.options.getString('format');

		const options = {
			search: mediaName,
			type: 'MANGA',
			isAdult: false,
			version: 'v1',
		};

		if (mediaStatus) options.status = mediaStatus;
		if (mediaFormat) options.format = mediaFormat;

		if (interaction.options.getSubcommand() === 'v2') options.version = 'v2';

		await searchQuery(interaction, options);
	},
};
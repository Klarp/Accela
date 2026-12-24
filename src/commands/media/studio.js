import { SlashCommandBuilder } from 'discord.js';
import { searchQuery } from '../../services/anilist/searchQuery.js';

export default {
	cooldown: 5,
	owner: true,
	data: new SlashCommandBuilder()
		.setName('studio')
		.setDescription('Finds information on a studio and it\'s associated media (AniList)')
		.addStringOption(option =>
			option.setName('name')
				.setDescription('The name of the studio')
				.setRequired(true),
		),
	async execute(interaction) {
		const studioName = interaction.options.getString('name');

		const options = {
			search: studioName,
			type: 'STUDIO',
		};

		await searchQuery(interaction, options);
	},
};
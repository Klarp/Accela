import { SlashCommandBuilder } from 'discord.js';
import { searchQuery } from '../../services/anilist/searchQuery.js';

export default {
	cooldown: 5,
	data: new SlashCommandBuilder()
		.setName('staff')
		.setDescription('Finds information on a staff member (AniList)')
		.addStringOption(option =>
			option.setName('name')
				.setDescription('The name of the staff member')
				.setRequired(true),
		),
	async execute(interaction) {
		const staffName = interaction.options.getString('name');

		const options = {
			search: staffName,
			type: 'STAFF',
		};

		await searchQuery(interaction, options);
	},
};
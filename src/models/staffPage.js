import { StringSelectMenuOptionBuilder, StringSelectMenuBuilder, ActionRowBuilder, TextDisplayBuilder } from 'discord.js';
import { StaffInfo } from './staffInfo.js';

export class StaffPage {
	constructor(data, options) {
		if (!data) {
			throw new Error('Staff data is required');
		}

		this.data = data?.staff || [];
		this.options = options;
	}

	async createMessage(pageNumber) {
		try {
			const staff = await this.getStaff(pageNumber);
			const container = await staff.buildContainer();
			const menu = this.buildMenu();
			const footer = this.buildFooter();

			return container
				.addSeparatorComponents((seperator) => seperator)
				.addActionRowComponents(menu)
				.addSeparatorComponents((seperator) => seperator)
				.addTextDisplayComponents(footer);
		} catch (err) {
			throw new Error('Failed to create staff message', { cause: err });
		}
	}

	buildMenu() {
		if (!this.data || !Array.isArray(this.data) || this.data.length === 0) {
			throw new Error('No media available to build menu');
		}

		const staffMenu = this.data.map((item, index) => {
			const name = item?.name || {};
			const label = name.full || name.native || 'Error: Name not found';
			const truncatedLabel = label.length > 100 ? `${label.substring(0, 97)}...` : label;
			const description = name.native || '';
			const truncatedDescription = description.length > 100 ? `${description.substring(0, 97)}...` : description;
			const option = new StringSelectMenuOptionBuilder()
				.setLabel(truncatedLabel)
				.setValue(index.toString());

			if (truncatedDescription) {
				option.setDescription(truncatedDescription);
			}

			return option;
		});

		const selectMenu = new StringSelectMenuBuilder()
			.setCustomId('staff_menu')
			.setPlaceholder('More Results')
			.addOptions(staffMenu);

		return new ActionRowBuilder().addComponents(selectMenu);
	}

	buildFooter() {
		return new TextDisplayBuilder().setContent('-# AniList (Unofficial)');
	}

	async getStaff(pageNumber) {
		if (!this.data || this.data.length === 0) {
			throw new Error('No staff data available');
		}

		const selectedStaff = pageNumber !== undefined ? this.data[pageNumber] : this.data[0];

		if (!selectedStaff?.name) {
			throw new Error('Invalid staff data: missing name');
		}

		return new StaffInfo(selectedStaff);
	}
}
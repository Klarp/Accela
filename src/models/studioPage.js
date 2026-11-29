import { StringSelectMenuOptionBuilder, StringSelectMenuBuilder, ActionRowBuilder } from 'discord.js';
import { StudioInfo } from './studioInfo.js';

export class StudioPage {
	constructor(data, options) {
		if (!data) {
			throw new Error('Studio data is required');
		}

		this.data = data?.studios || [];
		this.options = options;
	}

	async createMessage(pageNumber) {
		try {
			const staff = await this.getStudio(pageNumber);
			const embed = await staff.buildEmbed();
			const menu = this.buildMenu();
			return { embeds: [embed], components: [menu] };
		} catch (err) {
			throw new Error('Failed to create studio message', { cause: err });
		}
	}

	buildMenu() {
		if (!this.data || !Array.isArray(this.data) || this.data.length === 0) {
			throw new Error('No studios available to build menu');
		}

		const studioMenu = this.data.map((item, index) => {
			const name = item?.name || 'Error: name not found';
			const label = name.length > 100 ? `${name.substring(0, 97)}...` : name;
			const option = new StringSelectMenuOptionBuilder()
				.setLabel(label)
				.setValue(index.toString());
			return option;
		});

		const selectMenu = new StringSelectMenuBuilder()
			.setCustomId('studio_menu')
			.setPlaceholder('More Results')
			.addOptions(studioMenu);

		return new ActionRowBuilder().addComponents(selectMenu);
	}

	async getStudio(pageNumber) {
		if (!this.data || this.data.length === 0) {
			throw new Error('No studio data available');
		}

		const selectedStudio = pageNumber !== undefined ? this.data[pageNumber] : this.data[0];

		if (!selectedStudio?.name) {
			throw new Error('Invalid studio data: missing name');
		}

		return new StudioInfo(selectedStudio);
	}
}
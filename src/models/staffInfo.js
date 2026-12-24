import { CollapsibleBuilder, ContainerBuilder, EmbedBuilder, SectionBuilder, ComponentType } from 'discord.js';
import { formatDate } from '../utils/formatters.js';
import dedent from 'dedent';

export class StaffInfo {
	constructor(staff = {}) {
		const {
			name = {},
			age,
			gender,
			homeTown,
			primaryOccupations = [],
			languageV2,
			image,
			dateOfBirth = {},
			dateOfDeath = {},
			siteUrl,
			description,
			id,
		} = staff;

		this.fullName = name?.full || '';
		this.nativeName = name?.native || '';
		this.age = typeof age === 'number' ? age : 'Unknown';
		this.gender = gender || 'Unknown';
		this.homeTown = homeTown || 'Unknown';
		this.primaryOccupations = this.formatOccupations(primaryOccupations) || [];
		this.languageV2 = languageV2 || 'Unknown';
		this.image = image || null;
		this.dateOfBirth = dateOfBirth ?? {};
		this.dateOfDeath = dateOfDeath ?? {};
		this.siteUrl = siteUrl || null;
		this.description = description || '';
		this.id = id;
	}

	// Deprecated
	buildEmbed() {
		const { year, month, day } = this.dateOfDeath;
		const hasDeathDate = [year, month, day].some(value => value != null);
		const deathLine = hasDeathDate
			? `\n**Date of Death:** ${formatDate(year, month, day)}`
			: '';
		return new EmbedBuilder()
			.setAuthor({
				name: 'AniList [Unoffical]',
				url: 'https://anilist.co',
				iconURL: 'https://anilist.co/img/icons/android-chrome-512x512.png',
			})
			.setColor('#2e51a2')
			.setTitle(this.fullName || 'Error: Full Name Missing')
			.setURL(this.siteUrl)
			.setThumbnail(this.image?.large)
			.setDescription(dedent`${this.nativeName}

			**Primary Occupations:** ${this.primaryOccupations} | **Language:** ${this.languageV2}

			**Age:** ${this.age} | **Gender:** ${this.gender}
			
			**Hometown:** ${this.homeTown}

			**Date of Birth:** ${formatDate(this.dateOfBirth.year, this.dateOfBirth.month, this.dateOfBirth.day)}${deathLine}

			**Description**
			${this.description}`
				.replace(/\t/g, ''))
			.setFooter({ text: `AniList ID: ${this.id}` });
	}

	buildContainer() {
		const { year, month, day } = this.dateOfDeath;
		const hasDeathDate = [year, month, day].some(value => value != null);
		const deathLine = hasDeathDate
			? `\n**Date of Death:** ${formatDate(year, month, day)}`
			: '';

		const descriptionDropdown = new CollapsibleBuilder({
			items:[
				{
					label: 'View Description',
					components: [{
						type: ComponentType.TextDisplay,
						content: this.description,
					}],
				},
			],
		});

		const staffSection = new SectionBuilder()
			.addTextDisplayComponents((staffText) =>
				staffText.setContent(dedent`
			### ${this.fullName}
			${this.nativeName}

			**Primary Occupations:** ${this.primaryOccupations} | **Language:** ${this.languageV2}

			**Age:** ${this.age} | **Gender:** ${this.gender}
			
			**Hometown:** ${this.homeTown}

			**Date of Birth:** ${formatDate(this.dateOfBirth.year, this.dateOfBirth.month, this.dateOfBirth.day)}${deathLine}
			`),
			)
			.setThumbnailAccessory(
				(thumbnail) => thumbnail.setDescription('Photo of the staff member').setURL(this.image?.large),
			);

		return new ContainerBuilder()
			.addSectionComponents(staffSection)
			.addSeparatorComponents((seperator) => seperator)
			.addCollapsibleComponents(descriptionDropdown);
	}

	formatOccupations(occupations) {
		return occupations?.length ? occupations.join(', ') : 'Unknown';
	}
}
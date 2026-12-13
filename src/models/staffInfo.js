import { EmbedBuilder } from 'discord.js';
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
		this.description = this.formatDescription(description, siteUrl);
		this.id = id;
	}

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

	formatDescription(description, siteUrl) {
		if (!description) return 'No description available';

		const cleanedDescription = description
			.replace(/<br\s*\/?>/gi, '\n')
			.replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*?)?\s*\/?>/gi, '');
		return cleanedDescription.length > 300 ? `${cleanedDescription.slice(0, 300)}... [(Read More)](${siteUrl})` : cleanedDescription;
	}

	formatOccupations(occupations) {
		return occupations?.length ? occupations.join(', ') : 'Unknown';
	}
}
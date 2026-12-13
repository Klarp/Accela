import { MessageFlags } from 'discord.js';

export async function messageHandler(interaction, content, page, options) {
	if (options.version === 'v2') {
		await interaction.editReply({
			components: [content],
			flags: MessageFlags.IsComponentsV2,
		});
	} else {
		await interaction.editReply(content);
	}
	const response = await interaction.fetchReply();

	const filter = (i) => i.user.id === interaction.user.id;
	const collector = response.createMessageComponentCollector({ filter, time: 120_000 });

	collector.on('collect', async i => {
		if (i.customId === 'ani_menu') {
			try {
				await i.deferUpdate();

				const selection = parseInt(i.values[0]);
				const newContent = await page.createMessage(selection);
				await interaction.editReply(newContent);
			} catch (error) {
				console.error('Failed to update media selection:', error);
			}
		} else if (i.customId === 'staff_menu') {
			try {
				await i.deferUpdate();

				const selection = parseInt(i.values[0]);
				const newContent = await page.createMessage(selection);
				await interaction.editReply(newContent);
			} catch (error) {
				console.error('Failed to update staff selection:', error);
			}
		} else if (i.customId === 'studio_menu') {
			try {
				await i.deferUpdate();

				const selection = parseInt(i.values[0]);
				const newContent = await page.createMessage(selection);
				await interaction.editReply(newContent);
			} catch (error) {
				console.error('Failed to update studio selection:', error);
			}
		} else if (i.customId === 'ani_menuv2') {
			try {
				await i.deferUpdate();

				const selection = parseInt(i.values[0]);
				const newContent = await page.createMessagev2(selection);
				await interaction.editReply({
					components: [newContent],
					flags: MessageFlags.IsComponentsV2,
				});
			} catch (error) {
				console.error('Failed to update media selection:', error);
			}
		}
	});

	collector.on('end', async () => {
		try {
			const isv2 = response.flags.has(MessageFlags.IsComponentsV2);
			// This currently leaves the menu which will then error on responses, fix later.
			if (isv2) return;
			await interaction.editReply({ components: [] });
		} catch (error) {
			console.error('Failed to remove components:', error);
		}
	});
}
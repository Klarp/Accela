export function formatDate(year, month, day) {
	const hasYear = year != null;
	const hasMonth = month != null;
	const hasDay = day != null;

	if (!hasYear && !hasMonth && !hasDay) return 'Unknown';

	if (
		(hasYear && (!Number.isInteger(year) || year < 1 || year > 9999)) ||
		(hasMonth && (!Number.isInteger(month) || month < 1 || month > 12)) ||
		(hasDay && (!Number.isInteger(day) || day < 1 || day > 31))
	) return 'Unknown';

	if (hasMonth && hasDay) {
		const date = new Date(0);
		date.setUTCFullYear(year ?? 2000, month, 0);
		const lastDay = date.getUTCDate();
		if (day > lastDay) return 'Unknown';
	}

	const monthName = hasMonth
		? new Date(Date.UTC(2000, month - 1, 1))
			.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
		: '';

	const dayText = hasDay ? String(day).padStart(2, '0') : '';

	if (hasMonth && hasDay && hasYear) return `${monthName} ${dayText}, ${year}`;
	if (hasMonth && hasDay) return `${monthName} ${dayText}`;
	if (hasMonth && hasYear) return `${monthName} ${year}`;
	if (hasYear && hasDay) return `${dayText}, ${year} | Month Unknown`;
	if (hasMonth) return monthName;
	if (hasDay) return `${dayText} | Month and Year Unknown`;
	return String(year);
}


export function formatSelectedOptions(options) {
	const shown = Object.entries(options)
		.filter(([key, value]) =>
			value !== undefined &&
            value !== null &&
            value !== '' &&
            !['search', 'type'].includes(key),
		)
		.map(([key, value]) => `${key}: ${String(value).toLowerCase()}`)
		.join('\n');
	return shown || 'None';
}
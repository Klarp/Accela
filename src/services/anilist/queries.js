export const mediaQuery = `
	query ($search: String, $type: MediaType, $status: MediaStatus, $format: MediaFormat) {
		Page(page: 1, perPage: 5) {
			media(search: $search, type: $type, status: $status, format: $format, isAdult: false) {
				id
				title { romaji native english }
				coverImage { extraLarge large medium color }
				status
				format
				episodes
				volumes
				chapters
				averageScore
				genres
				startDate { year month day }
				endDate { year month day }
				description
				studios { nodes { name siteUrl } }
				staff {
					nodes {
						name { first middle last full native userPreferred }
						siteUrl
					}
				}
				isAdult
				siteUrl
			}
		}
	}
`;

export const staffQuery = `
	query ($search: String) {
		Page(page: 1, perPage: 5) {
			staff(search: $search) {
				id
				name { full native }
				image { large }
				languageV2
				primaryOccupations
				gender
				age
				homeTown
				dateOfBirth { year month day }
				dateOfDeath { year month day }
				description
				siteUrl
			}
		}
	}
`;

export const studioQuery = `
	query ($search: String) {
		Page(page: 1, perPage: 5) {
			studios(search: $search) {
				name
      			id
				siteUrl
				isAnimationStudio
      			media (sort: [START_DATE_DESC], page: 1, perPage: 6) {
					edges {
						isMainStudio
						node {
							isAdult
							title { romaji }
							siteUrl
						}
			 		}
				}
			}
		}
	}
`;
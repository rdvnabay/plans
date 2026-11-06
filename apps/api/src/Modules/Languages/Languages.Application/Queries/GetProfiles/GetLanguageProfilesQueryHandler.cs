using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

internal sealed class GetLanguageProfilesQueryHandler(
    ILanguageRepository languageRepository,
    ILanguagesActivityRepository activityRepository,
    TimeProvider timeProvider) : IQueryHandler<GetLanguageProfilesQuery, IReadOnlyList<LanguageProfileDto>>
{
    public async Task<IReadOnlyList<LanguageProfileDto>> HandleAsync(
        GetLanguageProfilesQuery query,
        CancellationToken cancellationToken = default)
    {
        var profiles = await languageRepository.GetProfilesAsync(query.UserId, cancellationToken);
        var sessions = await activityRepository.GetSessionSummariesAsync(query.UserId, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var cardCounts = await languageRepository.GetCardCountsAsync(query.UserId, now, cancellationToken);
        var result = new List<LanguageProfileDto>(profiles.Count);

        foreach (var profile in profiles)
        {
            var cards = cardCounts.GetValueOrDefault(profile.LanguageCode, new VocabularyCardCounts(0, 0));
            var studyMinutes = sessions
                .Where(session => session.LanguageCode == profile.LanguageCode)
                .Sum(session => session.DurationMinutes);

            result.Add(new LanguageProfileDto(
                profile.Id.Value,
                profile.LanguageCode,
                profile.LanguageName,
                profile.Flag,
                profile.CurrentLevel,
                profile.ListeningScore,
                profile.ReadingScore,
                profile.WritingScore,
                profile.SpeakingScore,
                cards.Total,
                cards.Due,
                studyMinutes));
        }

        return result;
    }
}

using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Language.Queries.GetProfiles;

public sealed class GetLanguageProfilesQueryHandler(
    ILanguageRepository languageRepository,
    IStudySessionRepository sessionRepository,
    TimeProvider timeProvider)
{
    public async Task<IReadOnlyList<LanguageProfileDto>> HandleAsync(
        GetLanguageProfilesQuery query,
        CancellationToken cancellationToken = default)
    {
        var profiles = await languageRepository.GetProfilesAsync(query.UserId, cancellationToken);
        var sessions = (await sessionRepository.GetByModuleAsync(query.UserId, ModuleType.Language, cancellationToken)).ToArray();
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var cardCounts = await languageRepository.GetCardCountsAsync(query.UserId, now, cancellationToken);
        var result = new List<LanguageProfileDto>(profiles.Count);

        foreach (var profile in profiles)
        {
            var cards = cardCounts.GetValueOrDefault(profile.LanguageCode, new VocabularyCardCounts(0, 0));
            var studyMinutes = sessions
                .Where(session => session.SubjectId == profile.LanguageCode)
                .Sum(session => session.DurationMinutes);

            result.Add(new LanguageProfileDto(
                profile.Id,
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

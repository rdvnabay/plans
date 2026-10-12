using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Language.GetProfiles;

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
        var sessions = (await sessionRepository.GetAllAsync(query.UserId, cancellationToken))
            .Where(session => session.ModuleType == ModuleType.Language)
            .ToArray();
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var result = new List<LanguageProfileDto>(profiles.Count);

        foreach (var profile in profiles)
        {
            var cards = await languageRepository.GetCardsByLanguageAsync(
                query.UserId, profile.LanguageCode, cancellationToken);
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
                cards.Count,
                cards.Count(card => card.NextReviewAt <= now),
                studyMinutes));
        }

        return result;
    }
}

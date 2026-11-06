using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Abstractions;

/// <summary>Read operations for language profiles and vocabulary cards.</summary>
internal interface ILanguageRepository
{
    Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<bool> ProfileExistsAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default);

    /// <summary>Card totals per language in one query; languages without cards are absent.</summary>
    Task<IReadOnlyDictionary<string, VocabularyCardCounts>> GetCardCountsAsync(
        string userId,
        DateTime now,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default);
}

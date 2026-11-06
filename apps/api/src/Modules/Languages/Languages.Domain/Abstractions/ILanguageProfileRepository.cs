using PersonalHub.Domain.Language;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Write port for the LanguageProfile aggregate.</summary>
internal interface ILanguageProfileRepository
{
    Task<LanguageProfile?> GetTrackedByOwnerAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default);

    void Add(
        LanguageProfile profile);

    void Remove(
        LanguageProfile profile);
}

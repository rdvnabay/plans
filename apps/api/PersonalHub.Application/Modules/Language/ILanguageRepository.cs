using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Language;

public interface ILanguageRepository
{
    Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<bool> ProfileExistsAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task AddProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının o dildeki profili (izlenen; değişiklik SaveChangesAsync ile yazılır).</summary>
    Task<LanguageProfile?> GetOwnedProfileAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task DeleteProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default);

    Task<VocabularyCard?> GetOwnedCardAsync(
        string userId,
        Guid cardId,
        CancellationToken cancellationToken = default);

    Task AddCardAsync(VocabularyCard card, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task DeleteCardAsync(VocabularyCard card, CancellationToken cancellationToken = default);
}

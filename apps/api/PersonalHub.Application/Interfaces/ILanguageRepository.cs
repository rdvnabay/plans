using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface ILanguageRepository
{
    Task<IEnumerable<LanguageProfile>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default);
    Task<LanguageProfile?> GetProfileByCodeAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task AddProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default);
    Task UpdateProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default);

    Task<IEnumerable<VocabularyCard>> GetCardsByLanguageAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task<VocabularyCard?> GetCardByIdAsync(string userId, Guid id, CancellationToken cancellationToken = default);
    Task AddCardAsync(VocabularyCard card, CancellationToken cancellationToken = default);
    Task UpdateCardAsync(VocabularyCard card, CancellationToken cancellationToken = default);
    Task DeleteCardAsync(string userId, Guid id, CancellationToken cancellationToken = default);
}

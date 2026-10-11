using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface ILanguageService
{
    Task<IEnumerable<LanguageProfileDto>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IEnumerable<VocabularyCardDto>> GetCardsAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task<IEnumerable<VocabularyCardDto>> GetDueCardsAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    Task<VocabularyCardDto> CreateCardAsync(string userId, CreateVocabularyCardRequest request, CancellationToken cancellationToken = default);
    Task<VocabularyCardDto> UpdateCardAsync(string userId, Guid cardId, UpdateVocabularyCardRequest request, CancellationToken cancellationToken = default);
    Task DeleteCardAsync(string userId, Guid cardId, CancellationToken cancellationToken = default);
    Task<VocabularyCardDto> ReviewCardAsync(string userId, Guid cardId, ReviewCardRequest request, CancellationToken cancellationToken = default);
    Task RecordSessionAsync(string userId, string languageCode, RecordLanguageSessionRequest request, CancellationToken cancellationToken = default);
}

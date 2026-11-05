using PersonalHub.Domain.Language;

namespace PersonalHub.Domain.Language.Abstractions;

/// <summary>Write port for the VocabularyCard aggregate.</summary>
internal interface IVocabularyCardRepository
{
    Task<VocabularyCard?> GetTrackedByIdAsync(string userId, Guid cardId, CancellationToken cancellationToken = default);
    void Add(VocabularyCard card);
    void Remove(VocabularyCard card);
}

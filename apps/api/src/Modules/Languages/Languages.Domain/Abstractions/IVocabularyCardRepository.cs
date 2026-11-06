using PersonalHub.Domain.Language;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Write port for the VocabularyCard aggregate.</summary>
internal interface IVocabularyCardRepository
{
    Task<VocabularyCard?> GetTrackedByIdAsync(
        string userId,
        VocabularyCardId cardId,
        CancellationToken cancellationToken = default);

    void Add(
        VocabularyCard card);

    void Remove(
        VocabularyCard card);
}

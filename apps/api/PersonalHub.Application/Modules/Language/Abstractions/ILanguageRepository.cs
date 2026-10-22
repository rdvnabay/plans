using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Abstractions;

/// <summary>Dil profilleri ve kelime kartları. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
public interface ILanguageRepository
{
    Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<bool> ProfileExistsAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    void AddProfile(LanguageProfile profile);
    /// <summary>Kullanıcının o dildeki profili (izlenen; değişiklik <c>IUnitOfWork</c> ile yazılır).</summary>
    Task<LanguageProfile?> GetOwnedProfileAsync(string userId, string languageCode, CancellationToken cancellationToken = default);
    void RemoveProfile(LanguageProfile profile);

    /// <summary>Card totals per language in one query; languages without cards are absent.</summary>
    Task<IReadOnlyDictionary<string, VocabularyCardCounts>> GetCardCountsAsync(
        string userId,
        DateTime now,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default);

    /// <summary>Kullanıcının kartı (izlenen; değişiklik <c>IUnitOfWork</c> ile yazılır).</summary>
    Task<VocabularyCard?> GetOwnedCardAsync(
        string userId,
        Guid cardId,
        CancellationToken cancellationToken = default);

    void AddCard(VocabularyCard card);
    void RemoveCard(VocabularyCard card);
}

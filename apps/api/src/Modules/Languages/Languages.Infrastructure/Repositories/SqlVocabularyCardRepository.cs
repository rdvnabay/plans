using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

internal sealed class SqlVocabularyCardRepository(LanguagesDbContext context) : IVocabularyCardRepository
{
    public Task<VocabularyCard?> GetTrackedByIdAsync(
        string userId,
        VocabularyCardId cardId,
        CancellationToken cancellationToken = default) =>
        context.VocabularyCards.FirstOrDefaultAsync(
            card => card.Id == cardId && card.UserId == userId,
            cancellationToken);

    public void Add(
        VocabularyCard card) => context.VocabularyCards.Add(card);

    public void Remove(
        VocabularyCard card) => context.VocabularyCards.Remove(card);
}

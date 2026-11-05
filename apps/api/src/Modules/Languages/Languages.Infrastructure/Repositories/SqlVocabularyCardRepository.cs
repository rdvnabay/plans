using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Language;
using PersonalHub.Domain.Language.Abstractions;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

internal sealed class SqlVocabularyCardRepository(PersonalHubDbContext context) : IVocabularyCardRepository
{
    public Task<VocabularyCard?> GetTrackedByIdAsync(
        string userId,
        Guid cardId,
        CancellationToken cancellationToken = default) =>
        context.VocabularyCards.FirstOrDefaultAsync(
            card => card.Id == cardId && card.UserId == userId,
            cancellationToken);

    public void Add(VocabularyCard card) => context.VocabularyCards.Add(card);

    public void Remove(VocabularyCard card) => context.VocabularyCards.Remove(card);
}

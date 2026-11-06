using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

internal sealed class SqlLanguageRepository(LanguagesDbContext context) : ILanguageRepository
{
    public async Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await context.LanguageProfiles
            .AsNoTracking()
            .Where(profile => profile.UserId == userId)
            .OrderBy(profile => profile.LanguageName)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> ProfileExistsAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default) =>
        context.LanguageProfiles.AnyAsync(
            profile => profile.UserId == userId && profile.LanguageCode == languageCode,
            cancellationToken);

    public async Task<IReadOnlyDictionary<string, VocabularyCardCounts>> GetCardCountsAsync(
        string userId,
        DateTime now,
        CancellationToken cancellationToken = default)
    {
        return await context.VocabularyCards
            .AsNoTracking()
            .Where(card => card.UserId == userId)
            .GroupBy(card => card.LanguageCode)
            .Select(group => new
            {
                LanguageCode = group.Key,
                Total = group.Count(),
                Due = group.Count(card => card.NextReviewAt <= now)
            })
            .ToDictionaryAsync(
                counts => counts.LanguageCode,
                counts => new VocabularyCardCounts(counts.Total, counts.Due),
                StringComparer.Ordinal,
                cancellationToken);
    }

    public async Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default)
    {
        return await context.VocabularyCards
            .AsNoTracking()
            .Where(card => card.UserId == userId && card.LanguageCode == languageCode)
            .OrderBy(card => card.NextReviewAt)
            .ToListAsync(cancellationToken);
    }
}

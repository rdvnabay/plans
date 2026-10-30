using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Language;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

public class SqlLanguageRepository : ILanguageRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlLanguageRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.LanguageProfiles.AsNoTracking()
            .Where(p => p.UserId == userId)
            .OrderBy(p => p.LanguageName)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> ProfileExistsAsync(string userId, string languageCode, CancellationToken cancellationToken = default) =>
        _context.LanguageProfiles.AnyAsync(
            profile => profile.UserId == userId && profile.LanguageCode == languageCode,
            cancellationToken);

    public void AddProfile(LanguageProfile profile) => _context.LanguageProfiles.Add(profile);

    public Task<LanguageProfile?> GetOwnedProfileAsync(string userId, string languageCode, CancellationToken cancellationToken = default) =>
        _context.LanguageProfiles.FirstOrDefaultAsync(profile => profile.UserId == userId && profile.LanguageCode == languageCode, cancellationToken);

    public void RemoveProfile(LanguageProfile profile) => _context.LanguageProfiles.Remove(profile);

    public async Task<IReadOnlyDictionary<string, VocabularyCardCounts>> GetCardCountsAsync(string userId, DateTime now, CancellationToken cancellationToken = default)
    {
        return await _context.VocabularyCards.AsNoTracking()
            .Where(card => card.UserId == userId)
            .GroupBy(card => card.LanguageCode)
            .Select(group => new
            {
                LanguageCode = group.Key,
                Total = group.Count(),
                Due = group.Count(card => card.NextReviewAt <= now)
            })
            .ToDictionaryAsync(counts => counts.LanguageCode, counts => new VocabularyCardCounts(counts.Total, counts.Due), StringComparer.Ordinal, cancellationToken);
    }

    public async Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        return await _context.VocabularyCards.AsNoTracking()
            .Where(c => c.UserId == userId && c.LanguageCode == languageCode)
            .OrderBy(c => c.NextReviewAt)
            .ToListAsync(cancellationToken);
    }

    public Task<VocabularyCard?> GetOwnedCardAsync(string userId, Guid cardId, CancellationToken cancellationToken = default)
    {
        return _context.VocabularyCards.FirstOrDefaultAsync(c => c.Id == cardId && c.UserId == userId, cancellationToken);
    }

    public void AddCard(VocabularyCard card) => _context.VocabularyCards.Add(card);

    public void RemoveCard(VocabularyCard card) => _context.VocabularyCards.Remove(card);
}

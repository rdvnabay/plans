using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.Language;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Language;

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

    public async Task AddProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        await _context.LanguageProfiles.AddAsync(profile, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public Task<LanguageProfile?> GetOwnedProfileAsync(string userId, string languageCode, CancellationToken cancellationToken = default) =>
        _context.LanguageProfiles.FirstOrDefaultAsync(profile => profile.UserId == userId && profile.LanguageCode == languageCode, cancellationToken);

    public async Task DeleteProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        _context.LanguageProfiles.Remove(profile);
        await _context.SaveChangesAsync(cancellationToken);
    }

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

    public async Task AddCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        await _context.VocabularyCards.AddAsync(card, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);

    public async Task DeleteCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        _context.VocabularyCards.Remove(card);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

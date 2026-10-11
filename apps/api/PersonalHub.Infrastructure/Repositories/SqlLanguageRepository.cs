using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlLanguageRepository : ILanguageRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlLanguageRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<LanguageProfile>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.LanguageProfiles
            .Where(p => p.UserId == userId)
            .OrderBy(p => p.LanguageName)
            .ToListAsync(cancellationToken);
    }

    public async Task<LanguageProfile?> GetProfileByCodeAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        return await _context.LanguageProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId && p.LanguageCode == languageCode, cancellationToken);
    }

    public async Task AddProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        await _context.LanguageProfiles.AddAsync(profile, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        _context.LanguageProfiles.Update(profile);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IEnumerable<VocabularyCard>> GetCardsByLanguageAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        return await _context.VocabularyCards
            .Where(c => c.UserId == userId && c.LanguageCode == languageCode)
            .OrderBy(c => c.NextReviewAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<VocabularyCard?> GetCardByIdAsync(string userId, Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.VocabularyCards.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, cancellationToken);
    }

    public async Task AddCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        await _context.VocabularyCards.AddAsync(card, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        _context.VocabularyCards.Update(card);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteCardAsync(string userId, Guid id, CancellationToken cancellationToken = default)
    {
        var card = await _context.VocabularyCards.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, cancellationToken);
        if (card != null)
        {
            _context.VocabularyCards.Remove(card);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}

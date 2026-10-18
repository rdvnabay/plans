using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Islam;

public class SqlIslamRepository : IIslamRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlIslamRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default)
    {
        return await _context.IslamCategories
            .Include(c => c.Topics.OrderBy(t => t.Order))
            .ToListAsync(cancellationToken);
    }

    public Task<IslamCategory?> GetCategoryWithTopicsAsync(string categoryId, CancellationToken cancellationToken = default) =>
        _context.IslamCategories
            .Include(category => category.Topics)
            .FirstOrDefaultAsync(category => category.Id == categoryId, cancellationToken);

    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        return await _context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId && note.TopicId == topicId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddNoteAsync(IslamStudyNote note, CancellationToken cancellationToken = default)
    {
        await _context.IslamStudyNotes.AddAsync(note, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.IslamStudyNotes.FirstOrDefaultAsync(n => n.Id == noteId && n.UserId == userId, cancellationToken);
        if (existing != null)
        {
            _context.IslamStudyNotes.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}

using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

public sealed class SqlIslamRepository(PersonalHubDbContext context) : IIslamRepository
{
    public async Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default)
    {
        return await context.IslamCategories
            .Include(c => c.Topics.OrderBy(t => t.Order))
            .ToListAsync(cancellationToken);
    }

    public Task<IslamCategory?> GetCategoryWithTopicsAsync(string categoryId, CancellationToken cancellationToken = default) =>
        context.IslamCategories
            .Include(category => category.Topics)
            .FirstOrDefaultAsync(category => category.Id == categoryId, cancellationToken);

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        return await context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId && note.TopicId == topicId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<IslamStudyNote?> GetNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default) =>
        context.IslamStudyNotes.FirstOrDefaultAsync(note => note.Id == noteId && note.UserId == userId, cancellationToken);

    public void AddNote(IslamStudyNote note) => context.IslamStudyNotes.Add(note);

    public void RemoveNote(IslamStudyNote note) => context.IslamStudyNotes.Remove(note);
}

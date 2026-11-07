using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlIslamRepository(IslamDbContext context) : IIslamRepository
{
    public async Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default)
    {
        return await context.IslamCategories
            .AsNoTracking()
            .Include(c => c.Topics.OrderBy(t => t.Order))
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, IslamTopicId topicId, CancellationToken cancellationToken = default)
    {
        return await context.IslamStudyNotes.AsNoTracking()
            .Where(note => note.UserId == userId && note.TopicId == topicId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<IslamStudyNote?> GetNoteAsync(string userId, IslamStudyNoteId noteId, CancellationToken cancellationToken = default) =>
        context.IslamStudyNotes.FirstOrDefaultAsync(note => note.Id == noteId && note.UserId == userId, cancellationToken);

    public void AddNote(IslamStudyNote note) => context.IslamStudyNotes.Add(note);

    public void RemoveNote(IslamStudyNote note) => context.IslamStudyNotes.Remove(note);
}

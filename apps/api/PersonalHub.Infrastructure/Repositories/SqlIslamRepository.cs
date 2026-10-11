using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlIslamRepository : IIslamRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlIslamRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default)
    {
        return await _context.IslamCategories
            .Include(c => c.Topics.OrderBy(t => t.Order))
            .ToListAsync(cancellationToken);
    }

    public async Task AddTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default)
    {
        var category = await _context.IslamCategories
            .Include(c => c.Topics)
            .FirstOrDefaultAsync(c => c.Id == categoryId, cancellationToken);

        if (category != null)
        {
            topic.CategoryId = categoryId;
            category.Topics.Add(topic);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task UpdateTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default)
    {
        var existing = await _context.IslamTopics.FirstOrDefaultAsync(t => t.Id == topic.Id, cancellationToken);
        if (existing != null)
        {
            existing.Title = topic.Title;
            existing.Description = topic.Description;
            existing.Order = topic.Order;
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task DeleteTopicAsync(string categoryId, string topicId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.IslamTopics.FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
        if (existing != null)
        {
            _context.IslamTopics.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task<IEnumerable<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.IslamStudyNotes
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        return await _context.IslamStudyNotes
            .Where(n => n.UserId == userId && n.TopicId == topicId)
            .OrderByDescending(n => n.CreatedAt)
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

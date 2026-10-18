using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Tech;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlTechRepository : ITechRepository
{
    private readonly PersonalHubDbContext _context;
    private readonly TimeProvider _timeProvider;

    public SqlTechRepository(PersonalHubDbContext context, TimeProvider timeProvider)
    {
        _context = context;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<TechTopicProgress>> GetTopicProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await _context.TechTopicProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<TechResourceProgress>> GetResourceProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await _context.TechResourceProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.TechPhases
            .Include(p => p.Topics.OrderBy(t => t.Order))
                .ThenInclude(t => t.Resources.OrderBy(r => r.CreatedAt))
            .OrderBy(p => p.Order)
            .ToListAsync(cancellationToken);
    }

    public async Task<TechTopic?> GetTopicByIdAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        return await _context.TechTopics
            .Include(t => t.Resources)
            .FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
    }

    public async Task AddTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default)
    {
        var phase = await _context.TechPhases
            .Include(p => p.Topics)
            .FirstOrDefaultAsync(p => p.Id == phaseId, cancellationToken);
        if (phase is null) throw new KeyNotFoundException($"Phase not found: {phaseId}");
        phase.AddTopic(topic);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default)
    {
        var phase = await _context.TechPhases
            .Include(item => item.Topics)
            .FirstOrDefaultAsync(item => item.Id == phaseId, cancellationToken)
            ?? throw new KeyNotFoundException($"Phase not found: {phaseId}");
        phase.ReviseTopic(topic.Id, topic.Title, topic.Tag, topic.Order);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default)
    {
        var phase = await _context.TechPhases
            .Include(item => item.Topics)
            .FirstOrDefaultAsync(item => item.Id == phaseId, cancellationToken)
            ?? throw new KeyNotFoundException($"Phase not found: {phaseId}");
        phase.RemoveTopic(topicId);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateTopicStatusAsync(string userId, string topicId, TechTopicStatus status, CancellationToken cancellationToken = default)
    {
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        if (!await _context.TechTopics.AnyAsync(topic => topic.Id == topicId, cancellationToken))
            throw new KeyNotFoundException($"Topic not found: {topicId}");

        var progress = await _context.TechTopicProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.TopicId == topicId, cancellationToken);
        if (progress is null)
        {
            progress = TechTopicProgress.Create(userId, topicId, status, _timeProvider.GetUtcNow().UtcDateTime);
            await _context.TechTopicProgress.AddAsync(progress, cancellationToken);
        }
        else
        {
            progress.ChangeStatus(status, _timeProvider.GetUtcNow().UtcDateTime);
        }
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task AddResourceAsync(string userId, TechResource resource, CancellationToken cancellationToken = default)
    {
        var topic = await _context.TechTopics
            .Include(item => item.Resources)
            .FirstOrDefaultAsync(item => item.Id == resource.TopicId, cancellationToken)
            ?? throw new KeyNotFoundException($"Topic not found: {resource.TopicId}");
        topic.AddResource(resource);
        // The Guid key is set client-side; found only via the navigation, EF would treat it as existing and UPDATE.
        _context.TechResources.Add(resource);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default)
    {
        if (!await _context.TechResources.AnyAsync(resource => resource.Id == resourceId, cancellationToken))
            throw new KeyNotFoundException($"Resource not found: {resourceId}");

        var progress = await _context.TechResourceProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.ResourceId == resourceId, cancellationToken);
        if (progress is null)
        {
            progress = TechResourceProgress.Create(userId, resourceId, _timeProvider.GetUtcNow().UtcDateTime);
            await _context.TechResourceProgress.AddAsync(progress, cancellationToken);
        }
        else
        {
            progress.Toggle(_timeProvider.GetUtcNow().UtcDateTime);
        }
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.TechPortfolioProjects
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddProjectAsync(TechPortfolioProject project, CancellationToken cancellationToken = default)
    {
        await _context.TechPortfolioProjects.AddAsync(project, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.TechPortfolioProjects.FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId, cancellationToken);
        if (existing != null)
        {
            _context.TechPortfolioProjects.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}

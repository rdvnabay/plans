using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlTechRepository : ITechRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlTechRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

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

        if (phase != null)
        {
            topic.PhaseId = phaseId;
            phase.Topics.Add(topic);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task UpdateTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default)
    {
        var existing = await _context.TechTopics.FirstOrDefaultAsync(t => t.Id == topic.Id, cancellationToken);
        if (existing != null)
        {
            existing.Title = topic.Title;
            existing.Tag = topic.Tag;
            existing.Order = topic.Order;
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.TechTopics.FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
        if (existing != null)
        {
            _context.TechTopics.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task UpdateTopicStatusAsync(string userId, string topicId, TechTopicStatus status, CancellationToken cancellationToken = default)
    {
        var existing = await _context.TechTopics.FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
        if (existing != null)
        {
            existing.Status = status;
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task AddResourceAsync(string userId, TechResource resource, CancellationToken cancellationToken = default)
    {
        await _context.TechResources.AddAsync(resource, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.TechResources.FirstOrDefaultAsync(r => r.Id == resourceId, cancellationToken);
        if (existing != null)
        {
            existing.IsCompleted = !existing.IsCompleted;
            await _context.SaveChangesAsync(cancellationToken);
        }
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

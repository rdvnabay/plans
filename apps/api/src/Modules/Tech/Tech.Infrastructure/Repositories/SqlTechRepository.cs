using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

public sealed class SqlTechRepository(PersonalHubDbContext context) : ITechRepository
{
    public async Task<IReadOnlyList<TechTopicProgress>> GetTopicProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechTopicProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public Task<TechTopicProgress?> GetTopicProgressAsync(string userId, string topicId, CancellationToken cancellationToken = default) =>
        context.TechTopicProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.TopicId == topicId, cancellationToken);

    public void AddTopicProgress(TechTopicProgress progress) =>
        context.TechTopicProgress.Add(progress);

    public async Task<IReadOnlyList<TechResourceProgress>> GetResourceProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechResourceProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public Task<TechResourceProgress?> GetResourceProgressAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default) =>
        context.TechResourceProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.ResourceId == resourceId, cancellationToken);

    public void AddResourceProgress(TechResourceProgress progress) =>
        context.TechResourceProgress.Add(progress);

    public async Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await context.TechPhases
            .Include(p => p.Topics.OrderBy(t => t.Order))
                .ThenInclude(t => t.Resources.OrderBy(r => r.CreatedAt))
            .OrderBy(p => p.Order)
            .ToListAsync(cancellationToken);
    }

    public Task<TechPhase?> GetPhaseWithTopicsAsync(string phaseId, CancellationToken cancellationToken = default) =>
        context.TechPhases
            .Include(p => p.Topics)
            .FirstOrDefaultAsync(p => p.Id == phaseId, cancellationToken);

    public async Task<TechTopic?> GetTopicByIdAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        return await context.TechTopics
            .Include(t => t.Resources)
            .FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
    }

    public Task<TechTopic?> GetTopicWithResourcesAsync(string topicId, CancellationToken cancellationToken = default) =>
        context.TechTopics
            .Include(t => t.Resources)
            .FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);

    public Task<bool> TopicExistsAsync(string topicId, CancellationToken cancellationToken = default) =>
        context.TechTopics.AnyAsync(topic => topic.Id == topicId, cancellationToken);

    public void AddResource(TechResource resource) =>
        context.TechResources.Add(resource);

    public Task<bool> ResourceExistsAsync(Guid resourceId, CancellationToken cancellationToken = default) =>
        context.TechResources.AnyAsync(resource => resource.Id == resourceId, cancellationToken);

    public async Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await context.TechPortfolioProjects
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<TechPortfolioProject?> GetProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default) =>
        context.TechPortfolioProjects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId, cancellationToken);

    public void AddProject(TechPortfolioProject project) =>
        context.TechPortfolioProjects.Add(project);

    public void RemoveProject(TechPortfolioProject project) =>
        context.TechPortfolioProjects.Remove(project);
}

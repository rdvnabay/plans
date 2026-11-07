using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

internal sealed class SqlTechRepository(TechDbContext context) : ITechRepository
{
    public async Task<IReadOnlyList<TechTopicProgress>> GetTopicProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechTopicProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public Task<TechTopicProgress?> GetTopicProgressAsync(string userId, TechTopicId topicId, CancellationToken cancellationToken = default) =>
        context.TechTopicProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.TopicId == topicId, cancellationToken);

    public void AddTopicProgress(TechTopicProgress progress) =>
        context.TechTopicProgress.Add(progress);

    public async Task<IReadOnlyList<TechResourceProgress>> GetResourceProgressAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechResourceProgress.AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

    public Task<TechResourceProgress?> GetResourceProgressAsync(string userId, TechResourceId resourceId, CancellationToken cancellationToken = default) =>
        context.TechResourceProgress
            .FirstOrDefaultAsync(item => item.UserId == userId && item.ResourceId == resourceId, cancellationToken);

    public void AddResourceProgress(TechResourceProgress progress) =>
        context.TechResourceProgress.Add(progress);

    public async Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechPhases
            .AsNoTracking()
            .Include(phase => phase.Topics.OrderBy(topic => topic.Order))
                .ThenInclude(topic => topic.Resources.OrderBy(resource => resource.CreatedAt))
            .OrderBy(phase => phase.Order)
            .ToListAsync(cancellationToken);

    public Task<TechTopic?> GetTopicByIdAsync(string userId, TechTopicId topicId, CancellationToken cancellationToken = default) =>
        context.TechTopics
            .AsNoTracking()
            .Include(topic => topic.Resources)
            .FirstOrDefaultAsync(topic => topic.Id == topicId, cancellationToken);

    public Task<bool> TopicExistsAsync(TechTopicId topicId, CancellationToken cancellationToken = default) =>
        context.TechTopics.AnyAsync(topic => topic.Id == topicId, cancellationToken);

    public Task<bool> ResourceExistsAsync(TechResourceId resourceId, CancellationToken cancellationToken = default) =>
        context.TechResources.AnyAsync(resource => resource.Id == resourceId, cancellationToken);

    public async Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.TechPortfolioProjects
            .AsNoTracking()
            .Where(project => project.UserId == userId)
            .OrderByDescending(project => project.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<TechPortfolioProject?> GetProjectAsync(string userId, TechPortfolioProjectId projectId, CancellationToken cancellationToken = default) =>
        context.TechPortfolioProjects
            .FirstOrDefaultAsync(project => project.Id == projectId && project.UserId == userId, cancellationToken);

    public void AddProject(TechPortfolioProject project) =>
        context.TechPortfolioProjects.Add(project);

    public void RemoveProject(TechPortfolioProject project) =>
        context.TechPortfolioProjects.Remove(project);
}

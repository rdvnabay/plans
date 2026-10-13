using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Tech;

public interface ITechRepository
{
    Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TechTopicProgress>> GetTopicProgressAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TechResourceProgress>> GetResourceProgressAsync(string userId, CancellationToken cancellationToken = default);
    Task<TechTopic?> GetTopicByIdAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    Task AddTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default);
    Task UpdateTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default);
    Task UpdateTopicStatusAsync(string userId, string topicId, TechTopicStatus status, CancellationToken cancellationToken = default);
    Task AddResourceAsync(string userId, TechResource resource, CancellationToken cancellationToken = default);
    Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default);

    Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default);
    Task AddProjectAsync(TechPortfolioProject project, CancellationToken cancellationToken = default);
    Task DeleteProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default);
}

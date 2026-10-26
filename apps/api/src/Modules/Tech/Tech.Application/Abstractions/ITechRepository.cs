using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Abstractions;

/// <summary>Teknoloji müfredatı, ilerleme ve portfolyo projeleri. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
public interface ITechRepository
{
    Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Fazı konularıyla izlenen halde yükler; değişiklik <c>IUnitOfWork</c> ile yazılır.</summary>
    Task<TechPhase?> GetPhaseWithTopicsAsync(string phaseId, CancellationToken cancellationToken = default);

    Task<TechTopic?> GetTopicByIdAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    /// <summary>Konuyu kaynaklarıyla izlenen halde yükler.</summary>
    Task<TechTopic?> GetTopicWithResourcesAsync(string topicId, CancellationToken cancellationToken = default);
    Task<bool> TopicExistsAsync(string topicId, CancellationToken cancellationToken = default);

    void AddResource(TechResource resource);
    Task<bool> ResourceExistsAsync(Guid resourceId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<TechTopicProgress>> GetTopicProgressAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının konu ilerlemesini izlenen halde yükler.</summary>
    Task<TechTopicProgress?> GetTopicProgressAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    void AddTopicProgress(TechTopicProgress progress);

    Task<IReadOnlyList<TechResourceProgress>> GetResourceProgressAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının kaynak ilerlemesini izlenen halde yükler.</summary>
    Task<TechResourceProgress?> GetResourceProgressAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default);
    void AddResourceProgress(TechResourceProgress progress);

    Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının portfolyo projesini izlenen halde yükler.</summary>
    Task<TechPortfolioProject?> GetProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default);
    void AddProject(TechPortfolioProject project);
    void RemoveProject(TechPortfolioProject project);
}

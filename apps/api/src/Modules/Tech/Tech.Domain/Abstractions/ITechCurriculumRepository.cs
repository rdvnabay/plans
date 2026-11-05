using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Domain.Abstractions;

/// <summary>Tech müfredat ağacının aggregate deposu; child kayıtlar yalnız root üzerinden değiştirilir.</summary>
internal interface ITechCurriculumRepository
{
    Task<TechPhase?> GetByIdAsync(string phaseId, CancellationToken cancellationToken = default);
    Task<TechPhase?> GetByTopicIdAsync(string topicId, CancellationToken cancellationToken = default);
}

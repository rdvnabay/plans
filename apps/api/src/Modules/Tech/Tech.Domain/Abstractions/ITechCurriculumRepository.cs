using PersonalHub.Domain.Tech;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Tech müfredat ağacının aggregate deposu; child kayıtlar yalnız root üzerinden değiştirilir.</summary>
internal interface ITechCurriculumRepository
{
    Task<TechPhase?> GetByIdAsync(TechPhaseId phaseId, CancellationToken cancellationToken = default);
    Task<TechPhase?> GetByTopicIdAsync(TechTopicId topicId, CancellationToken cancellationToken = default);
}

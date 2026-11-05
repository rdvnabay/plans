using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Domain.Abstractions;

/// <summary>Tech müfredat ağacının aggregate deposu; child kayıtlar yalnız root üzerinden değiştirilir.</summary>
internal interface ITechCurriculumRepository
{
    Task<TechPhase?> GetAsync(string phaseId, CancellationToken cancellationToken = default);
}

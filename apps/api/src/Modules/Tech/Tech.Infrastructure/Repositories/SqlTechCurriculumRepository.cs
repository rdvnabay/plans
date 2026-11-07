using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

internal sealed class SqlTechCurriculumRepository(TechDbContext context) : ITechCurriculumRepository
{
    public Task<TechPhase?> GetByIdAsync(TechPhaseId phaseId, CancellationToken cancellationToken = default) =>
        QueryAggregate()
            .FirstOrDefaultAsync(phase => phase.Id == phaseId, cancellationToken);

    public Task<TechPhase?> GetByTopicIdAsync(TechTopicId topicId, CancellationToken cancellationToken = default) =>
        QueryAggregate()
            .FirstOrDefaultAsync(phase => phase.Topics.Any(topic => topic.Id == topicId), cancellationToken);

    private IQueryable<TechPhase> QueryAggregate() =>
        context.TechPhases
            .Include(phase => phase.Topics)
                .ThenInclude(topic => topic.Resources);
}

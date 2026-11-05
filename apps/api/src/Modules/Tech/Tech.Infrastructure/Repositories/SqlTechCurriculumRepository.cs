using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Tech.Domain.Abstractions;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

internal sealed class SqlTechCurriculumRepository(PersonalHubDbContext context) : ITechCurriculumRepository
{
    public Task<TechPhase?> GetByIdAsync(string phaseId, CancellationToken cancellationToken = default) =>
        QueryAggregate()
            .FirstOrDefaultAsync(phase => phase.Id == phaseId, cancellationToken);

    public Task<TechPhase?> GetByTopicIdAsync(string topicId, CancellationToken cancellationToken = default) =>
        QueryAggregate()
            .FirstOrDefaultAsync(phase => phase.Topics.Any(topic => topic.Id == topicId), cancellationToken);

    private IQueryable<TechPhase> QueryAggregate() =>
        context.TechPhases
            .Include(phase => phase.Topics)
                .ThenInclude(topic => topic.Resources);
}

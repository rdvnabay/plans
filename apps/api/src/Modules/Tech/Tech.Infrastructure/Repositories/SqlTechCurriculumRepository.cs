using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Tech.Domain.Abstractions;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

internal sealed class SqlTechCurriculumRepository(PersonalHubDbContext context) : ITechCurriculumRepository
{
    public Task<TechPhase?> GetAsync(string phaseId, CancellationToken cancellationToken = default) =>
        context.TechPhases
            .Include(phase => phase.Topics)
                .ThenInclude(topic => topic.Resources)
            .FirstOrDefaultAsync(phase => phase.Id == phaseId, cancellationToken);
}

using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.Islam.Abstractions;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlIslamCategoryRepository(PersonalHubDbContext context) : IIslamCategoryRepository
{
    public Task<IslamCategory?> GetTrackedWithTopicsAsync(
        string categoryId,
        CancellationToken cancellationToken = default) =>
        context.IslamCategories
            .Include(category => category.Topics)
            .FirstOrDefaultAsync(category => category.Id == categoryId, cancellationToken);
}

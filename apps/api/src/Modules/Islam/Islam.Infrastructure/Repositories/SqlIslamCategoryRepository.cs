using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlIslamCategoryRepository(IslamDbContext context) : IIslamCategoryRepository
{
    public Task<IslamCategory?> GetTrackedWithTopicsAsync(
        IslamCategoryId categoryId,
        CancellationToken cancellationToken = default) =>
        context.IslamCategories
            .Include(category => category.Topics)
            .FirstOrDefaultAsync(category => category.Id == categoryId, cancellationToken);
}

using PersonalHub.Domain.Islam;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Write port for the Islam curriculum aggregate.</summary>
public interface IIslamCategoryRepository
{
    Task<IslamCategory?> GetTrackedWithTopicsAsync(IslamCategoryId categoryId, CancellationToken cancellationToken = default);
}

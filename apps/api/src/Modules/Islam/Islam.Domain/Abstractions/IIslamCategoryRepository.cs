using PersonalHub.Domain.Islam;

namespace PersonalHub.Domain.Islam.Abstractions;

/// <summary>Write port for the Islam curriculum aggregate.</summary>
internal interface IIslamCategoryRepository
{
    Task<IslamCategory?> GetTrackedWithTopicsAsync(string categoryId, CancellationToken cancellationToken = default);
}

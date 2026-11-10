using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Domain.Abstractions;

/// <summary>Ders deposu; değişiklikler IUnitOfWork ile kaydedilir.</summary>
internal interface ICourseRepository
{
    Task<IReadOnlyList<Course>> GetAllByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<Course?> GetOwnedAsync(CourseId courseId, string userId, CancellationToken cancellationToken = default);
    void Add(Course course);
    void Remove(Course course);
}

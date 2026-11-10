using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Domain.Abstractions;

/// <summary>Kullanıcı ders ayarları deposu; değişiklikler IUnitOfWork ile kaydedilir.</summary>
internal interface ICourseSettingsRepository
{
    Task<CourseSettings?> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    void Add(CourseSettings settings);
}

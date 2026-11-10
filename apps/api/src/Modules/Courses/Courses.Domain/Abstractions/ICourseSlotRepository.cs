using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Domain.Abstractions;

/// <summary>Haftalık ders yuvası deposu; değişiklikler IUnitOfWork ile kaydedilir.</summary>
internal interface ICourseSlotRepository
{
    Task<IReadOnlyList<CourseSlot>> GetByUserIdAsync(string userId, bool asNoTracking = true, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CourseSlot>> GetTrackedByCourseIdAsync(CourseId courseId, string userId, CancellationToken cancellationToken = default);
    Task<CourseSlot?> GetOwnedAsync(CourseSlotId slotId, string userId, CancellationToken cancellationToken = default);
    Task<CourseSlot?> GetByDayAndPeriodAsync(string userId, int dayOfWeek, int periodIndex, CancellationToken cancellationToken = default);
    void Add(CourseSlot slot);
    void Remove(CourseSlot slot);
}

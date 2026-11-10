using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Repositories;

internal sealed class CourseSlotRepository(CoursesDbContext context) : ICourseSlotRepository
{
    public async Task<IReadOnlyList<CourseSlot>> GetByUserIdAsync(
        string userId,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default)
    {
        var query = asNoTracking ? context.CourseSlots.AsNoTracking() : context.CourseSlots;
        return await query
            .Where(slot => slot.UserId == userId)
            .OrderBy(slot => slot.DayOfWeek)
            .ThenBy(slot => slot.PeriodIndex)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<CourseSlot>> GetTrackedByCourseIdAsync(
        CourseId courseId,
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.CourseSlots
            .Where(slot => slot.UserId == userId && slot.CourseId == courseId)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

    public Task<CourseSlot?> GetOwnedAsync(
        CourseSlotId slotId,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.CourseSlots.FirstOrDefaultAsync(
            slot => slot.Id == slotId && slot.UserId == userId,
            cancellationToken);

    public Task<CourseSlot?> GetByDayAndPeriodAsync(
        string userId,
        int dayOfWeek,
        int periodIndex,
        CancellationToken cancellationToken = default) =>
        context.CourseSlots.FirstOrDefaultAsync(
            slot => slot.UserId == userId && slot.DayOfWeek == dayOfWeek && slot.PeriodIndex == periodIndex,
            cancellationToken);

    public void Add(CourseSlot slot) => context.CourseSlots.Add(slot);

    public void Remove(CourseSlot slot) => context.CourseSlots.Remove(slot);
}

using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Repositories;

internal sealed class CourseRepository(CoursesDbContext context) : ICourseRepository
{
    public async Task<IReadOnlyList<Course>> GetAllByUserIdAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.Courses
            .AsNoTracking()
            .Where(course => course.UserId == userId)
            .OrderBy(course => course.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

    public Task<Course?> GetOwnedAsync(
        CourseId courseId,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.Courses.FirstOrDefaultAsync(
            course => course.Id == courseId && course.UserId == userId,
            cancellationToken);

    public void Add(Course course) => context.Courses.Add(course);

    public void Remove(Course course) => context.Courses.Remove(course);
}

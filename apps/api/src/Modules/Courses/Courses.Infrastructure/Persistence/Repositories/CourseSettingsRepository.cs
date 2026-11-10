using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Repositories;

internal sealed class CourseSettingsRepository(CoursesDbContext context) : ICourseSettingsRepository
{
    public Task<CourseSettings?> GetByUserIdAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        context.CourseSettings.FirstOrDefaultAsync(
            settings => settings.UserId == userId,
            cancellationToken);

    public void Add(CourseSettings settings) => context.CourseSettings.Add(settings);
}

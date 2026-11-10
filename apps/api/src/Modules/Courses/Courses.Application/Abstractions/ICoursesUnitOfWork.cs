namespace PersonalHub.Modules.Courses.Application.Abstractions;

internal interface ICoursesUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}

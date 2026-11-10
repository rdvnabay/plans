using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Mapping;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateCourse;

internal sealed class UpdateCourseCommandHandler(
    ICourseRepository repository,
    ICoursesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateCourseCommand, CourseDto>
{
    public async Task<CourseDto> HandleAsync(
        UpdateCourseCommand command,
        CancellationToken cancellationToken = default)
    {
        var course = await repository.GetOwnedAsync(
            new CourseId(command.CourseId),
            command.UserId,
            cancellationToken);

        if (course is null)
        {
            throw new UseCaseException(CoursesErrors.CourseNotFound);
        }

        var details = new CourseDetails(
            command.Name,
            command.Teacher,
            command.Room,
            command.Color);

        course.UpdateDetails(details, timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return CoursesMapper.ToDto(course);
    }
}

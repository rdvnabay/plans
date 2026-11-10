using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Mapping;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.CreateCourse;

internal sealed class CreateCourseCommandHandler(
    ICourseRepository repository,
    ICoursesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<CreateCourseCommand, CourseDto>
{
    public async Task<CourseDto> HandleAsync(
        CreateCourseCommand command,
        CancellationToken cancellationToken = default)
    {
        var details = new CourseDetails(
            command.Name,
            command.Teacher,
            command.Room,
            command.Color);

        var course = Course.Create(
            CourseId.New(),
            command.UserId,
            details,
            timeProvider.GetUtcNow().UtcDateTime);

        repository.Add(course);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return CoursesMapper.ToDto(course);
    }
}

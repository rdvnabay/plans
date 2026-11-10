using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.DeleteCourse;

internal sealed class DeleteCourseCommandHandler(
    ICourseRepository courseRepository,
    ICourseSlotRepository slotRepository,
    ICoursesUnitOfWork unitOfWork) : ICommandHandler<DeleteCourseCommand>
{
    public async Task HandleAsync(
        DeleteCourseCommand command,
        CancellationToken cancellationToken = default)
    {
        var courseId = new CourseId(command.CourseId);
        var course = await courseRepository.GetOwnedAsync(
            courseId,
            command.UserId,
            cancellationToken);

        if (course is null)
        {
            throw new UseCaseException(CoursesErrors.CourseNotFound);
        }

        var slots = await slotRepository.GetTrackedByCourseIdAsync(
            courseId,
            command.UserId,
            cancellationToken);

        foreach (var slot in slots)
        {
            slotRepository.Remove(slot);
        }

        courseRepository.Remove(course);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.DeleteSlot;

internal sealed class DeleteCourseSlotCommandHandler(
    ICourseSlotRepository repository,
    ICoursesUnitOfWork unitOfWork) : ICommandHandler<DeleteCourseSlotCommand>
{
    public async Task HandleAsync(
        DeleteCourseSlotCommand command,
        CancellationToken cancellationToken = default)
    {
        var slot = await repository.GetOwnedAsync(
            new CourseSlotId(command.SlotId),
            command.UserId,
            cancellationToken);

        if (slot is null)
        {
            throw new UseCaseException(CoursesErrors.SlotNotFound);
        }

        repository.Remove(slot);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Mapping;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.UpsertSlot;

internal sealed class UpsertCourseSlotCommandHandler(
    ICourseSettingsRepository settingsRepository,
    ICourseRepository courseRepository,
    ICourseSlotRepository slotRepository,
    ICoursesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpsertCourseSlotCommand, CourseSlotDto>
{
    public async Task<CourseSlotDto> HandleAsync(
        UpsertCourseSlotCommand command,
        CancellationToken cancellationToken = default)
    {
        var courseId = new CourseId(command.CourseId);
        var course = await courseRepository.GetOwnedAsync(courseId, command.UserId, cancellationToken);
        if (course is null)
        {
            throw new UseCaseException(CoursesErrors.CourseNotFound);
        }

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var settings = await settingsRepository.GetByUserIdAsync(command.UserId, cancellationToken)
            ?? CourseSettings.CreateDefault(CourseSettingsId.New(), command.UserId, now);

        if (command.PeriodIndex > settings.TotalPeriods)
        {
            throw new UseCaseException(CoursesErrors.PeriodOutOfRange);
        }

        var timing = settings.CalculatePeriodTiming(command.PeriodIndex);

        var slot = await slotRepository.GetByDayAndPeriodAsync(
            command.UserId,
            command.DayOfWeek,
            command.PeriodIndex,
            cancellationToken);

        if (slot is null)
        {
            slot = CourseSlot.Create(CourseSlotId.New(), command.UserId, courseId, now);
            slot.UpdateAssignment(courseId, command.DayOfWeek, command.PeriodIndex, now);
            slot.ApplyTiming(timing, now);
            slotRepository.Add(slot);
        }
        else
        {
            slot.UpdateAssignment(courseId, command.DayOfWeek, command.PeriodIndex, now);
            slot.ApplyTiming(timing, now);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return CoursesMapper.ToDto(slot, course);
    }
}

using System.Globalization;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Mapping;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateSettings;

internal sealed class UpdateCourseSettingsCommandHandler(
    ICourseSettingsRepository settingsRepository,
    ICourseSlotRepository slotRepository,
    ICoursesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateCourseSettingsCommand, CourseSettingsDto>
{
    public async Task<CourseSettingsDto> HandleAsync(
        UpdateCourseSettingsCommand command,
        CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var educationLevel = CoursesEnumMapping.ToDomainEducationLevel(command.EducationLevel);
        var dayStartTime = TimeOnly.ParseExact(command.DayStartTime, "HH:mm", CultureInfo.InvariantCulture);

        var details = new CourseSettingsDetails(
            educationLevel,
            dayStartTime,
            command.LessonDurationMinutes,
            command.BreakDurationMinutes,
            command.LunchDurationMinutes,
            command.LunchAfterPeriod,
            command.TotalPeriods);

        var settings = await settingsRepository.GetByUserIdAsync(command.UserId, cancellationToken);
        if (settings is null)
        {
            settings = CourseSettings.CreateDefault(CourseSettingsId.New(), command.UserId, now);
            settings.UpdateDetails(details, now);
            settingsRepository.Add(settings);
        }
        else
        {
            settings.UpdateDetails(details, now);
        }

        var existingSlots = await slotRepository.GetByUserIdAsync(
            command.UserId,
            asNoTracking: false,
            cancellationToken);

        foreach (var slot in existingSlots)
        {
            if (slot.PeriodIndex <= settings.TotalPeriods)
            {
                var timing = settings.CalculatePeriodTiming(slot.PeriodIndex);
                slot.ApplyTiming(timing, now);
            }
            else
            {
                slotRepository.Remove(slot);
            }
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return CoursesMapper.ToDto(settings);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;

namespace PersonalHub.Modules.Courses.Application.Commands.UpsertSlot;

public sealed record UpsertCourseSlotCommand(
    string UserId,
    Guid CourseId,
    int DayOfWeek,
    int PeriodIndex) : ICommand<CourseSlotDto>;

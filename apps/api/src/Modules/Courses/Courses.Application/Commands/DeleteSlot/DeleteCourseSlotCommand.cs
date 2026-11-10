using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Courses.Application.Commands.DeleteSlot;

public sealed record DeleteCourseSlotCommand(string UserId, Guid SlotId) : ICommand;

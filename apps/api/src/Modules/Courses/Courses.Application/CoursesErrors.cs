using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Courses.Application;

/// <summary>Courses modülünün kararlı hata kodları.</summary>
public static class CoursesErrors
{
    public static readonly Error CourseNotFound =
        new("Courses.Course.NotFound", "The course was not found.", ErrorType.NotFound);

    public static readonly Error SlotNotFound =
        new("Courses.Slot.NotFound", "The course slot was not found.", ErrorType.NotFound);

    public static readonly Error PeriodOutOfRange =
        new("Courses.Slot.PeriodOutOfRange", "The course period index exceeds total periods.", ErrorType.Validation);
}

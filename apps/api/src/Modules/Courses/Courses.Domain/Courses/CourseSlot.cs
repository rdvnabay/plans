using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal sealed class CourseSlot : AggregateRoot<CourseSlotId>
{
    public string UserId { get; private set; } = string.Empty;
    public CourseId CourseId { get; private set; }
    public int DayOfWeek { get; private set; }
    public int PeriodIndex { get; private set; }
    public TimeOnly StartTime { get; private set; }
    public TimeOnly EndTime { get; private set; }
    public int BreakDurationMinutes { get; private set; }
    public bool IsLunchBreakAfter { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private CourseSlot() { }

    private CourseSlot(CourseSlotId id) : base(id) { }

    public static CourseSlot Create(
        CourseSlotId id,
        string userId,
        CourseId courseId,
        DateTime now)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A course slot must have an identity.", nameof(id));

        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A course slot must belong to a user.", nameof(userId));

        if (courseId.Value == Guid.Empty)
            throw new ArgumentException("A course slot must reference a course.", nameof(courseId));

        return new CourseSlot(id)
        {
            UserId = userId,
            CourseId = courseId,
            CreatedAt = now,
            UpdatedAt = now
        };
    }

    public void UpdateAssignment(
        CourseId courseId,
        int dayOfWeek,
        int periodIndex,
        DateTime now)
    {
        if (courseId.Value == Guid.Empty)
            throw new ArgumentException("A course slot must reference a course.", nameof(courseId));

        if (dayOfWeek < 0 || dayOfWeek > 6)
            throw new ArgumentOutOfRangeException(nameof(dayOfWeek), "Day of week must be between 0 and 6.");

        if (periodIndex < 1 || periodIndex > 14)
            throw new ArgumentOutOfRangeException(nameof(periodIndex), "Period index must be between 1 and 14.");

        CourseId = courseId;
        DayOfWeek = dayOfWeek;
        PeriodIndex = periodIndex;
        UpdatedAt = now;
    }

    public void ApplyTiming(CourseSlotTiming timing, DateTime now)
    {
        if (timing.BreakDurationMinutes < 0 || timing.BreakDurationMinutes > 180)
            throw new ArgumentOutOfRangeException(nameof(timing));

        StartTime = timing.StartTime;
        EndTime = timing.EndTime;
        BreakDurationMinutes = timing.BreakDurationMinutes;
        IsLunchBreakAfter = timing.IsLunchBreakAfter;
        UpdatedAt = now;
    }
}

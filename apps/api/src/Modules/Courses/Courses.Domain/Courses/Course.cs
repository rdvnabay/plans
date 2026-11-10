using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal sealed class Course : AggregateRoot<CourseId>
{
    public string UserId { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string? Teacher { get; private set; }
    public string? Room { get; private set; }
    public string Color { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private Course() { }

    private Course(CourseId id) : base(id) { }

    public static Course Create(
        CourseId id,
        string userId,
        CourseDetails details,
        DateTime now)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A course must have an identity.", nameof(id));

        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A course must belong to a user.", nameof(userId));

        var course = new Course(id)
        {
            UserId = userId,
            CreatedAt = now
        };

        course.UpdateDetails(details, now);
        return course;
    }

    public void UpdateDetails(CourseDetails details, DateTime now)
    {
        ArgumentNullException.ThrowIfNull(details);

        if (string.IsNullOrWhiteSpace(details.Name))
            throw new ArgumentException("A course name is required.", nameof(details));

        if (string.IsNullOrWhiteSpace(details.Color))
            throw new ArgumentException("A course color is required.", nameof(details));

        Name = details.Name.Trim();
        Teacher = string.IsNullOrWhiteSpace(details.Teacher) ? null : details.Teacher.Trim();
        Room = string.IsNullOrWhiteSpace(details.Room) ? null : details.Room.Trim();
        Color = details.Color.Trim();
        UpdatedAt = now;
    }
}

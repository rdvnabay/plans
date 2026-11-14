using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application;

/// <summary>Exams modülünün kararlı hata kodları.</summary>
public static class ExamsErrors
{
    public static readonly Error SubjectNotFound =
        new("Exams.Subject.NotFound", "The exam subject was not found.", ErrorType.NotFound);

    public static readonly Error TopicNotFound =
        new("Exams.Topic.NotFound", "The exam topic was not found.", ErrorType.NotFound);

    public static readonly Error GoalNotFound =
        new("Exams.Goal.NotFound", "The exam goal was not found.", ErrorType.NotFound);

    public static readonly Error GoalAlreadyExists =
        new("Exams.Goal.AlreadyExists", "A goal with the same scope, metric, and period already exists.", ErrorType.Conflict);
}

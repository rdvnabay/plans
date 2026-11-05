using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.StudySessions.Application;

/// <summary>StudySessions modülünün kararlı hata kodları.</summary>
public static class StudySessionsErrors
{
    public static readonly Error StudySessionNotFound =
        new("StudySessions.StudySession.NotFound", "The study session was not found.", ErrorType.NotFound);
}

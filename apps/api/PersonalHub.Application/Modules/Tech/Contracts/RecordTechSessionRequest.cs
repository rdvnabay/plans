namespace PersonalHub.Application.Modules.Tech.Contracts;

public record RecordTechSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes
);

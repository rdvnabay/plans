namespace PersonalHub.Modules.Tech.Api.Contracts;

public record RecordTechSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes
);

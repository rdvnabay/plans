namespace PersonalHub.Modules.Tech.Api.Endpoints.RecordTechSession;

public sealed record RecordTechSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes);
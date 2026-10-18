namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record CreateIslamSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes,
    string? ReferenceSource);

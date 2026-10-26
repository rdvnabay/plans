namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record CreateIslamSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes,
    string? ReferenceSource);

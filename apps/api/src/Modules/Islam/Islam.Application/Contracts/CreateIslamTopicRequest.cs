namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record CreateIslamTopicRequest(string Title, string? Description, int Order = 1);

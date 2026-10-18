namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record CreateIslamTopicRequest(string Title, string? Description, int Order = 1);

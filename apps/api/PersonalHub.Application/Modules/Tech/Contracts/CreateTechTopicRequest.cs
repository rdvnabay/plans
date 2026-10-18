namespace PersonalHub.Application.Modules.Tech.Contracts;

public record CreateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

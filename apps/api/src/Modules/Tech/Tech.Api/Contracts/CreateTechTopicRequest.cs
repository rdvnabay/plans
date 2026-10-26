namespace PersonalHub.Modules.Tech.Api.Contracts;

public record CreateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

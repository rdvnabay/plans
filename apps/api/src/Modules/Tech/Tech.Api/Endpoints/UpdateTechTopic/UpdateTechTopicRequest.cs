namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopic;

public sealed record UpdateTechTopicRequest(
    string Title,
    string? Tag = "dev",
    int Order = 1);
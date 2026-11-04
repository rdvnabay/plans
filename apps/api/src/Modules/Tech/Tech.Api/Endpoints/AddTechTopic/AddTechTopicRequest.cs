namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechTopic;

public sealed record AddTechTopicRequest(
    string Title,
    string? Tag = "dev",
    int Order = 1);
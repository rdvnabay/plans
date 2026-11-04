namespace PersonalHub.Modules.Exams.Api.Endpoints.UpdateTopic;

public sealed record UpdateTopicRequest(string Name, int Order = 1);
namespace PersonalHub.Modules.Exams.Api.Endpoints.AddTopic;

public sealed record AddTopicRequest(string Name, int Order = 1);
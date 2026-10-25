namespace PersonalHub.Modules.Exams.Api.Contracts;

public record CreateTopicRequest(string Name, int Order = 1);

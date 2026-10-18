namespace PersonalHub.Application.Modules.Exams.Contracts;

public record CreateTopicRequest(string Name, int Order = 1);

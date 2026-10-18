namespace PersonalHub.Application.Modules.Tech.Commands.AddTechTopic;

public sealed record AddTechTopicCommand(string UserId, string PhaseId, string Title, string Tag, int Order);

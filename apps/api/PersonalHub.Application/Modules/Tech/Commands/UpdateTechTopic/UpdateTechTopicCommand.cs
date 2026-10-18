namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopic;

public sealed record UpdateTechTopicCommand(string UserId, string PhaseId, string TopicId, string Title, string Tag, int Order);

namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechTopic;

public sealed record DeleteTechTopicCommand(string UserId, string PhaseId, string TopicId);

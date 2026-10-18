using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopicStatus;

public sealed record UpdateTechTopicStatusCommand(string UserId, UpdateTopicStatusRequest Request);

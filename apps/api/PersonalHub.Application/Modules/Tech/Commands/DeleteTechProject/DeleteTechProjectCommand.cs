namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechProject;

public sealed record DeleteTechProjectCommand(string UserId, Guid ProjectId);

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;

public sealed record DeleteTechProjectCommand(string UserId, Guid ProjectId);

namespace PersonalHub.Application.Modules.Tech.Commands.ToggleTechResource;

public sealed record ToggleTechResourceCommand(string UserId, Guid ResourceId);

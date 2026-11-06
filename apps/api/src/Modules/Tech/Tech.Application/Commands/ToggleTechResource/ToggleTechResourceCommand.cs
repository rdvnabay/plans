using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;

public sealed record ToggleTechResourceCommand(string UserId, Guid ResourceId) : ICommand;

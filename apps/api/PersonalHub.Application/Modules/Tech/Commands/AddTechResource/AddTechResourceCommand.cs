using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechResource;

public sealed record AddTechResourceCommand(string UserId, CreateTechResourceRequest Request);

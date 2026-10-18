namespace PersonalHub.Application.Modules.UserModules.Commands.UpdateUserModules;

public sealed record UpdateUserModulesCommand(Guid UserId, IReadOnlyCollection<string> EnabledModuleKeys);

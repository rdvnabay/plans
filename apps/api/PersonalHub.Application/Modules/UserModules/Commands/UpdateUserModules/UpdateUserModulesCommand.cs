namespace PersonalHub.Application.Modules.UserModules.Commands.UpdateUserModules;

public sealed record UpdateUserModulesCommand(string UserId, IReadOnlyCollection<string> EnabledModuleKeys);

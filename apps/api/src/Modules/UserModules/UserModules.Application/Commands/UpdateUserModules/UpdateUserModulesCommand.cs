namespace PersonalHub.Modules.UserModules.Application.Commands.UpdateUserModules;

public sealed record UpdateUserModulesCommand(string UserId, IReadOnlyCollection<string> EnabledModuleKeys);

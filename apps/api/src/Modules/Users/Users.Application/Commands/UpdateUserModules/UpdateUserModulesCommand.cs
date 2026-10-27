namespace PersonalHub.Modules.Users.Application.Commands.UpdateUserModules;

public sealed record UpdateUserModulesCommand(string UserId, IReadOnlyCollection<string> EnabledModuleKeys);

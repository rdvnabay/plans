namespace PersonalHub.Application.Modules.UserModules.Contracts;

public sealed record UpdateUserModulesRequest(IReadOnlyCollection<string> EnabledModuleKeys);

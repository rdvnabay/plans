namespace PersonalHub.Modules.UserModules.Api.Contracts;

public sealed record UpdateUserModulesRequest(IReadOnlyCollection<string> EnabledModuleKeys);

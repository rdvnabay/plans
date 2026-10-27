namespace PersonalHub.Modules.Users.Api.Contracts;

public sealed record UpdateUserModulesRequest(IReadOnlyCollection<string> EnabledModuleKeys);

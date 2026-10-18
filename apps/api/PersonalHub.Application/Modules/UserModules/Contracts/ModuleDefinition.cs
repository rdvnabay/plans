namespace PersonalHub.Application.Modules.UserModules.Contracts;

public sealed record ModuleDefinition(string Key, string Name, string Description, string Route, bool IsCore, bool EnabledByDefault);

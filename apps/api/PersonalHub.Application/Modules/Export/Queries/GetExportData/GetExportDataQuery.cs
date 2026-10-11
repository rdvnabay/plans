namespace PersonalHub.Application.Modules.Export.Queries.GetExportData;

public sealed record GetExportDataQuery(string UserId, string? ModuleKey = null);

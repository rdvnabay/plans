namespace PersonalHub.Api.Features.Export.Queries.GetExportData;

public sealed record GetExportDataQuery(string UserId, string? ModuleKey = null);

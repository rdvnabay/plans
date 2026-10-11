namespace PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;

public sealed record ExportAsCsvQuery(string UserId, string? ModuleKey = null);

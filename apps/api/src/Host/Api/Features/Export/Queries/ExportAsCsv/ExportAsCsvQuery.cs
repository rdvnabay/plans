namespace PersonalHub.Api.Features.Export.Queries.ExportAsCsv;

public sealed record ExportAsCsvQuery(string UserId, string? ModuleKey = null);

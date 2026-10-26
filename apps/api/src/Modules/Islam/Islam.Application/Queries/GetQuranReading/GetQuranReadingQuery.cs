namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

public sealed record GetQuranReadingQuery(string UserId, DateOnly From, DateOnly To);

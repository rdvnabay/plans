namespace PersonalHub.Application.Modules.Islam.Queries.GetQuranReading;

public sealed record GetQuranReadingQuery(string UserId, DateOnly From, DateOnly To);

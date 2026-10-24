namespace PersonalHub.Modules.Sports.Application.Contracts;

public record DailyActivityDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount
);

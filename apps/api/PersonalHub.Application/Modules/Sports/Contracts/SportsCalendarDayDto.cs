namespace PersonalHub.Application.Modules.Sports.Contracts;

public record SportsCalendarDayDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);

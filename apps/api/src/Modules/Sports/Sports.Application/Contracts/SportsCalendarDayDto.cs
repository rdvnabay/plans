namespace PersonalHub.Modules.Sports.Application.Contracts;

public record SportsCalendarDayDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);

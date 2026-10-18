namespace PersonalHub.Application.Modules.Sports.Contracts;

public record SportPeriodStatDto(
    string PeriodLabel,
    string DateRangeLabel,
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);

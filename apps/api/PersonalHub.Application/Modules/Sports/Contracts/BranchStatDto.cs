namespace PersonalHub.Application.Modules.Sports.Contracts;

public record BranchStatDto(
    string Branch,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);

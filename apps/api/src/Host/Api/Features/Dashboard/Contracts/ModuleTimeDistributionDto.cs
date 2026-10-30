namespace PersonalHub.Api.Features.Dashboard.Contracts;

public record ModuleTimeDistributionDto(
    string ModuleName,
    string ModuleKey,
    string Color,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);

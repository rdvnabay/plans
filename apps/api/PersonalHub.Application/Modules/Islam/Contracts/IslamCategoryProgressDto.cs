namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record IslamCategoryProgressDto(
    string CategoryId,
    string CategoryName,
    string Icon,
    string Color,
    int TotalMinutes,
    int CompletedTopicsCount,
    int TotalTopicsCount,
    double MasteryPercentage,
    List<IslamTopicProgressDto> Topics);

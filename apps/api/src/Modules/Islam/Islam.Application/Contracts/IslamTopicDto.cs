namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record IslamTopicDto(
    string Id,
    string CategoryId,
    string Title,
    string Description,
    int Order);

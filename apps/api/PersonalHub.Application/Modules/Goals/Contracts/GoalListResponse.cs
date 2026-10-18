namespace PersonalHub.Application.Modules.Goals.Contracts;

public record GoalListResponse(List<GoalDto> Goals, int TotalGoals, int CompletedGoals);

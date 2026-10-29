namespace PersonalHub.Modules.Goals.Application.Contracts;

public record GoalListResponse(List<GoalDto> Goals, int TotalGoals, int CompletedGoals);

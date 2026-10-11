using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface IGoalService
{
    Task<GoalListResponse> GetGoalsAsync(string userId);
    Task<GoalDto> GetGoalAsync(string userId, string goalId);
    Task<GoalDto> CreateGoalAsync(string userId, CreateGoalRequest request);
    Task<GoalDto> UpdateGoalAsync(string userId, string goalId, UpdateGoalRequest request);
    Task DeleteGoalAsync(string userId, string goalId);
}

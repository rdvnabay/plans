using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Repositories;

namespace PersonalHub.Infrastructure.Services;

public class GoalService : IGoalService
{
    private readonly IGoalRepository _goalRepo;
    private readonly IStudySessionRepository _sessionRepo;

    private static readonly Dictionary<string, string> ModuleNames = new()
    {
        ["exam"]    = "Sınav Hazırlık",
        ["library"] = "Kitap Rafı",
        ["sports"]  = "Spor Takibi",
        ["islam"]   = "İslami Gelişim",
        ["language"]= "Dil Öğrenme",
        ["tech"]    = "Yazılım & YZ",
    };

    private static readonly Dictionary<string, ModuleType> ModuleKeyToType = new()
    {
        ["exam"]    = ModuleType.Exam,
        ["library"] = ModuleType.Library,
        ["sports"]  = ModuleType.Sports,
        ["islam"]   = ModuleType.Islam,
        ["language"]= ModuleType.Language,
        ["tech"]    = ModuleType.Tech,
    };

    public GoalService(IGoalRepository goalRepo, IStudySessionRepository sessionRepo)
    {
        _goalRepo = goalRepo;
        _sessionRepo = sessionRepo;
    }

    public async Task<GoalListResponse> GetGoalsAsync(string userId)
    {
        var goals = await _goalRepo.GetByUserIdAsync(userId);
        var sessions = (await _sessionRepo.GetAllAsync(userId)).ToList();
        var dtos = goals.Select(g => MapToDto(g, sessions)).ToList();
        return new GoalListResponse(dtos, dtos.Count, dtos.Count(d => d.IsCompleted));
    }

    public async Task<GoalDto> GetGoalAsync(string userId, string goalId)
    {
        var goal = await _goalRepo.GetByIdAsync(goalId)
            ?? throw new KeyNotFoundException($"Goal {goalId} not found");
        var sessions = (await _sessionRepo.GetAllAsync(userId)).ToList();
        return MapToDto(goal, sessions);
    }

    public async Task<GoalDto> CreateGoalAsync(string userId, CreateGoalRequest request)
    {
        var moduleName = ModuleNames.GetValueOrDefault(request.ModuleKey, request.ModuleKey);
        var goal = new Goal
        {
            UserId = userId,
            ModuleKey = request.ModuleKey,
            ModuleName = moduleName,
            Title = request.Title,
            PeriodType = request.PeriodType,
            TargetMinutes = request.TargetMinutes,
        };
        await _goalRepo.AddAsync(goal);
        var sessions = (await _sessionRepo.GetAllAsync(userId)).ToList();
        return MapToDto(goal, sessions);
    }

    public async Task<GoalDto> UpdateGoalAsync(string userId, string goalId, UpdateGoalRequest request)
    {
        var goal = await _goalRepo.GetByIdAsync(goalId)
            ?? throw new KeyNotFoundException($"Goal {goalId} not found");
        goal.Title = request.Title;
        goal.PeriodType = request.PeriodType;
        goal.TargetMinutes = request.TargetMinutes;
        await _goalRepo.UpdateAsync(goal);
        var sessions = (await _sessionRepo.GetAllAsync(userId)).ToList();
        return MapToDto(goal, sessions);
    }

    public async Task DeleteGoalAsync(string userId, string goalId)
    {
        await _goalRepo.DeleteAsync(goalId);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private GoalDto MapToDto(Goal goal, List<Domain.Entities.StudySession> sessions)
    {
        var now = DateTime.UtcNow;
        var periodStart = goal.PeriodType == "monthly"
            ? new DateTime(now.Year, now.Month, 1)
            : now.AddDays(-(int)now.DayOfWeek);

        ModuleKeyToType.TryGetValue(goal.ModuleKey, out var moduleType);
        var current = sessions
            .Where(s => s.UserId == goal.UserId
                     && s.ModuleType == moduleType
                     && s.CreatedAt >= periodStart)
            .Sum(s => s.DurationMinutes);

        var pct = goal.TargetMinutes > 0
            ? Math.Min(100.0, current * 100.0 / goal.TargetMinutes)
            : 0;

        return new GoalDto(
            goal.Id.ToString(),
            goal.ModuleKey,
            goal.ModuleName,
            goal.Title,
            goal.PeriodType,
            goal.TargetMinutes,
            current,
            Math.Round(pct, 1),
            pct >= 100,
            goal.CreatedAt.ToString("O")
        );
    }
}

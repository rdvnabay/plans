using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Services;

public class TechService : ITechService
{
    private readonly ITechRepository _techRepository;
    private readonly IStudySessionRepository _sessionRepository;

    public TechService(ITechRepository techRepository, IStudySessionRepository sessionRepository)
    {
        _techRepository = techRepository;
        _sessionRepository = sessionRepository;
    }

    public async Task<TechRoadmapSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default)
    {
        var phases = (await _techRepository.GetPhasesAsync(userId, cancellationToken)).ToList();
        var projects = (await _techRepository.GetProjectsAsync(userId, cancellationToken)).ToList();
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Tech)
            .ToList();

        int totalMinutes = allSessions.Sum(s => s.DurationMinutes);
        int totalTopicsCount = 0;
        int completedTopicsCount = 0;

        var phaseDtos = new List<TechPhaseDto>();

        foreach (var p in phases)
        {
            var topicDtos = new List<TechTopicDto>();
            int phaseCompleted = 0;

            foreach (var t in p.Topics)
            {
                totalTopicsCount++;
                if (t.Status == TechTopicStatus.Completed)
                {
                    completedTopicsCount++;
                    phaseCompleted++;
                }

                var sessions = allSessions.Where(s => s.SubjectId == t.Id).ToList();
                int topicMins = sessions.Sum(s => s.DurationMinutes);

                var resourceDtos = t.Resources.Select(r => new TechResourceDto(
                    r.Id,
                    r.TopicId,
                    r.Title,
                    r.Url,
                    r.Type,
                    r.IsCompleted
                )).ToList();

                topicDtos.Add(new TechTopicDto(
                    t.Id,
                    t.PhaseId,
                    t.Title,
                    t.Tag,
                    t.Status,
                    topicMins,
                    sessions.Count,
                    resourceDtos
                ));
            }

            double progress = p.Topics.Count > 0
                ? Math.Round((double)phaseCompleted / p.Topics.Count * 100, 1)
                : 0;

            phaseDtos.Add(new TechPhaseDto(
                p.Id,
                p.PhaseNumber,
                p.Title,
                p.Subtitle,
                p.Topics.Count,
                phaseCompleted,
                progress,
                topicDtos
            ));
        }

        double overallProgress = totalTopicsCount > 0
            ? Math.Round((double)completedTopicsCount / totalTopicsCount * 100, 1)
            : 0;

        var projectDtos = projects.Select(pr => new TechPortfolioProjectDto(
            pr.Id,
            pr.Title,
            pr.Description,
            pr.RepoUrl,
            pr.LiveUrl,
            pr.TechStack,
            pr.CreatedAt
        )).ToList();

        return new TechRoadmapSummaryDto(
            totalMinutes,
            totalTopicsCount,
            completedTopicsCount,
            overallProgress,
            phaseDtos,
            projectDtos
        );
    }

    public async Task UpdateTopicStatusAsync(string userId, UpdateTopicStatusRequest request, CancellationToken cancellationToken = default)
    {
        await _techRepository.UpdateTopicStatusAsync(userId, request.TopicId, request.Status, cancellationToken);
    }

    public async Task AddResourceAsync(string userId, CreateTechResourceRequest request, CancellationToken cancellationToken = default)
    {
        var res = new TechResource
        {
            TopicId = request.TopicId,
            Title = request.Title,
            Url = request.Url,
            Type = request.Type
        };

        await _techRepository.AddResourceAsync(userId, res, cancellationToken);
    }

    public async Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default)
    {
        await _techRepository.ToggleResourceAsync(userId, resourceId, cancellationToken);
    }

    public async Task<TechPortfolioProjectDto> AddProjectAsync(string userId, CreatePortfolioProjectRequest request, CancellationToken cancellationToken = default)
    {
        var proj = new TechPortfolioProject
        {
            UserId = userId,
            Title = request.Title,
            Description = request.Description,
            RepoUrl = request.RepoUrl,
            LiveUrl = request.LiveUrl,
            TechStack = request.TechStack
        };

        await _techRepository.AddProjectAsync(proj, cancellationToken);

        return new TechPortfolioProjectDto(
            proj.Id,
            proj.Title,
            proj.Description,
            proj.RepoUrl,
            proj.LiveUrl,
            proj.TechStack,
            proj.CreatedAt
        );
    }

    public async Task<TechTopic> AddTopicAsync(string userId, string phaseId, string title, string tag, int order, CancellationToken cancellationToken = default)
    {
        var topic = new TechTopic
        {
            Id = $"topic_{Guid.NewGuid().ToString("N")[..8]}",
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Status = TechTopicStatus.Planned,
            Order = order,
            Resources = new()
        };

        await _techRepository.AddTopicAsync(userId, phaseId, topic, cancellationToken);
        return topic;
    }

    public async Task<TechTopic> UpdateTopicAsync(string userId, string phaseId, string topicId, string title, string tag, int order, CancellationToken cancellationToken = default)
    {
        var topic = new TechTopic
        {
            Id = topicId,
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Order = order
        };

        await _techRepository.UpdateTopicAsync(userId, phaseId, topic, cancellationToken);
        return topic;
    }

    public async Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default)
    {
        await _techRepository.DeleteTopicAsync(userId, phaseId, topicId, cancellationToken);
    }

    public async Task DeleteProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default)
    {
        await _techRepository.DeleteProjectAsync(userId, projectId, cancellationToken);
    }

    public async Task RecordSessionAsync(string userId, RecordTechSessionRequest request, CancellationToken cancellationToken = default)
    {
        var session = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Tech,
            SubjectId = request.TopicId,
            SubjectName = request.TopicTitle,
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };

        await _sessionRepository.AddAsync(session, cancellationToken);
    }
}

using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Tech;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Tech.GetTechRoadmapSummaryQuery;

public sealed class GetTechRoadmapSummaryQueryHandler(ITechRepository _techRepository, IStudySessionRepository _sessionRepository)
{
    public async Task<TechRoadmapSummaryDto> HandleAsync(string userId, CancellationToken cancellationToken = default)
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
}

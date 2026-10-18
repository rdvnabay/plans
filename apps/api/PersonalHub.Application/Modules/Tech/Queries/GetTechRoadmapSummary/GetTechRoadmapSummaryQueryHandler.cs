using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Queries.GetTechRoadmapSummary;

public sealed class GetTechRoadmapSummaryQueryHandler(ITechRepository _techRepository, IStudySessionRepository _sessionRepository)
{
    public async Task<TechRoadmapSummaryDto> HandleAsync(GetTechRoadmapSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var userId = query.UserId;
        var phases = (await _techRepository.GetPhasesAsync(userId, cancellationToken)).ToList();
        var topicProgress = (await _techRepository.GetTopicProgressAsync(userId, cancellationToken))
            .ToDictionary(progress => progress.TopicId);
        var resourceProgress = (await _techRepository.GetResourceProgressAsync(userId, cancellationToken))
            .ToDictionary(progress => progress.ResourceId);
        var projects = (await _techRepository.GetProjectsAsync(userId, cancellationToken)).ToList();
        var allSessions = (await _sessionRepository.GetByModuleAsync(userId, ModuleType.Tech, cancellationToken)).ToList();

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
                var topicStatus = topicProgress.TryGetValue(t.Id, out var savedTopicProgress)
                    ? savedTopicProgress.Status
                    : TechTopicStatus.Planned;
                totalTopicsCount++;
                if (topicStatus == TechTopicStatus.Completed)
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
                    resourceProgress.TryGetValue(r.Id, out var savedResourceProgress) && savedResourceProgress.IsCompleted
                )).ToList();

                topicDtos.Add(new TechTopicDto(
                    t.Id,
                    t.PhaseId,
                    t.Title,
                    t.Tag,
                    topicStatus,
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

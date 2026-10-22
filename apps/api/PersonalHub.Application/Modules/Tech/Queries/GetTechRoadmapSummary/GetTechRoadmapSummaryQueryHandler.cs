using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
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

        var phaseDtos = phases
            .Select(phase => BuildPhase(phase, topicProgress, resourceProgress, allSessions))
            .ToList();
        var totalTopicsCount = phaseDtos.Sum(phase => phase.TotalTopics);
        var completedTopicsCount = phaseDtos.Sum(phase => phase.CompletedTopics);

        return new TechRoadmapSummaryDto(
            allSessions.Sum(session => session.DurationMinutes),
            totalTopicsCount,
            completedTopicsCount,
            CalculateProgress(completedTopicsCount, totalTopicsCount),
            phaseDtos,
            projects.Select(BuildProject).ToList());
    }

    private static TechPhaseDto BuildPhase(
        TechPhase phase,
        IReadOnlyDictionary<string, TechTopicProgress> topicProgress,
        IReadOnlyDictionary<Guid, TechResourceProgress> resourceProgress,
        IReadOnlyList<StudySession> sessions)
    {
        var topics = phase.Topics
            .Select(topic => BuildTopic(topic, topicProgress, resourceProgress, sessions))
            .ToList();
        var completedTopics = topics.Count(topic => topic.Status == TechTopicStatus.Completed);

        return new TechPhaseDto(
            phase.Id,
            phase.PhaseNumber,
            phase.Title,
            phase.Subtitle,
            topics.Count,
            completedTopics,
            CalculateProgress(completedTopics, topics.Count),
            topics);
    }

    private static TechTopicDto BuildTopic(
        TechTopic topic,
        IReadOnlyDictionary<string, TechTopicProgress> topicProgress,
        IReadOnlyDictionary<Guid, TechResourceProgress> resourceProgress,
        IReadOnlyList<StudySession> sessions)
    {
        var status = topicProgress.TryGetValue(topic.Id, out var savedTopicProgress)
            ? savedTopicProgress.Status
            : TechTopicStatus.Planned;
        var topicSessions = sessions.Where(session => session.SubjectId == topic.Id).ToList();
        var resources = topic.Resources
            .Select(resource => new TechResourceDto(
                resource.Id,
                resource.TopicId,
                resource.Title,
                resource.Url,
                resource.Type,
                resourceProgress.TryGetValue(resource.Id, out var savedResourceProgress) && savedResourceProgress.IsCompleted))
            .ToList();

        return new TechTopicDto(
            topic.Id,
            topic.PhaseId,
            topic.Title,
            topic.Tag,
            status,
            topicSessions.Sum(session => session.DurationMinutes),
            topicSessions.Count,
            resources);
    }

    private static TechPortfolioProjectDto BuildProject(TechPortfolioProject project) => new(
        project.Id,
        project.Title,
        project.Description,
        project.RepoUrl,
        project.LiveUrl,
        project.TechStack,
        project.CreatedAt);

    private static double CalculateProgress(int completed, int total) =>
        total > 0 ? Math.Round((double)completed / total * 100, 1) : 0;
}

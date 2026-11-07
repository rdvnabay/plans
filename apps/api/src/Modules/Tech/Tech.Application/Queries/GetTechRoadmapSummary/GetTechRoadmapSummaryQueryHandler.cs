using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

internal sealed class GetTechRoadmapSummaryQueryHandler(
    ITechRepository techRepository,
    ITechActivityRepository activityRepository) : IQueryHandler<GetTechRoadmapSummaryQuery, TechRoadmapSummaryDto>
{
    public async Task<TechRoadmapSummaryDto> HandleAsync(GetTechRoadmapSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var userId = query.UserId;
        var phases = (await techRepository.GetPhasesAsync(userId, cancellationToken)).ToList();
        var topicProgress = (await techRepository.GetTopicProgressAsync(userId, cancellationToken))
            .ToDictionary(progress => progress.TopicId);
        var resourceProgress = (await techRepository.GetResourceProgressAsync(userId, cancellationToken))
            .ToDictionary(progress => progress.ResourceId);
        var projects = (await techRepository.GetProjectsAsync(userId, cancellationToken)).ToList();
        var allSessions = await activityRepository.GetSessionSummariesAsync(userId, cancellationToken);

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
        IReadOnlyDictionary<TechTopicId, TechTopicProgress> topicProgress,
        IReadOnlyDictionary<TechResourceId, TechResourceProgress> resourceProgress,
        IReadOnlyList<TechSessionSummary> sessions)
    {
        var topics = phase.Topics
            .Select(topic => BuildTopic(topic, topicProgress, resourceProgress, sessions))
            .ToList();
        var completedTopics = topics.Count(topic => topic.Status == TechTopicStatus.Completed);

        return new TechPhaseDto(
            phase.Id.Value,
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
        IReadOnlyDictionary<TechTopicId, TechTopicProgress> topicProgress,
        IReadOnlyDictionary<TechResourceId, TechResourceProgress> resourceProgress,
        IReadOnlyList<TechSessionSummary> sessions)
    {
        var status = topicProgress.TryGetValue(topic.Id, out var savedTopicProgress)
            ? savedTopicProgress.Status
            : TechTopicStatus.Planned;
        var topicSessions = sessions.Where(session => session.TopicId == topic.Id.ToString()).ToList();
        var resources = topic.Resources
            .Select(resource => new TechResourceDto(
                resource.Id.Value,
                resource.TopicId.Value,
                resource.Title,
                resource.Url,
                resource.Type,
                resourceProgress.TryGetValue(resource.Id, out var savedResourceProgress) && savedResourceProgress.IsCompleted))
            .ToList();

        return new TechTopicDto(
            topic.Id.Value,
            topic.PhaseId.Value,
            topic.Title,
            topic.Tag,
            status,
            topicSessions.Sum(session => session.DurationMinutes),
            topicSessions.Count,
            resources);
    }

    private static TechPortfolioProjectDto BuildProject(TechPortfolioProject project) => new(
        project.Id.Value,
        project.Title,
        project.Description,
        project.RepoUrl,
        project.LiveUrl,
        project.TechStack,
        project.CreatedAt);

    private static double CalculateProgress(int completed, int total) =>
        total > 0 ? Math.Round((double)completed / total * 100, 1) : 0;
}

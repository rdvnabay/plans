using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Application.Modules.Islam.Contracts;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Islam.Queries.GetIslamSummary;

public sealed class GetIslamSummaryQueryHandler(
    IIslamRepository islamRepository,
    IStudySessionRepository sessionRepository,
    TimeProvider timeProvider,
    IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<IslamSummaryDto> HandleAsync(
        GetIslamSummaryQuery query,
        CancellationToken cancellationToken = default)
    {
        var categories = await islamRepository.GetCurriculumAsync(cancellationToken);
        var notes = await islamRepository.GetNotesAsync(query.UserId, cancellationToken);
        var sessions = (await sessionRepository.GetByModuleAsync(query.UserId, ModuleType.Islam, cancellationToken)).ToArray();
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = PersonalHubTime.LocalNow(timeProvider, timeZoneId).Date;

        var categoriesResult = new List<IslamCategoryProgressDto>(categories.Count);
        var dueTopics = new List<IslamTopicProgressDto>();

        foreach (var category in categories)
        {
            var topicResults = new List<IslamTopicProgressDto>(category.Topics.Count);
            var categoryMinutes = 0;
            var completedTopics = 0;

            foreach (var topic in category.Topics)
            {
                var topicSessions = sessions.Where(session => session.SubjectId == topic.Id).ToArray();
                var topicNotes = notes.Where(note => note.TopicId == topic.Id).ToArray();
                var minutes = topicSessions.Sum(session => session.DurationMinutes);
                categoryMinutes += minutes;
                DateTime? lastStudied = topicSessions.Length > 0
                    ? topicSessions.Max(session => PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId))
                    : null;
                var daysSinceStudy = lastStudied.HasValue
                    ? (today - lastStudied.Value).Days
                    : 999;
                var needsReview = lastStudied.HasValue && daysSinceStudy >= 7;

                if (minutes >= 30 || topicNotes.Length > 0)
                    completedTopics++;

                var progress = new IslamTopicProgressDto(
                    topic.Id,
                    category.Id,
                    topic.Title,
                    minutes,
                    topicSessions.Length,
                    topicNotes.Length,
                    lastStudied,
                    needsReview,
                    daysSinceStudy);
                topicResults.Add(progress);
                if (needsReview)
                    dueTopics.Add(progress);
            }

            var mastery = category.Topics.Count == 0
                ? 0
                : Math.Round((double)completedTopics / category.Topics.Count * 100, 1);
            categoriesResult.Add(new IslamCategoryProgressDto(
                category.Id,
                category.Name,
                category.Icon,
                category.Color,
                categoryMinutes,
                completedTopics,
                category.Topics.Count,
                mastery,
                topicResults));
        }

        var recentNotes = notes.Take(5).Select(ToDto).ToList();
        return new IslamSummaryDto(
            sessions.Sum(session => session.DurationMinutes),
            sessions.Length,
            notes.Count,
            dueTopics.Count,
            categoriesResult,
            dueTopics,
            recentNotes);
    }

    private static IslamNoteDto ToDto(IslamStudyNote note) => new(
        note.Id,
        note.TopicId,
        note.Title,
        note.Content,
        note.ReferenceSource,
        note.CreatedAt);
}

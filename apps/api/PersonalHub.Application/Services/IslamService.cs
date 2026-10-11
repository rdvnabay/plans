using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Services;

public class IslamService : IIslamService
{
    private readonly IIslamRepository _islamRepository;
    private readonly IStudySessionRepository _sessionRepository;
    private readonly TimeProvider _timeProvider;
    private readonly ITransactionRunner _transactionRunner;
    private readonly IUserTimeZoneProvider _timeZoneProvider;

    public IslamService(IIslamRepository islamRepository, IStudySessionRepository sessionRepository, TimeProvider timeProvider, ITransactionRunner transactionRunner, IUserTimeZoneProvider timeZoneProvider)
    {
        _islamRepository = islamRepository;
        _sessionRepository = sessionRepository;
        _timeProvider = timeProvider;
        _transactionRunner = transactionRunner;
        _timeZoneProvider = timeZoneProvider;
    }

    public async Task<IslamSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default)
    {
        var categories = (await _islamRepository.GetCurriculumAsync(cancellationToken)).ToList();
        var allNotes = (await _islamRepository.GetNotesAsync(userId, cancellationToken)).ToList();
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Islam)
            .ToList();

        int totalMinutes = allSessions.Sum(s => s.DurationMinutes);
        int totalSessions = allSessions.Count;

        var categoryProgresses = new List<IslamCategoryProgressDto>();
        var dueReviewTopics = new List<IslamTopicProgressDto>();

        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        var now = PersonalHubTime.LocalNow(_timeProvider, timeZoneId);

        foreach (var cat in categories)
        {
            var topicProgresses = new List<IslamTopicProgressDto>();
            int catTotalMins = 0;
            int catCompletedCount = 0;

            foreach (var topic in cat.Topics)
            {
                var sessions = allSessions.Where(s => s.SubjectId == topic.Id).ToList();
                var notes = allNotes.Where(n => n.TopicId == topic.Id).ToList();

                int topicMins = sessions.Sum(s => s.DurationMinutes);
                catTotalMins += topicMins;

                DateTime? lastStudied = sessions.Any() ? sessions.Max(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId)) : null;
                int daysSince = lastStudied.HasValue ? (int)(now.Date - lastStudied.Value).TotalDays : 999;

                // Spaced Repetition Kuralı: Çalışılmış ve üstünden 7 günden fazla geçmişse tekrar zamanı gelmiştir
                bool needsReview = lastStudied.HasValue && daysSince >= 7;

                if (topicMins >= 30 || notes.Count > 0)
                {
                    catCompletedCount++;
                }

                var tDto = new IslamTopicProgressDto(
                    topic.Id,
                    cat.Id,
                    topic.Title,
                    topicMins,
                    sessions.Count,
                    notes.Count,
                    lastStudied,
                    needsReview,
                    daysSince
                );

                topicProgresses.Add(tDto);

                if (needsReview)
                {
                    dueReviewTopics.Add(tDto);
                }
            }

            double mastery = cat.Topics.Count > 0
                ? Math.Round((double)catCompletedCount / cat.Topics.Count * 100, 1)
                : 0;

            categoryProgresses.Add(new IslamCategoryProgressDto(
                cat.Id,
                cat.Name,
                cat.Icon,
                cat.Color,
                catTotalMins,
                catCompletedCount,
                cat.Topics.Count,
                mastery,
                topicProgresses
            ));
        }

        var recentNotes = allNotes.Take(5).Select(n => new IslamNoteDto(
            n.Id,
            n.TopicId,
            n.Title,
            n.Content,
            n.ReferenceSource,
            n.CreatedAt
        )).ToList();

        return new IslamSummaryDto(
            totalMinutes,
            totalSessions,
            allNotes.Count,
            dueReviewTopics.Count,
            categoryProgresses,
            dueReviewTopics,
            recentNotes
        );
    }

    public async Task RecordSessionAsync(string userId, CreateIslamSessionRequest request, CancellationToken cancellationToken = default)
    {
        var session = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Islam,
            SubjectId = request.TopicId,
            SubjectName = request.TopicTitle,
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };

        await _transactionRunner.ExecuteAsync(async token =>
        {
            await _sessionRepository.AddAsync(session, token);

            if (!string.IsNullOrWhiteSpace(request.Notes))
            {
                await _islamRepository.AddNoteAsync(new IslamStudyNote
                {
                    UserId = userId,
                    TopicId = request.TopicId,
                    Title = $"{request.TopicTitle} - Çalışma Notu",
                    Content = request.Notes,
                    ReferenceSource = request.ReferenceSource
                }, token);
            }
        }, cancellationToken);
    }

    public async Task<IslamTopic> AddTopicAsync(string categoryId, string title, string description, int order, CancellationToken cancellationToken = default)
    {
        var topic = new IslamTopic
        {
            Id = $"{categoryId}_{Guid.NewGuid().ToString("N")[..8]}",
            CategoryId = categoryId,
            Title = title,
            Description = description,
            Order = order
        };
        await _islamRepository.AddTopicAsync(categoryId, topic, cancellationToken);
        return topic;
    }

    public async Task<IslamTopic> UpdateTopicAsync(string categoryId, string topicId, string title, string description, int order, CancellationToken cancellationToken = default)
    {
        var topic = new IslamTopic
        {
            Id = topicId,
            CategoryId = categoryId,
            Title = title,
            Description = description,
            Order = order
        };
        await _islamRepository.UpdateTopicAsync(categoryId, topic, cancellationToken);
        return topic;
    }

    public async Task DeleteTopicAsync(string categoryId, string topicId, CancellationToken cancellationToken = default)
    {
        await _islamRepository.DeleteTopicAsync(categoryId, topicId, cancellationToken);
    }

    public async Task<IslamNoteDto> AddNoteAsync(string userId, CreateIslamNoteRequest request, CancellationToken cancellationToken = default)
    {
        var note = new IslamStudyNote
        {
            UserId = userId,
            TopicId = request.TopicId,
            Title = request.Title,
            Content = request.Content,
            ReferenceSource = request.ReferenceSource
        };

        await _islamRepository.AddNoteAsync(note, cancellationToken);

        return new IslamNoteDto(
            note.Id,
            note.TopicId,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt
        );
    }

    public async Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default)
    {
        await _islamRepository.DeleteNoteAsync(userId, noteId, cancellationToken);
    }

    public async Task<IEnumerable<IslamNoteDto>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        var notes = await _islamRepository.GetNotesByTopicAsync(userId, topicId, cancellationToken);
        return notes.Select(n => new IslamNoteDto(
            n.Id,
            n.TopicId,
            n.Title,
            n.Content,
            n.ReferenceSource,
            n.CreatedAt
        ));
    }
}

using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Services;

public class LanguageService : ILanguageService
{
    private readonly ILanguageRepository _languageRepository;
    private readonly IStudySessionRepository _sessionRepository;
    private readonly TimeProvider _timeProvider;

    public LanguageService(ILanguageRepository languageRepository, IStudySessionRepository sessionRepository, TimeProvider timeProvider)
    {
        _languageRepository = languageRepository;
        _sessionRepository = sessionRepository;
        _timeProvider = timeProvider;
    }

    public async Task<IEnumerable<LanguageProfileDto>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default)
    {
        var profiles = await _languageRepository.GetProfilesAsync(userId, cancellationToken);
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Language)
            .ToList();

        var result = new List<LanguageProfileDto>();

        foreach (var p in profiles)
        {
            var cards = (await _languageRepository.GetCardsByLanguageAsync(userId, p.LanguageCode, cancellationToken)).ToList();
            int dueCount = cards.Count(c => c.NextReviewAt <= _timeProvider.GetUtcNow().UtcDateTime);
            int studyMins = allSessions.Where(s => s.SubjectId == p.LanguageCode).Sum(s => s.DurationMinutes);

            result.Add(new LanguageProfileDto(
                p.Id,
                p.LanguageCode,
                p.LanguageName,
                p.Flag,
                p.CurrentLevel,
                p.ListeningScore,
                p.ReadingScore,
                p.WritingScore,
                p.SpeakingScore,
                cards.Count,
                dueCount,
                studyMins
            ));
        }

        return result;
    }

    public async Task<IEnumerable<VocabularyCardDto>> GetCardsAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        var cards = await _languageRepository.GetCardsByLanguageAsync(userId, languageCode, cancellationToken);
        var now = _timeProvider.GetUtcNow().UtcDateTime;

        return cards.Select(c => new VocabularyCardDto(
            c.Id,
            c.LanguageCode,
            c.Word,
            c.Meaning,
            c.ExampleSentence,
            c.Phonetic,
            c.EasinessFactor,
            c.IntervalDays,
            c.Repetitions,
            c.NextReviewAt,
            c.NextReviewAt <= now
        ));
    }

    public async Task<IEnumerable<VocabularyCardDto>> GetDueCardsAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        var all = await GetCardsAsync(userId, languageCode, cancellationToken);
        return all.Where(c => c.IsDue);
    }

    public async Task<VocabularyCardDto> CreateCardAsync(string userId, CreateVocabularyCardRequest request, CancellationToken cancellationToken = default)
    {
        var card = new VocabularyCard
        {
            UserId = userId,
            LanguageCode = request.LanguageCode,
            Word = request.Word,
            Meaning = request.Meaning,
            ExampleSentence = request.ExampleSentence,
            Phonetic = request.Phonetic,
            NextReviewAt = _timeProvider.GetUtcNow().UtcDateTime // Yeni kelime hemen tekrara hazır
        };

        await _languageRepository.AddCardAsync(card, cancellationToken);

        return new VocabularyCardDto(
            card.Id,
            card.LanguageCode,
            card.Word,
            card.Meaning,
            card.ExampleSentence,
            card.Phonetic,
            card.EasinessFactor,
            card.IntervalDays,
            card.Repetitions,
            card.NextReviewAt,
            true
        );
    }

    public async Task<VocabularyCardDto> ReviewCardAsync(string userId, Guid cardId, ReviewCardRequest request, CancellationToken cancellationToken = default)
    {
        var card = await _languageRepository.GetCardByIdAsync(userId, cardId, cancellationToken);
        if (card == null) throw new KeyNotFoundException($"Card not found: {cardId}");

        // SuperMemo (SM-2) Algoritması
        int q = (int)request.Result; // 0, 2, 4, 5

        if (q < 3)
        {
            card.Repetitions = 0;
            card.IntervalDays = 1;
        }
        else
        {
            if (card.Repetitions == 0) card.IntervalDays = 1;
            else if (card.Repetitions == 1) card.IntervalDays = 6;
            else card.IntervalDays = (int)Math.Round(card.IntervalDays * card.EasinessFactor);

            card.Repetitions++;
        }

        card.EasinessFactor = Math.Max(1.3, card.EasinessFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
        card.NextReviewAt = _timeProvider.GetUtcNow().UtcDateTime.AddDays(card.IntervalDays);

        await _languageRepository.UpdateCardAsync(card, cancellationToken);

        return new VocabularyCardDto(
            card.Id,
            card.LanguageCode,
            card.Word,
            card.Meaning,
            card.ExampleSentence,
            card.Phonetic,
            card.EasinessFactor,
            card.IntervalDays,
            card.Repetitions,
            card.NextReviewAt,
            card.NextReviewAt <= _timeProvider.GetUtcNow().UtcDateTime
        );
    }

    public async Task<VocabularyCardDto> UpdateCardAsync(string userId, Guid cardId, UpdateVocabularyCardRequest request, CancellationToken cancellationToken = default)
    {
        var card = await _languageRepository.GetCardByIdAsync(userId, cardId, cancellationToken);
        if (card == null) throw new KeyNotFoundException($"Card not found: {cardId}");

        card.Word = request.Word;
        card.Meaning = request.Meaning;
        card.ExampleSentence = request.ExampleSentence;
        card.Phonetic = request.Phonetic;

        await _languageRepository.UpdateCardAsync(card, cancellationToken);

        return new VocabularyCardDto(
            card.Id,
            card.LanguageCode,
            card.Word,
            card.Meaning,
            card.ExampleSentence,
            card.Phonetic,
            card.EasinessFactor,
            card.IntervalDays,
            card.Repetitions,
            card.NextReviewAt,
            card.NextReviewAt <= _timeProvider.GetUtcNow().UtcDateTime
        );
    }

    public async Task DeleteCardAsync(string userId, Guid cardId, CancellationToken cancellationToken = default)
    {
        await _languageRepository.DeleteCardAsync(userId, cardId, cancellationToken);
    }

    public async Task RecordSessionAsync(string userId, string languageCode, RecordLanguageSessionRequest request, CancellationToken cancellationToken = default)
    {
        var session = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Language,
            SubjectId = languageCode,
            SubjectName = $"{languageCode.ToUpper()} - {request.ActivityType}",
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };

        await _sessionRepository.AddAsync(session, cancellationToken);
    }
}

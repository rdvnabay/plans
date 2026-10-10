using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public class LanguageProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string LanguageCode { get; set; } = string.Empty; // en, ar, de
    public string LanguageName { get; set; } = string.Empty;
    public string Flag { get; set; } = string.Empty;
    public string CurrentLevel { get; set; } = "A1";
    public int ListeningScore { get; set; } = 20;
    public int ReadingScore { get; set; } = 30;
    public int WritingScore { get; set; } = 15;
    public int SpeakingScore { get; set; } = 10;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class VocabularyCard
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string LanguageCode { get; set; } = string.Empty;
    public string Word { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public string? ExampleSentence { get; set; }
    public string? Phonetic { get; set; }
    public double EasinessFactor { get; set; } = 2.5; // SM-2
    public int IntervalDays { get; set; } = 1;        // SM-2
    public int Repetitions { get; set; } = 0;          // SM-2
    public DateTime NextReviewAt { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

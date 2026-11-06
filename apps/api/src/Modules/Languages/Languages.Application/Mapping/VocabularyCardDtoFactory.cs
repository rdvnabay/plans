using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Mapping;

internal static class VocabularyCardDtoFactory
{
    public static VocabularyCardDto Create(VocabularyCard card, DateTime now) => new(
        card.Id.Value,
        card.LanguageCode,
        card.Word,
        card.Meaning,
        card.ExampleSentence,
        card.Phonetic,
        card.EasinessFactor,
        card.IntervalDays,
        card.Repetitions,
        card.NextReviewAt,
        card.NextReviewAt <= now);
}

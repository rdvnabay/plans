using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Mapping;

internal static class VocabularyCardDtoFactory
{
    public static VocabularyCardDto Create(VocabularyCard card, DateTime now) => new(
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
        card.NextReviewAt <= now);
}

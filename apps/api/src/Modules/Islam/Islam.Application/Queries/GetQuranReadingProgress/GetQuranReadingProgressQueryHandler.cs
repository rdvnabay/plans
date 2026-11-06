using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;

internal sealed class GetQuranReadingProgressQueryHandler(
    IQuranReadingProgressRepository repository) : IQueryHandler<GetQuranReadingProgressQuery, QuranReadingProgressDto>
{
    private static readonly int[] JuzStartPages = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];

    public async Task<QuranReadingProgressDto> HandleAsync(
        GetQuranReadingProgressQuery query,
        CancellationToken cancellationToken = default)
    {
        var records = await repository.GetAllAsync(query.UserId, cancellationToken);
        if (records.Count == 0)
            return new QuranReadingProgressDto(1, 0, 0, 0, [], QuranReadingProgressDay.TotalPages);

        var cycles = records.GroupBy(item => item.KhatmNumber)
            .Select(group => new { KhatmNumber = group.Key, LastPage = group.OrderBy(item => item.Date).Last().LastPage })
            .OrderBy(item => item.KhatmNumber).ToArray();
        var completedKhatms = cycles.Count(item => item.LastPage == QuranReadingProgressDay.TotalPages);
        var latest = cycles[^1];
        var isKhatmComplete = latest.LastPage == QuranReadingProgressDay.TotalPages;
        var currentKhatm = isKhatmComplete ? latest.KhatmNumber + 1 : latest.KhatmNumber;
        var lastPage = isKhatmComplete ? 0 : latest.LastPage;
        var completedJuzNumbers = Enumerable.Range(1, JuzStartPages.Length)
            .Where(index => lastPage >= (index == JuzStartPages.Length ? QuranReadingProgressDay.TotalPages : JuzStartPages[index] - 1))
            .ToArray();
        var currentJuz = lastPage == 0 ? 0 : Math.Max(Array.FindLastIndex(JuzStartPages, page => page <= lastPage) + 1, completedJuzNumbers.Length + 1);

        return new QuranReadingProgressDto(currentKhatm, completedKhatms, lastPage, currentJuz, completedJuzNumbers, QuranReadingProgressDay.TotalPages);
    }
}

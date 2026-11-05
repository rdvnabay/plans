using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Language;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Repositories;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;
using PersonalHub.Modules.Books.Infrastructure.Repositories;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;
using PersonalHub.Modules.Languages.Infrastructure.Repositories;
using PersonalHub.Modules.StudySessions.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>Characterizes list queries on a relational database before and after removing N+1 queries.</summary>
public sealed class ProfileAndLibraryQueryTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);
    private const string UserId = "user-1";

    [Fact]
    public async Task GetLanguageProfilesReturnsCardAndStudyTotalsPerProfile()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await using (var seed = database.CreateContext())
        {
            seed.LanguageProfiles.AddRange(
                LanguageProfile.Create(Guid.NewGuid(), UserId, "de", "Almanca", "DE", "A2", Now),
                LanguageProfile.Create(Guid.NewGuid(), UserId, "en", "İngilizce", "EN", "B2", Now),
                LanguageProfile.Create(Guid.NewGuid(), "someone-else", "de", "Almanca", "DE", "C1", Now));
            seed.VocabularyCards.AddRange(
                VocabularyCard.Create(UserId, "de", "Haus", "ev", null, null, Now.AddDays(-1)),
                VocabularyCard.Create(UserId, "de", "Baum", "ağaç", null, null, Now.AddDays(2)),
                VocabularyCard.Create(UserId, "en", "tree", "ağaç", null, null, Now.AddDays(-3)),
                VocabularyCard.Create("someone-else", "de", "Auto", "araba", null, null, Now.AddDays(-1)));
            seed.StudySessions.AddRange(
                Session(ModuleType.Language, "de", 25),
                Session(ModuleType.Language, "de", 15),
                Session(ModuleType.Language, "en", 30));
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        var handler = new GetLanguageProfilesQueryHandler(
            new SqlLanguageRepository(context), new SqlLanguagesActivityApi(new SqlStudySessionRepository(context)), new FixedTimeProvider(Now));

        var profiles = await handler.HandleAsync(new GetLanguageProfilesQuery(UserId));

        Assert.Collection(profiles,
            german =>
            {
                Assert.Equal(("de", "A2"), (german.LanguageCode, german.CurrentLevel));
                Assert.Equal((2, 1, 40), (german.TotalWords, german.DueWordsCount, german.TotalStudyMinutes));
            },
            english =>
            {
                Assert.Equal(("en", "B2"), (english.LanguageCode, english.CurrentLevel));
                Assert.Equal((1, 1, 30), (english.TotalWords, english.DueWordsCount, english.TotalStudyMinutes));
            });
    }

    [Fact]
    public async Task GetLanguageProfilesQueryCountDoesNotGrowWithProfiles()
    {
        var oneProfile = await CountLanguageProfileQueriesAsync(profileCount: 1);
        var fourProfiles = await CountLanguageProfileQueriesAsync(profileCount: 4);

        Assert.Equal(oneProfile, fourProfiles);
    }

    private static async Task<int> CountLanguageProfileQueriesAsync(int profileCount)
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await using (var seed = database.CreateContext())
        {
            foreach (var code in new[] { "de", "en", "fr", "ja" }.Take(profileCount))
            {
                seed.LanguageProfiles.Add(LanguageProfile.Create(Guid.NewGuid(), UserId, code, code, code, "A1", Now));
                seed.VocabularyCards.Add(VocabularyCard.Create(UserId, code, "word", "kelime", null, null, Now));
            }
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        var handler = new GetLanguageProfilesQueryHandler(
            new SqlLanguageRepository(context), new SqlLanguagesActivityApi(new SqlStudySessionRepository(context)), new FixedTimeProvider(Now));
        database.ResetQueryCount();
        await handler.HandleAsync(new GetLanguageProfilesQuery(UserId));
        return database.QueryCount;
    }

    [Fact]
    public async Task GetLibrarySummaryReturnsNotesAndSessionsPerBook()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        var reading = new Book { UserId = UserId, Title = "Dune", Author = "Herbert", TotalPages = 400, CurrentPage = 120, Status = BookStatus.Reading, UpdatedAt = Now };
        var done = new Book { UserId = UserId, Title = "Kürk Mantolu Madonna", Author = "Sabahattin Ali", TotalPages = 160, CurrentPage = 160, Status = BookStatus.Done, UpdatedAt = Now.AddDays(-5) };
        await using (var seed = database.CreateContext())
        {
            seed.Books.AddRange(reading, done,
                new Book { UserId = "someone-else", Title = "Başkasının", Author = "X", TotalPages = 100 });
            seed.BookNotes.AddRange(
                new BookNote { BookId = reading.Id, Content = "Baharat", PageNumber = 50, CreatedAt = Now.AddDays(-2) },
                new BookNote { BookId = reading.Id, Content = "Fremen", PageNumber = 110, CreatedAt = Now.AddDays(-1) },
                new BookNote { BookId = done.Id, Content = "Raif Efendi", CreatedAt = Now.AddDays(-6) });
            seed.StudySessions.AddRange(
                Session(ModuleType.Library, reading.Id.ToString(), 45, startPage: 0, endPage: 120),
                Session(ModuleType.Library, done.Id.ToString(), 90, startPage: 0, endPage: 160));
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        var handler = new GetLibrarySummaryQueryHandler(new SqlBookRepository(context), new SqlBooksActivityRepository(context, new SqlUserTimeZoneProvider(context)));

        var summary = await handler.HandleAsync(new GetLibrarySummaryQuery(UserId));

        Assert.Equal((2, 1, 1, 280, 135), (summary.TotalBooks, summary.CurrentlyReading, summary.CompletedBooks, summary.TotalPagesRead, summary.TotalMinutesRead));
        Assert.Collection(summary.Books,
            dune =>
            {
                Assert.Equal("Dune", dune.Title);
                Assert.Equal(["Fremen", "Baharat"], dune.Notes.Select(note => note.Content));
                Assert.Equal((45, 1), (dune.TotalMinutesRead, dune.SessionCount));
            },
            madonna =>
            {
                Assert.Equal("Kürk Mantolu Madonna", madonna.Title);
                Assert.Equal(["Raif Efendi"], madonna.Notes.Select(note => note.Content));
                Assert.Equal((90, 1), (madonna.TotalMinutesRead, madonna.SessionCount));
            });
    }

    [Fact]
    public async Task GetLibrarySummaryQueryCountDoesNotGrowWithBooks()
    {
        var oneBook = await CountLibrarySummaryQueriesAsync(bookCount: 1);
        var fourBooks = await CountLibrarySummaryQueriesAsync(bookCount: 4);

        Assert.Equal(oneBook, fourBooks);
    }

    private static async Task<int> CountLibrarySummaryQueriesAsync(int bookCount)
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await using (var seed = database.CreateContext())
        {
            for (var index = 0; index < bookCount; index++)
            {
                var book = new Book { UserId = UserId, Title = $"Kitap {index}", Author = "Yazar", TotalPages = 100 };
                seed.Books.Add(book);
                seed.BookNotes.Add(new BookNote { BookId = book.Id, Content = "Not" });
            }
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        var handler = new GetLibrarySummaryQueryHandler(new SqlBookRepository(context), new SqlBooksActivityRepository(context, new SqlUserTimeZoneProvider(context)));
        database.ResetQueryCount();
        await handler.HandleAsync(new GetLibrarySummaryQuery(UserId));
        return database.QueryCount;
    }

    private static StudySession Session(ModuleType module, string subjectId, int minutes, int? startPage = null, int? endPage = null) => new()
    {
        UserId = UserId,
        ModuleType = module,
        SubjectId = subjectId,
        SubjectName = subjectId,
        DurationMinutes = minutes,
        StartPage = startPage,
        EndPage = endPage,
        CreatedAt = Now.AddDays(-1),
        UpdatedAt = Now.AddDays(-1)
    };
}

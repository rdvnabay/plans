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
                LanguageProfile.Create(LanguageProfileId.New(), UserId, "de", "Almanca", "DE", "A2", Now),
                LanguageProfile.Create(LanguageProfileId.New(), UserId, "en", "İngilizce", "EN", "B2", Now),
                LanguageProfile.Create(LanguageProfileId.New(), "someone-else", "de", "Almanca", "DE", "C1", Now));
            seed.VocabularyCards.AddRange(
                VocabularyCard.Create(VocabularyCardId.New(), UserId, "de", "Haus", "ev", null, null, Now.AddDays(-1)),
                VocabularyCard.Create(VocabularyCardId.New(), UserId, "de", "Baum", "ağaç", null, null, Now.AddDays(2)),
                VocabularyCard.Create(VocabularyCardId.New(), UserId, "en", "tree", "ağaç", null, null, Now.AddDays(-3)),
                VocabularyCard.Create(VocabularyCardId.New(), "someone-else", "de", "Auto", "araba", null, null, Now.AddDays(-1)));
            seed.StudySessions.AddRange(
                Session(ModuleType.Language, "de", 25),
                Session(ModuleType.Language, "de", 15),
                Session(ModuleType.Language, "en", 30));
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        await using var languagesContext = database.CreateLanguagesContext();
        var handler = new GetLanguageProfilesQueryHandler(
            new SqlLanguageRepository(languagesContext), new SqlLanguagesActivityApi(new SqlStudySessionRepository(context)), new FixedTimeProvider(Now));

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
                seed.LanguageProfiles.Add(LanguageProfile.Create(LanguageProfileId.New(), UserId, code, code, code, "A1", Now));
                seed.VocabularyCards.Add(VocabularyCard.Create(VocabularyCardId.New(), UserId, code, "word", "kelime", null, null, Now));
            }
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        await using var languagesContext = database.CreateLanguagesContext();
        var handler = new GetLanguageProfilesQueryHandler(
            new SqlLanguageRepository(languagesContext), new SqlLanguagesActivityApi(new SqlStudySessionRepository(context)), new FixedTimeProvider(Now));
        database.ResetQueryCount();
        await handler.HandleAsync(new GetLanguageProfilesQuery(UserId));
        return database.QueryCount;
    }

    [Fact]
    public async Task GetLibrarySummaryReturnsNotesAndSessionsPerBook()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        var reading = Book.Create(
            BookId.New(),
            UserId,
            "Dune",
            "Herbert",
            400,
            BookStatus.Planned,
            Now);
        reading.RecordProgress(120, Now);
        var done = Book.Create(
            BookId.New(),
            UserId,
            "Kürk Mantolu Madonna",
            "Sabahattin Ali",
            160,
            BookStatus.Planned,
            Now.AddDays(-5));
        done.RecordProgress(160, Now.AddDays(-5));
        reading.AddNote(
            BookNote.Create(
                BookNoteId.New(),
                reading.Id,
                "Baharat",
                50,
                Now.AddDays(-2)));
        reading.AddNote(
            BookNote.Create(
                BookNoteId.New(),
                reading.Id,
                "Fremen",
                110,
                Now.AddDays(-1)));
        done.AddNote(
            BookNote.Create(
                BookNoteId.New(),
                done.Id,
                "Raif Efendi",
                null,
                Now.AddDays(-6)));
        await using (var seed = database.CreateContext())
        {
            seed.Books.AddRange(
                reading,
                done,
                Book.Create(
                    BookId.New(),
                    "someone-else",
                    "Başkasının",
                    "X",
                    100,
                    BookStatus.Planned,
                    Now));
            seed.StudySessions.AddRange(
                Session(ModuleType.Library, reading.Id.ToString(), 45, startPage: 0, endPage: 120),
                Session(ModuleType.Library, done.Id.ToString(), 90, startPage: 0, endPage: 160));
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        await using var booksContext = database.CreateBooksContext();
        var handler = new GetLibrarySummaryQueryHandler(
            new SqlBookRepository(booksContext),
            new SqlBooksActivityRepository(
                new SqlStudySessionRepository(context),
                new SqlUserTimeZoneProvider(context)));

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
                var book = Book.Create(
                    BookId.New(),
                    UserId,
                    $"Kitap {index}",
                    "Yazar",
                    100,
                    BookStatus.Planned,
                    Now);
                book.AddNote(
                    BookNote.Create(
                        BookNoteId.New(),
                        book.Id,
                        "Not",
                        null,
                        Now));
                seed.Books.Add(book);
            }
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        await using var booksContext = database.CreateBooksContext();
        var handler = new GetLibrarySummaryQueryHandler(
            new SqlBookRepository(booksContext),
            new SqlBooksActivityRepository(
                new SqlStudySessionRepository(context),
                new SqlUserTimeZoneProvider(context)));
        database.ResetQueryCount();
        await handler.HandleAsync(new GetLibrarySummaryQuery(UserId));
        return database.QueryCount;
    }

    private static StudySession Session(ModuleType module, string subjectId, int minutes, int? startPage = null, int? endPage = null) =>
        StudySession.Create(
            Guid.CreateVersion7(),
            UserId,
            module,
            subjectId,
            subjectId,
            minutes,
            Now.AddDays(-1),
            startPage: startPage,
            endPage: endPage);
}

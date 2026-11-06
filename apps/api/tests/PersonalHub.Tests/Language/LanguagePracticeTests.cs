using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Commands.RecordSession;
using PersonalHub.Modules.Languages.Infrastructure.Repositories;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;
using PersonalHub.Tests.TestDoubles;

namespace PersonalHub.Tests.Language;

public sealed class LanguagePracticeTests
{
    private const string UserId = "language-user";
    private static readonly NoOpUnitOfWork UnitOfWork = new();

    [Fact]
    public async Task RecordReturnsIdAndUsesSessionDate()
    {
        var repository = new InMemoryStudySessionRepository();
        var handler = new RecordLanguageSessionCommandHandler(new SqlLanguagesActivityApi(repository), UnitOfWork);
        var yesterday = new DateTimeOffset(2026, 10, 16, 9, 0, 0, TimeSpan.FromHours(3));
        var id = await handler.HandleAsync(new RecordLanguageSessionCommand(UserId, "en", 25, "listening", "podcast", yesterday));
        var session = await repository.GetByIdAsync(new StudySessionId(id), UserId);
        Assert.NotNull(session);
        Assert.Equal(ModuleType.Language, session!.ModuleType);
        Assert.Equal("EN - listening", session.SubjectName);
        Assert.Equal(yesterday.UtcDateTime, session.CreatedAt);
    }

    [Fact]
    public async Task RecordWithoutDateUsesNow()
    {
        var repository = new InMemoryStudySessionRepository();
        var before = DateTime.UtcNow.AddSeconds(-1);
        var id = await new RecordLanguageSessionCommandHandler(new SqlLanguagesActivityApi(repository), UnitOfWork)
            .HandleAsync(new RecordLanguageSessionCommand(UserId, "en", 10, "reading", null));
        Assert.True((await repository.GetByIdAsync(new StudySessionId(id), UserId))!.CreatedAt >= before);
    }

    [Fact]
    public void ValidatorRejectsFutureDate()
    {
        var validator = new RecordLanguageSessionCommandValidator();
        Assert.False(validator.Validate(new RecordLanguageSessionCommand(UserId, "en", 10, "speaking", null, DateTimeOffset.UtcNow.AddDays(3))).IsValid);
        Assert.True(validator.Validate(new RecordLanguageSessionCommand(UserId, "en", 10, "speaking", null, DateTimeOffset.UtcNow.AddDays(-2))).IsValid);
        Assert.True(validator.Validate(new RecordLanguageSessionCommand(UserId, "en", 10, "speaking", null)).IsValid);
    }

    [Fact]
    public async Task LanguageSessionCanBeDeletedForUndo()
    {
        var repository = new InMemoryStudySessionRepository();
        var id = await new RecordLanguageSessionCommandHandler(new SqlLanguagesActivityApi(repository), UnitOfWork)
            .HandleAsync(new RecordLanguageSessionCommand(UserId, "en", 15, "writing", null));
        await new DeleteStudySessionCommandHandler(repository, UnitOfWork).HandleAsync(new DeleteStudySessionCommand(UserId, id));
        Assert.Null(await repository.GetByIdAsync(new StudySessionId(id), UserId));
    }

    [Fact]
    public async Task SportsSessionStillCannotBeDeletedHere()
    {
        var repository = new InMemoryStudySessionRepository();
        var session = StudySession.Create(
            StudySessionId.New(),
            UserId,
            ModuleType.Sports,
            "Koşu",
            "Koşu Seansı",
            30,
            DateTime.UtcNow);
        repository.Add(session);
        await Assert.ThrowsAsync<KeyNotFoundException>(() => new DeleteStudySessionCommandHandler(repository, UnitOfWork).HandleAsync(new DeleteStudySessionCommand(UserId, session.Id.Value)));
        Assert.NotNull(await repository.GetByIdAsync(session.Id, UserId));
    }

    private sealed class NoOpUnitOfWork : IUnitOfWork, ILanguagesUnitOfWork, IStudySessionsUnitOfWork
    {
        public Task SaveChangesAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;

        Task<int> IStudySessionsUnitOfWork.SaveChangesAsync(CancellationToken cancellationToken) => Task.FromResult(0);
    }
}

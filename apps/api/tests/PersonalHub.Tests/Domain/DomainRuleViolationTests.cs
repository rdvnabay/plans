using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Tests.Domain;

public sealed class DomainRuleViolationTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void StartNewReadingCycleRejectsUnfinishedBook()
    {
        var book = Book.Create(Guid.NewGuid(), "user-1", "Dune", "Herbert", null, null, 400, BookStatus.Planned, Now);
        book.RecordProgress(120, Now);

        Assert.Throws<BookDomainRuleViolationException>(() => book.StartNewReadingCycle(Now));
        Assert.Equal(1, book.ReadingCycleNumber);
    }

    [Fact]
    public void ExamSubjectRejectsDuplicateTopicId()
    {
        var subject = ExamSubject.Create("tyt_math", ExamType.Tyt, "Matematik", "calc");
        subject.AddTopic("math_numbers", "Sayılar", 1);

        Assert.Throws<DuplicateEntityException>(() => subject.AddTopic("math_numbers", "Sayılar 2", 2));
    }

    [Fact]
    public void TechPhaseRejectsDuplicateTopicId()
    {
        var phase = new TechPhase { Id = "phase_1", Title = "Temeller", Order = 1 };
        phase.AddTopic(new TechTopic { Id = "git", Title = "Git", Order = 1 });

        Assert.Throws<TechDomainRuleViolationException>(() => phase.AddTopic(new TechTopic { Id = "git", Title = "Git tekrar", Order = 2 }));
    }
}

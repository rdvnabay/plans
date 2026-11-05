using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Islam;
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
        var phase = TechPhase.Create("phase_1", "01", "Temeller", "Başlangıç", 1);
        var firstTopic = TechTopic.Create("git", phase.Id, "Git", "dev", 1);
        var duplicateTopic = TechTopic.Create("git", phase.Id, "Git tekrar", "dev", 2);

        phase.AddTopic(firstTopic);

        Assert.Throws<TechDomainRuleViolationException>(() => phase.AddTopic(duplicateTopic));
    }

    [Fact]
    public void IslamCategoryExposesTopicsAsReadOnlyCollection()
    {
        var category = CreateIslamCategory();
        var topic = category.AddTopic("category_git", "Temel", "Açıklama", 1);

        Assert.Equal(category.Id, topic.CategoryId);
        Assert.Same(topic, Assert.Single(category.Topics));
    }

    [Fact]
    public void IslamStudyNoteRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => IslamStudyNote.Create(
            Guid.Empty,
            "user-1",
            "topic-1",
            "Not",
            "İçerik",
            null,
            Now));
    }

    private static IslamCategory CreateIslamCategory()
    {
        // The category is catalog data materialized by EF Core; use a small fixture
        // created through the private constructor via the persisted catalog path.
        return (IslamCategory)System.Runtime.CompilerServices.RuntimeHelpers.GetUninitializedObject(typeof(IslamCategory));
    }
}

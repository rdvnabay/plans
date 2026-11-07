using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.Health;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.Language;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Tests.Domain;

public sealed class DomainRuleViolationTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void StartNewReadingCycleRejectsUnfinishedBook()
    {
        var book = Book.Create(
            BookId.New(),
            "user-1",
            "Dune",
            "Herbert",
            400,
            BookStatus.Planned,
            Now);
        book.RecordProgress(120, Now);

        Assert.Throws<BookDomainRuleViolationException>(() => book.StartNewReadingCycle(Now));
        Assert.Equal(1, book.ReadingCycleNumber);
    }

    [Fact]
    public void ExamSubjectRejectsDuplicateTopicId()
    {
        var subjectId = ExamSubjectId.New();
        var topicId = ExamTopicId.New();
        var subject = ExamSubject.Create(subjectId, ExamType.Tyt, "Matematik", "calc");
        subject.AddTopic(topicId, "Sayılar", 1);

        Assert.Throws<DuplicateExamTopicException>(() => subject.AddTopic(topicId, "Sayılar 2", 2));
    }

    [Fact]
    public void TechPhaseRejectsDuplicateTopicId()
    {
        var phase = TechPhase.Create(TechPhaseId.New(), "01", "Temeller", "Başlangıç", 1);
        var topicId = TechTopicId.New();
        var firstTopic = TechTopic.Create(topicId, phase.Id, "Git", "dev", 1);
        var duplicateTopic = TechTopic.Create(topicId, phase.Id, "Git tekrar", "dev", 2);

        phase.AddTopic(firstTopic);

        Assert.Throws<TechDomainRuleViolationException>(() => phase.AddTopic(duplicateTopic));
    }

    [Fact]
    public void TechPhaseExposesTopicsAsReadOnlyCollection()
    {
        var phase = TechPhase.Create(TechPhaseId.New(), "01", "Temeller", "Başlangıç", 1);
        phase.AddTopic(TechTopic.Create(TechTopicId.New(), phase.Id, "Git", "dev", 1));

        var topics = Assert.IsAssignableFrom<IList<TechTopic>>(phase.Topics);

        Assert.Throws<NotSupportedException>(() => topics.Add(
            TechTopic.Create(TechTopicId.New(), phase.Id, ".NET", "dev", 2)));
        Assert.Single(phase.Topics);
    }

    [Fact]
    public void TechTopicExposesResourcesAsReadOnlyCollection()
    {
        var topic = TechTopic.Create(TechTopicId.New(), TechPhaseId.New(), "Git", "dev", 1);
        topic.AddResource(TechResource.Create(
            TechResourceId.New(),
            topic.Id,
            "Pro Git",
            "https://git-scm.com/book",
            ResourceType.Book,
            Now));

        var resources = Assert.IsAssignableFrom<IList<TechResource>>(topic.Resources);

        Assert.Throws<NotSupportedException>(() => resources.Add(
            TechResource.Create(
                TechResourceId.New(),
                topic.Id,
                "Git documentation",
                "https://git-scm.com/docs",
                ResourceType.Article,
                Now)));
        Assert.Single(topic.Resources);
    }

    [Fact]
    public void IslamCategoryExposesTopicsAsReadOnlyCollection()
    {
        var category = IslamCategory.Create(IslamCategoryId.New(), "Namaz", "mosque", "green");
        category.AddTopic(IslamTopicId.New(), "Namaz", "Namaz konusu", 1);

        var topics = Assert.IsAssignableFrom<IList<IslamTopic>>(category.Topics);

        Assert.Throws<NotSupportedException>(() => topics.Add(
            IslamTopic.Create(IslamTopicId.New(), category.Id, "Oruç", "Oruç konusu", 2)));
        Assert.Single(category.Topics);
    }

    [Fact]
    public void IslamStudyNoteRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => IslamStudyNote.Create(
            new IslamStudyNoteId(Guid.Empty),
            "user-1",
            IslamTopicId.New(),
            "Not",
            "İçerik",
            null,
            Now));
    }

    [Fact]
    public void GoalRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => Goal.Create(
            new GoalId(Guid.Empty),
            "user-1",
            "sports",
            "Spor",
            "Haftalık hedef",
            GoalPeriods.Weekly,
            300,
            Now));
    }

    [Fact]
    public void GoalUpdateRejectsNonPositiveTarget()
    {
        var goal = Goal.Create(
            GoalId.New(),
            "user-1",
            "sports",
            "Spor",
            "Haftalık hedef",
            GoalPeriods.Weekly,
            300,
            Now);

        Assert.Throws<ArgumentOutOfRangeException>(() =>
            goal.Update("Yeni hedef", GoalPeriods.Weekly, 0));

        Assert.Equal(300, goal.TargetMinutes);
    }

    [Fact]
    public void PrayerTrackingDayRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => PrayerTrackingDay.Create(
            new PrayerTrackingDayId(Guid.Empty),
            "user-1",
            new DateOnly(2026, 11, 5),
            Now));
    }

    [Fact]
    public void QuranReadingProgressDayRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => QuranReadingProgressDay.Create(
            new QuranReadingProgressDayId(Guid.Empty),
            "user-1",
            1,
            new DateOnly(2026, 11, 5),
            0,
            10));
    }

    [Fact]
    public void QuranJuzCompletionRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => QuranJuzCompletion.Create(
            new QuranJuzCompletionId(Guid.Empty),
            "user-1",
            1,
            1,
            new DateOnly(2026, 11, 5)));
    }

    [Fact]
    public void TechTopicProgressRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => TechTopicProgress.Create(
            new TechTopicProgressId(Guid.Empty),
            "user-1",
            TechTopicId.New(),
            TechTopicStatus.Learning,
            Now));
    }

    [Fact]
    public void TechResourceProgressRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => TechResourceProgress.Create(
            new TechResourceProgressId(Guid.Empty),
            "user-1",
            TechResourceId.New(),
            Now));
    }

    [Fact]
    public void TechPortfolioProjectExposesTechStackAsReadOnlyCollection()
    {
        var project = TechPortfolioProject.Create(
            TechPortfolioProjectId.New(),
            "user-1",
            "PersonalHub",
            "Portfolio project",
            "https://github.com/user/PersonalHub",
            null,
            ["C#", ".NET"],
            Now);

        var techStack = Assert.IsAssignableFrom<IList<string>>(project.TechStack);

        Assert.Throws<NotSupportedException>(() => techStack.Add("SQL"));
        Assert.Equal(["C#", ".NET"], project.TechStack);
    }

    [Fact]
    public void TechResourceRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => TechResource.Create(
            new TechResourceId(Guid.Empty),
            TechTopicId.New(),
            "Resource",
            "https://example.com/resource",
            ResourceType.Article,
            Now));
    }

    [Fact]
    public void DailyStepCountRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => DailyStepCount.Record(
            new DailyStepCountId(Guid.Empty),
            "user-1",
            new DateOnly(2026, 11, 5),
            5000));
    }

    [Fact]
    public void HealthSettingsRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => HealthSettings.Create(
            new HealthSettingsId(Guid.Empty),
            "user-1",
            HealthSettings.DefaultStepGoal));
    }

    [Fact]
    public void WeightMeasurementRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => WeightMeasurement.Record(
            new WeightMeasurementId(Guid.Empty),
            "user-1",
            Now,
            75,
            null));
    }

    [Fact]
    public void MockExamRequiresCallerSuppliedIdentity()
    {
        var mockExamId = MockExamId.New();
        var result = MockExamResult.Create(
            MockExamResultId.New(),
            mockExamId,
            ExamSubjectId.New(),
            "Matematik",
            null,
            null,
            10,
            2,
            8,
            30,
            null,
            ExamType.Tyt);

        Assert.Throws<DomainRuleViolationException>(() => MockExam.Create(
            new MockExamId(Guid.Empty),
            "user-1",
            ExamType.Tyt,
            MockExamScope.FullExam,
            "TYT Denemesi",
            Now,
            120,
            null,
            null,
            null,
            [result],
            Now));
    }

    [Fact]
    public void MockExamResultRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<DomainRuleViolationException>(() => MockExamResult.Create(
            new MockExamResultId(Guid.Empty),
            MockExamId.New(),
            ExamSubjectId.New(),
            "Matematik",
            null,
            null,
            10,
            2,
            8,
            30,
            null,
            ExamType.Tyt));
    }

    [Fact]
    public void VocabularyCardRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => VocabularyCard.Create(
            new VocabularyCardId(Guid.Empty),
            "user-1",
            "de",
            "Haus",
            "ev",
            null,
            null,
            Now));
    }
}

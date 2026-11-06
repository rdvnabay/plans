using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.Health;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.Language;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Infrastructure.Data;

public class PersonalHubDbContext : IdentityDbContext<PersonalHubUser, IdentityRole<Guid>, Guid>
{
    /// <summary>Name under <c>ConnectionStrings</c> in configuration.</summary>
    public const string ConnectionStringName = "DefaultConnection";

    private readonly IEnumerable<IModuleModelConfiguration> _moduleConfigurations;

    public PersonalHubDbContext(
        DbContextOptions<PersonalHubDbContext> options,
        IEnumerable<IModuleModelConfiguration>? moduleConfigurations = null)
        : base(options)
    {
        _moduleConfigurations = moduleConfigurations ?? [];
    }

    public DbSet<StudySession> StudySessions => Set<StudySession>();
    internal DbSet<Goal> Goals => Set<Goal>();
    internal DbSet<Book> Books => Set<Book>();
    public DbSet<ExamSubject> ExamSubjects => Set<ExamSubject>();
    public DbSet<ExamTopic> ExamTopics => Set<ExamTopic>();
    public DbSet<SportSession> SportSessions => Set<SportSession>();
    public DbSet<PersonalRecord> PersonalRecords => Set<PersonalRecord>();
    internal DbSet<LanguageProfile> LanguageProfiles => Set<LanguageProfile>();
    internal DbSet<VocabularyCard> VocabularyCards => Set<VocabularyCard>();
    public DbSet<IslamCategory> IslamCategories => Set<IslamCategory>();
    public DbSet<IslamTopic> IslamTopics => Set<IslamTopic>();
    public DbSet<IslamStudyNote> IslamStudyNotes => Set<IslamStudyNote>();
    public DbSet<PrayerTrackingDay> PrayerTrackingDays => Set<PrayerTrackingDay>();
    public DbSet<QuranJuzCompletion> QuranJuzCompletions => Set<QuranJuzCompletion>();
    public DbSet<QuranReadingProgressDay> QuranReadingProgressDays => Set<QuranReadingProgressDay>();
    public DbSet<TechPhase> TechPhases => Set<TechPhase>();
    public DbSet<TechTopic> TechTopics => Set<TechTopic>();
    public DbSet<TechResource> TechResources => Set<TechResource>();
    public DbSet<TechTopicProgress> TechTopicProgress => Set<TechTopicProgress>();
    public DbSet<TechResourceProgress> TechResourceProgress => Set<TechResourceProgress>();
    public DbSet<TechPortfolioProject> TechPortfolioProjects => Set<TechPortfolioProject>();
    public DbSet<DailyTimelineDay> DailyTimelineDays => Set<DailyTimelineDay>();
    public DbSet<DailyTimelineActivity> DailyTimelineActivities => Set<DailyTimelineActivity>();
    public DbSet<RecurringPlan> RecurringPlans => Set<RecurringPlan>();
    public DbSet<MockExam> MockExams => Set<MockExam>();
    public DbSet<MockExamResult> MockExamResults => Set<MockExamResult>();
    public DbSet<DailyStepCount> DailyStepCounts => Set<DailyStepCount>();
    public DbSet<WeightMeasurement> WeightMeasurements => Set<WeightMeasurement>();
    public DbSet<HealthSettings> HealthSettings => Set<HealthSettings>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        foreach (var moduleConfiguration in _moduleConfigurations)
        {
            moduleConfiguration.ConfigureConventions(configurationBuilder);
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(PersonalHubDbContext).Assembly);

        foreach (var moduleConfiguration in _moduleConfigurations)
        {
            moduleConfiguration.Configure(modelBuilder);
        }

        modelBuilder.Entity<PersonalHubUser>(entity =>
        {
            entity.ToTable("Users");
            entity.Property(user => user.TimeZoneId).HasMaxLength(100).HasDefaultValue(PersonalHubTime.DefaultTimeZoneId);
            entity.Property(user => user.ExamType).HasMaxLength(10).HasDefaultValue(ExamTypeKeys.Tyt);
            entity.Property(user => user.ExamTargetNet).HasPrecision(6, 2);
            entity.Property(user => user.EnabledModuleKeysJson).HasColumnType("nvarchar(max)");
            entity.Property(user => user.SportsPreferencesJson).HasColumnType("nvarchar(max)");
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("RefreshTokens"); entity.HasKey(x => x.Id);
            entity.Property(x => x.TokenHash).HasMaxLength(32).IsFixedLength().IsRequired();
            entity.Property(x => x.RevokedReason).HasMaxLength(40);
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.FamilyId);
            entity.HasIndex(x => new { x.UserId, x.ExpiresAt });
            entity.HasOne<PersonalHubUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });


    }
}

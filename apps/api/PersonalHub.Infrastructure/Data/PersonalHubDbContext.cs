using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Budget;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.Exams;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.Health;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.Language;
using PersonalHub.Domain.RecurringPlans;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data.Identity;

namespace PersonalHub.Infrastructure.Data;

public class PersonalHubDbContext : IdentityDbContext<PersonalHubUser, IdentityRole<Guid>, Guid>
{
    /// <summary>Name under <c>ConnectionStrings</c> in configuration.</summary>
    public const string ConnectionStringName = "DefaultConnection";

    public PersonalHubDbContext(DbContextOptions<PersonalHubDbContext> options)
        : base(options)
    {
    }

    public DbSet<StudySession> StudySessions => Set<StudySession>();
    public DbSet<Goal> Goals => Set<Goal>();
    public DbSet<Book> Books => Set<Book>();
    public DbSet<BookNote> BookNotes => Set<BookNote>();
    public DbSet<ExamSubject> ExamSubjects => Set<ExamSubject>();
    public DbSet<ExamTopic> ExamTopics => Set<ExamTopic>();
    public DbSet<SportSession> SportSessions => Set<SportSession>();
    public DbSet<PersonalRecord> PersonalRecords => Set<PersonalRecord>();
    public DbSet<LanguageProfile> LanguageProfiles => Set<LanguageProfile>();
    public DbSet<VocabularyCard> VocabularyCards => Set<VocabularyCard>();
    public DbSet<IslamCategory> IslamCategories => Set<IslamCategory>();
    public DbSet<IslamTopic> IslamTopics => Set<IslamTopic>();
    public DbSet<IslamStudyNote> IslamStudyNotes => Set<IslamStudyNote>();
    public DbSet<PrayerTrackingDay> PrayerTrackingDays => Set<PrayerTrackingDay>();
    public DbSet<QuranJuzCompletion> QuranJuzCompletions => Set<QuranJuzCompletion>();
    public DbSet<QuranReadingProgressDay> QuranReadingProgressDays => Set<QuranReadingProgressDay>();
    public DbSet<BudgetEntry> BudgetEntries => Set<BudgetEntry>();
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

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(PersonalHubDbContext).Assembly);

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

        modelBuilder.Entity<DailyTimelineDay>(entity =>
        {
            entity.ToTable("DailyTimelineDays");
            entity.HasKey(day => day.Id);
            entity.Property(day => day.UserId).HasMaxLength(100).IsRequired();
            entity.Property(day => day.Date).HasColumnType("date");
            entity.Property(day => day.WakeTime).HasColumnType("time");
            entity.Property(day => day.SleepTime).HasColumnType("time");
            entity.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
            entity.PrimitiveCollection(day => day.HandledRecurringPlanIds);
            entity.Property(day => day.Version).IsConcurrencyToken();
            entity.Property(day => day.Note).HasMaxLength(DailyTimelineDay.MaxNoteLength);
            entity.HasMany(day => day.Activities)
                .WithOne()
                .HasForeignKey(activity => activity.DayId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DailyTimelineActivity>(entity =>
        {
            entity.ToTable("DailyTimelineActivities");
            entity.HasKey(activity => activity.Id);
            // Kimliği istemci üretir; EF var olan güne eklenen yeni etkinliği "değişmiş" sanıp UPDATE etmesin.
            entity.Property(activity => activity.Id).ValueGeneratedNever();
            entity.Property(activity => activity.Title).HasMaxLength(120).IsRequired();
            entity.Property(activity => activity.Type).HasConversion<string>().HasMaxLength(20);
            entity.Property(activity => activity.Start).HasColumnType("time");
            entity.Property(activity => activity.End).HasColumnType("time");
            entity.Property(activity => activity.Note).HasMaxLength(180);
            entity.Property(activity => activity.LinkedBookTitle).HasMaxLength(250);
            entity.Property(activity => activity.SourceRecordId).HasMaxLength(150);
            entity.Property(activity => activity.SourceModuleKey).HasMaxLength(50);
            entity.Property(activity => activity.SourceLabel).HasMaxLength(250);
            entity.Property(activity => activity.ExamType).HasMaxLength(20);
            entity.Property(activity => activity.Category).HasMaxLength(60);
            entity.Property(activity => activity.TargetUnit).HasConversion<string>().HasMaxLength(20);
            entity.Property(activity => activity.Status).HasConversion<string>().HasMaxLength(20);
            entity.HasIndex(activity => activity.RecurringPlanId);
            entity.Ignore(activity => activity.Content);
        });

        modelBuilder.Entity<RecurringPlan>(entity =>
        {
            entity.ToTable("RecurringPlans");
            entity.HasKey(plan => plan.Id);
            entity.Property(plan => plan.Id).ValueGeneratedNever();
            entity.Property(plan => plan.UserId).HasMaxLength(100).IsRequired();
            entity.Property(plan => plan.Title).HasMaxLength(120).IsRequired();
            entity.Property(plan => plan.Type).HasConversion<string>().HasMaxLength(20);
            entity.Property(plan => plan.Start).HasColumnType("time");
            entity.Property(plan => plan.End).HasColumnType("time");
            entity.Property(plan => plan.Note).HasMaxLength(180);
            entity.Property(plan => plan.LinkedBookTitle).HasMaxLength(250);
            entity.Property(plan => plan.SourceRecordId).HasMaxLength(150);
            entity.Property(plan => plan.SourceModuleKey).HasMaxLength(50);
            entity.Property(plan => plan.SourceLabel).HasMaxLength(250);
            entity.Property(plan => plan.ExamType).HasMaxLength(20);
            entity.Property(plan => plan.Category).HasMaxLength(60);
            entity.Property(plan => plan.TargetUnit).HasConversion<string>().HasMaxLength(20);
            entity.Property(plan => plan.StartDate).HasColumnType("date");
            entity.Property(plan => plan.EndDate).HasColumnType("date");
            entity.Ignore(plan => plan.Content);
            entity.Ignore(plan => plan.Weekdays);
            entity.HasIndex(plan => new { plan.UserId, plan.StartDate, plan.EndDate });
        });
    }
}

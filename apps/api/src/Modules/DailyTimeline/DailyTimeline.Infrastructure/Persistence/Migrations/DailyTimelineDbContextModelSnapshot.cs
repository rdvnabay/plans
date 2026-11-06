using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0051

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Migrations;

[DbContext(typeof(DailyTimelineDbContext))]
internal sealed partial class DailyTimelineDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
#pragma warning disable 612, 618
        modelBuilder
            .HasDefaultSchema("daily_timeline")
            .HasAnnotation("ProductVersion", "10.0.13")
            .HasAnnotation("Relational:MaxIdentifierLength", 128);

        SqlServerModelBuilderExtensions.UseIdentityColumns(modelBuilder);

        modelBuilder.Entity("PersonalHub.Domain.DailyTimeline.DailyTimelineActivity", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<string>("Category")
                    .HasMaxLength(60)
                    .HasColumnType("nvarchar(60)");

                b.Property<Guid>("DayId")
                    .HasColumnType("uniqueidentifier");

                b.Property<TimeOnly?>("End")
                    .HasColumnType("time");

                b.Property<string>("ExamType")
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.Property<Guid?>("LinkedBookId")
                    .HasColumnType("uniqueidentifier");

                b.Property<string>("LinkedBookTitle")
                    .HasMaxLength(250)
                    .HasColumnType("nvarchar(250)");

                b.Property<string>("Note")
                    .HasMaxLength(180)
                    .HasColumnType("nvarchar(180)");

                b.Property<int?>("PagesRead")
                    .HasColumnType("int");

                b.Property<Guid?>("RecurringPlanId")
                    .HasColumnType("uniqueidentifier");

                b.Property<string>("SourceLabel")
                    .HasMaxLength(250)
                    .HasColumnType("nvarchar(250)");

                b.Property<string>("SourceModuleKey")
                    .HasMaxLength(50)
                    .HasColumnType("nvarchar(50)");

                b.Property<string>("SourceRecordId")
                    .HasMaxLength(150)
                    .HasColumnType("nvarchar(150)");

                b.Property<TimeOnly?>("Start")
                    .HasColumnType("time");

                b.Property<string>("Status")
                    .IsRequired()
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.Property<string>("TargetUnit")
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.Property<int?>("TargetValue")
                    .HasColumnType("int");

                b.Property<string>("Title")
                    .IsRequired()
                    .HasMaxLength(120)
                    .HasColumnType("nvarchar(120)");

                b.Property<string>("Type")
                    .IsRequired()
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.HasKey("Id");

                b.HasIndex("DayId");

                b.HasIndex("RecurringPlanId");

                b.ToTable("DailyTimelineActivities", "daily_timeline");
            });

        modelBuilder.Entity("PersonalHub.Domain.DailyTimeline.DailyTimelineDay", b =>
            {
                b.Property<Guid>("Id")
                    .ValueGeneratedOnAdd()
                    .HasColumnType("uniqueidentifier");

                b.Property<DateTime?>("ClosedAt")
                    .HasColumnType("datetime2");

                b.Property<DateOnly>("Date")
                    .HasColumnType("date");

                b.PrimitiveCollection<string>("HandledRecurringPlanIds")
                    .IsRequired()
                    .HasColumnType("nvarchar(max)");

                b.Property<int?>("Mood")
                    .HasColumnType("int");

                b.Property<string>("Note")
                    .HasMaxLength(500)
                    .HasColumnType("nvarchar(500)");

                b.Property<TimeOnly>("SleepTime")
                    .HasColumnType("time");

                b.Property<DateTime?>("StartedAt")
                    .HasColumnType("datetime2");

                b.Property<DateTime>("UpdatedAt")
                    .HasColumnType("datetime2");

                b.Property<string>("UserId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<int>("Version")
                    .IsConcurrencyToken()
                    .HasColumnType("int");

                b.Property<TimeOnly>("WakeTime")
                    .HasColumnType("time");

                b.HasKey("Id");

                b.HasIndex("UserId", "Date")
                    .IsUnique();

                b.ToTable("DailyTimelineDays", "daily_timeline");
            });

        modelBuilder.Entity("PersonalHub.Domain.DailyTimeline.DailyTimelineActivity", b =>
            {
                b.HasOne("PersonalHub.Domain.DailyTimeline.DailyTimelineDay", null)
                    .WithMany("Activities")
                    .HasForeignKey("DayId")
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();
            });

        modelBuilder.Entity("PersonalHub.Domain.DailyTimeline.DailyTimelineDay", b =>
            {
                b.Navigation("Activities");
            });
#pragma warning restore 612, 618
    }
}

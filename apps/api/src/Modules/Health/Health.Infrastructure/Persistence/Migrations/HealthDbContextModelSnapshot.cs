using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Health.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0051

namespace PersonalHub.Modules.Health.Infrastructure.Persistence.Migrations;

[DbContext(typeof(HealthDbContext))]
internal sealed partial class HealthDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
#pragma warning disable 612, 618
        modelBuilder
            .HasDefaultSchema("health")
            .HasAnnotation("ProductVersion", "10.0.13")
            .HasAnnotation("Relational:MaxIdentifierLength", 128);

        SqlServerModelBuilderExtensions.UseIdentityColumns(modelBuilder);

        modelBuilder.Entity("PersonalHub.Domain.Health.DailyStepCount", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<DateOnly>("Date")
                    .HasColumnType("date");

                b.Property<int>("Steps")
                    .HasColumnType("int");

                b.Property<string>("UserId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.HasKey("Id");

                b.HasIndex("UserId", "Date")
                    .IsUnique();

                b.ToTable("DailyStepCounts", "health");
            });

        modelBuilder.Entity("PersonalHub.Domain.Health.HealthSettings", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<int>("StepGoal")
                    .ValueGeneratedOnAdd()
                    .HasColumnType("int")
                    .HasDefaultValue(8000);

                b.Property<string>("UserId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.HasKey("Id");

                b.HasIndex("UserId")
                    .IsUnique();

                b.ToTable("HealthSettings", "health");
            });

        modelBuilder.Entity("PersonalHub.Domain.Health.WeightMeasurement", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<DateTime>("MeasuredAt")
                    .HasColumnType("datetime2");

                b.Property<string>("Note")
                    .HasMaxLength(240)
                    .HasColumnType("nvarchar(240)");

                b.Property<string>("UserId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<decimal>("WeightKg")
                    .HasPrecision(5, 2)
                    .HasColumnType("decimal(5,2)");

                b.HasKey("Id");

                b.HasIndex("UserId", "MeasuredAt");

                b.ToTable("WeightMeasurements", "health");
            });
#pragma warning restore 612, 618
    }
}

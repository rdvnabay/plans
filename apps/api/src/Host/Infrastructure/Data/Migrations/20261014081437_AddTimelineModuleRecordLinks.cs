using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    public partial class AddTimelineModuleRecordLinks : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(name: "SourceRecordId", table: "DailyTimelineActivities", type: "nvarchar(150)", maxLength: 150, nullable: true);
            migrationBuilder.AddColumn<string>(name: "SourceModuleKey", table: "DailyTimelineActivities", type: "nvarchar(50)", maxLength: 50, nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "SourceRecordId", table: "DailyTimelineActivities");
            migrationBuilder.DropColumn(name: "SourceModuleKey", table: "DailyTimelineActivities");
        }
    }
}

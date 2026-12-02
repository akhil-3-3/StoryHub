namespace StoryHub.Domain.Entities
{
    public class Reports
    {
        public int ReportId { get; set; }
        public int ReporterId { get; set; }
        public int ReportedId { get; set; }
        public string Report {  get; set; } = string.Empty;
    }
}

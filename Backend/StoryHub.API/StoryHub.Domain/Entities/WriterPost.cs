namespace StoryHub.Domain.Entities
{
    public class WriterPost
    {
        public int StoryId { get; set; }
        public int UserId { get; set; }
        public int StoryTypeId { get; set; }
        public string StoryTitle { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string StoryOneLine { get; set; } = string.Empty;
        public string StorySummary {  get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}

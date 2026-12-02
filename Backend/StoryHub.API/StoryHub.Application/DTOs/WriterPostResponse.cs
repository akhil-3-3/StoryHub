namespace StoryHub.Application.DTOs
{
    public class WriterPostResponse
    {
        public int StoryId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int StoryTypeId { get; set; }
        public string StoryTypeName { get; set; } = string.Empty;
        public string StoryTitle { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public string StoryOneLine { get; set; } = string.Empty;
        public string StorySummary { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<string> Genres { get; set; } = new();
    }
}
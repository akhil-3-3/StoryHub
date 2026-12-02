namespace StoryHub.Application.DTOs
{
    public class CreateWriterPostRequest
    {
        public int StoryTypeId { get; set; }
        public string StoryTitle { get; set; } = string.Empty;
        public string? StoryThumbnailUrl {  get; set; }
        public string StoryOneLine { get; set; } = string.Empty;
        public string StorySummary {  get; set; } = string.Empty;
        public List<int> GenreIds { get; set; } = new();
    }
}

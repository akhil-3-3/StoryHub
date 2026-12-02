namespace StoryHub.Application.DTOs
{
    public class FeedPostResponse
    {
        public string PostType { get; set; } = string.Empty;

        public int PostId { get; set; }

        public int UserId { get; set; }

        public string UserName { get; set; } = string.Empty;

        public string? ProfileImgUrl { get; set; }

        public int StoryTypeId { get; set; }

        public string StoryTypeName { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string? StoryTitle { get; set; }

        public string? StoryOneLine { get; set; }

        public string? ThumbnailUrl { get; set; }

        public decimal? Budget { get; set; }

        public List<string> Genres { get; set; } = new();

        public DateTime CreatedAt { get; set; }
    }
}
namespace StoryHub.Application.DTOs
{
    public class CommentResponse
    {
        public int CommentId { get; set; }
        public int StoryId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string? ProfileImgUrl { get; set; }
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt  { get; set; }

    }
}

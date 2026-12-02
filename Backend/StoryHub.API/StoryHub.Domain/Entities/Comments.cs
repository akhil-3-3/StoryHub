namespace StoryHub.Domain.Entities
{
    public class Comments
    {
        public int CommentId { get; set; }
        public int StoryId { get; set; }
        public int UserId { get; set; }
        public string Comment {  get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

    }
}

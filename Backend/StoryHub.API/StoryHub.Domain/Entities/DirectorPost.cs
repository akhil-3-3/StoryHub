namespace StoryHub.Domain.Entities
{
    public class DirectorPost
    {
        public int DirectorPostId { get; set; }
        public int UserId { get; set; }
        public int StoryTypeId { get; set; }
        public string? Description { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}

namespace StoryHub.Domain.Entities
{
    public class ProducerPost
    {
        public int ProducerPostId { get; set; }
        public int UserId { get; set; }
        public int StoryTypeId { get; set; }
        public string? Budget { get; set; }
        public string? Description { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; } 
    }
}

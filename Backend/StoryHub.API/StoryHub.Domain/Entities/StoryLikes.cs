namespace StoryHub.Domain.Entities
{
    public class StoryLikes
    {
        public int StoryId { get; set; }
        public int userId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

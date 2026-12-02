namespace StoryHub.Domain.Entities
{
    public class Follow
    {
        public int FollowingId { get; set; }
        public int FollowerId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

namespace StoryHub.Application.DTOs
{
    public interface IFeedRepository
    {
        Task<IEnumerable<FeedPostResponse>> GetFeedAsync(int userid);
    }
}

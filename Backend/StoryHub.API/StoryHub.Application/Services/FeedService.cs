using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Application.Services
{
    public class FeedService
    {
        private readonly IFeedRepository _feedRepository;

        public FeedService(
            IFeedRepository feedRepository)
        {
            _feedRepository = feedRepository;
        }

        public async Task<IEnumerable<FeedPostResponse>> GetFeedAsync(
            int userId)
        {
            return await _feedRepository.GetFeedAsync(userId);
        }
    }
}
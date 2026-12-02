using StoryHub.Application.DTOs;
using StoryHub.Domain.Entities;

namespace StoryHub.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByUserNameAsync(string userName);
        Task<User?> GetByIdAsync(int userId);
        Task<int> CreateAsync(User user);
        Task<bool> UpdateProfileAsync(int userId, UpdateProfileRequest request);
        Task<bool> UpdateProfileImageAsync(int userId, string profileImgUrl);
        Task<int> AddUrlAsync(int userId, AddUrlRequest request);
        Task<IEnumerable<string>> GetUrlAsync(int userId);
        Task<bool> DeleteUrlAsync(int userId, int urlId);
        Task<bool> FollowAsync(int followerId, int followingId);
        Task<bool> UnfollowAsync(int follwerId, int followingId);
        Task<IEnumerable<FollowResponse>> GetFollowersAsync(int userId);
        Task<IEnumerable<FollowResponse>> GetFollowingAsync(int userId);

        Task<int> GetFollowerCountAsync(int userId);
        Task<int> GetFollowingCountAsync(int userId);
        Task<bool> IsFollowingAsync(int followerId, int followingId);
    }
}

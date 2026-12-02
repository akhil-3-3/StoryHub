using StoryHub.Application.DTOs;

namespace StoryHub.Application.Interfaces
{
    public interface IDirectorPostRepository
    {
        Task<int> CreateDirectorPostAsync(
            int userId,
            CreateDirectorPostRequest request);

        Task<IEnumerable<DirectorPostResponse>>
            GetAllDirectorPostsAsync();

        Task<DirectorPostResponse?>
            GetDirectorPostByIdAsync(
                int directorPostId);

        Task<IEnumerable<DirectorPostResponse>>
            GetDirectorPostsByUserAsync(
                int userId);

        Task<bool> UpdateDirectorPostAsync(
            int directorPostId,
            int userId,
            CreateDirectorPostRequest request);

        Task<bool> DeleteDirectorPostAsync(
            int directorPostId,
            int userId);
    }
}
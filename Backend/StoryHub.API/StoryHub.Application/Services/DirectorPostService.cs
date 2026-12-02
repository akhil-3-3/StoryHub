using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Application.Services
{
    public class DirectorPostService
    {
        private readonly IDirectorPostRepository _directorPostRepository;

        public DirectorPostService(
            IDirectorPostRepository directorPostRepository)
        {
            _directorPostRepository = directorPostRepository;
        }

        public async Task<int> CreateDirectorPostAsync(
            int userId,
            CreateDirectorPostRequest request)
        {
            ValidateRequest(request);

            return await _directorPostRepository
                .CreateDirectorPostAsync(
                    userId,
                    request);
        }

        public async Task<IEnumerable<DirectorPostResponse>>
            GetAllDirectorPostsAsync()
        {
            return await _directorPostRepository
                .GetAllDirectorPostsAsync();
        }

        public async Task<DirectorPostResponse?>
            GetDirectorPostByIdAsync(
                int directorPostId)
        {
            return await _directorPostRepository
                .GetDirectorPostByIdAsync(
                    directorPostId);
        }

        public async Task<IEnumerable<DirectorPostResponse>>
            GetDirectorPostsByUserAsync(
                int userId)
        {
            return await _directorPostRepository
                .GetDirectorPostsByUserAsync(
                    userId);
        }

        public async Task<bool> UpdateDirectorPostAsync(
            int directorPostId,
            int userId,
            CreateDirectorPostRequest request)
        {
            ValidateRequest(request);

            return await _directorPostRepository
                .UpdateDirectorPostAsync(
                    directorPostId,
                    userId,
                    request);
        }

        public async Task<bool> DeleteDirectorPostAsync(
            int directorPostId,
            int userId)
        {
            return await _directorPostRepository
                .DeleteDirectorPostAsync(
                    directorPostId,
                    userId);
        }

        private void ValidateRequest(
            CreateDirectorPostRequest request)
        {
            if (request.StoryTypeId <= 0)
            {
                throw new ArgumentException(
                    "Please select a story type.");
            }

            if (string.IsNullOrWhiteSpace(request.Description))
            {
                throw new ArgumentException(
                    "Description is required.");
            }

            if (request.GenreIds == null ||
                request.GenreIds.Count == 0)
            {
                throw new ArgumentException(
                    "Please select at least one genre.");
            }
        }
    }
}
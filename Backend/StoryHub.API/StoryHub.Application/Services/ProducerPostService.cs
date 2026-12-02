using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Application.Services
{
    public class ProducerPostService
    {
        private readonly IProducerPostRepository _producerPostRepository;

        public ProducerPostService(
            IProducerPostRepository producerPostRepository)
        {
            _producerPostRepository = producerPostRepository;
        }

        public async Task<int> CreateProducerPostAsync(
            int userId,
            CreateProducerPostRequest request)
        {
            ValidateRequest(request);

            return await _producerPostRepository
                .CreateProducerPostAsync(
                    userId,
                    request);
        }

        public async Task<IEnumerable<ProducerPostResponse>>
            GetAllProducerPostsAsync()
        {
            return await _producerPostRepository
                .GetAllProducerPostsAsync();
        }

        public async Task<ProducerPostResponse?>
            GetProducerPostByIdAsync(
                int producerPostId)
        {
            return await _producerPostRepository
                .GetProducerPostByIdAsync(
                    producerPostId);
        }

        public async Task<bool> UpdateProducerPostAsync(
            int producerPostId,
            int userId,
            CreateProducerPostRequest request)
        {
            ValidateRequest(request);

            return await _producerPostRepository
                .UpdateProducerPostAsync(
                    producerPostId,
                    userId,
                    request);
        }

        public async Task<bool> DeleteProducerPostAsync(
            int producerPostId,
            int userId)
        {
            return await _producerPostRepository
                .DeleteProducerPostAsync(
                    producerPostId,
                    userId);
        }

        private void ValidateRequest(
            CreateProducerPostRequest request)
        {
            if (request.StoryTypeId <= 0)
            {
                throw new ArgumentException(
                    "Please select a story type.");
            }

            if (request.Budget < 0)
            {
                throw new ArgumentException(
                    "Budget cannot be negative.");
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
        public async Task<IEnumerable<ProducerPostResponse>>
    GetProducerPostsByUserIdAsync(int userId)
        {
            return await _producerPostRepository
                .GetProducerPostsByUserIdAsync(userId);
        }
    }
}
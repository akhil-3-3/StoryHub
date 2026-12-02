using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryHub.Application.Services
{
    public class WriterPostService
    {
        private readonly IWriterPostRepository _writerPostRepository;

        public WriterPostService(IWriterPostRepository writerPostRepository)
        {
            _writerPostRepository = writerPostRepository;
        }
        public async Task<int> CreateWriterPostAsync(int userId, CreateWriterPostRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.StoryTitle))
                throw new ArgumentException("Story Title is required");
            if(string.IsNullOrWhiteSpace(request.StoryOneLine))
                throw new ArgumentException("Story OneLine is required");
            if (string.IsNullOrWhiteSpace(request.StorySummary))
                throw new ArgumentException("Story Summary is required");
            if (request.GenreIds == null || request.GenreIds.Count == 0)
                throw new ArgumentException("At least one Genre is required");
            var storyId =
                await _writerPostRepository.CreateWriterPostAsync(userId, request);
            return storyId;

        }
        public async Task<IEnumerable<WriterPostResponse>> GetAllWriterPostsAsync()
        {
            return await _writerPostRepository.GetAllWriterPostsAsync();
        }
        public async Task<WriterPostResponse?> GetWriterPostByIdAsync(int storyId)
        {
            return await _writerPostRepository.GetWriterPostByIdAsync(storyId);
        }
        public async Task<bool> UpdateWriterPostAsync(int storyId, int userId, UpdateWriterPostRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.StoryTitle))
                throw new ArgumentException("Story Title is required");
            if (string.IsNullOrWhiteSpace(request.StoryOneLine))
                throw new ArgumentException("Story Summary is required");
            if (string.IsNullOrWhiteSpace(request.StorySummary))
                throw new ArgumentException("Story Summary required");
            if (request.GenreIds == null || request.GenreIds.Count == 0)
                throw new ArgumentException("At least one Genre is required");

            return await _writerPostRepository.UpdateWriterPostAsync(storyId, userId, request); 

        }
        public async Task<bool> DeleteWriterPostAsync(int storyId, int userId)
        {
            return await _writerPostRepository.DeleteWriterPostAsync(storyId, userId);
        }
        public async Task<bool> LikeWriterPostAsync(int storyId, int userId)
        {
            return await _writerPostRepository.LikeWriterPostAsync(storyId, userId);    
        }
       
        public async Task<int> GetLikeCountAsync(int storyId)
        {
            return await _writerPostRepository.GetLikeCountAsync(storyId);
        }
        public async Task<int> AddCommentAsync(int storyId, int userId, CreateCommentRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Comment))
                throw new ArgumentException("Comment is required");

            return await _writerPostRepository.AddCommentAsync(storyId, userId, request);  


        }
        public async Task<IEnumerable<CommentResponse>> GetCommentsAsync(int storyId)
        {
            return await _writerPostRepository.GetCommentsAsync(storyId);
        }
        public async Task<bool> UpdateCommentAsync(
     int commentId,
     int userId,
     UpdateCommentRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Comment))
                throw new ArgumentException("Comment is required");

            return await _writerPostRepository.UpdateCommentAsync(
                commentId,
                userId,
                request.Comment);
        }
        public async Task<bool> DeleteCommentAsync(int commentId, int userId)
        {
            return await _writerPostRepository.DeleteCommentAsync(commentId, userId);   
        }
        public async Task<IEnumerable<WriterPostResponse>> GetWriterPostsByUserIdAsync(int userId)
        {
            return await _writerPostRepository.GetWriterPostsByUserIdAsync(userId);
        }
    }
}

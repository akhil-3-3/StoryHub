using StoryHub.Application.DTOs;

namespace StoryHub.Application.Interfaces
{
     public interface IWriterPostRepository
    {
        Task<int> CreateWriterPostAsync(int userId, CreateWriterPostRequest request);
        Task<IEnumerable<WriterPostResponse>> GetAllWriterPostsAsync();
        Task<WriterPostResponse?> GetWriterPostByIdAsync(int storyId);
        Task<bool> UpdateWriterPostAsync(int storyId, int userId, UpdateWriterPostRequest request);
        Task<bool> DeleteWriterPostAsync(int storyId, int userId);
        Task<bool> LikeWriterPostAsync(int storyid, int userId);
        Task<int> GetLikeCountAsync(int storyId);
        Task<int> AddCommentAsync(int storyId, int userId, CreateCommentRequest request);
        Task<IEnumerable<CommentResponse>> GetCommentsAsync(int storyId);
        Task<bool> UpdateCommentAsync(int commentId, int userId, string comment);
        Task<bool> DeleteCommentAsync(int commentId, int userId);
        Task<IEnumerable<WriterPostResponse>> GetWriterPostsByUserIdAsync(int userId);

    }
}

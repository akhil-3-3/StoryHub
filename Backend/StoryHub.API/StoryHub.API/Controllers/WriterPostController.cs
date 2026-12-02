using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StoryHub.Application.DTOs;
using StoryHub.Application.Services;
using System.Security.Claims;

namespace Storyhub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WriterPostController : ControllerBase
{
    private readonly WriterPostService _writerPostService;

    public WriterPostController(
        WriterPostService writerPostService)
    {
        _writerPostService = writerPostService;
    }

    [HttpPost]
    [Authorize(Roles = "Writer")]
    public async Task<IActionResult> CreateWriterPost(
        CreateWriterPostRequest request)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var storyId =
            await _writerPostService.CreateWriterPostAsync(
                userId,
                request);

        return Ok(new
        {
            StoryId = storyId,
            Message = "Writer post created successfully"
        });
    }
    [HttpPost("thumbnail")]
    [Authorize]
    public async Task<IActionResult> UploadThumbnail(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest("Please select an image.");

        var allowedExtensions = new[]
        {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    };

        var extension =
            Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
            return BadRequest("Only JPG, JPEG, PNG and WEBP images are allowed.");

        if (file.Length > 5 * 1024 * 1024)
            return BadRequest("Image size cannot exceed 5 MB.");

        var fileName = $"{Guid.NewGuid()}{extension}";

        var uploadFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "wwwroot",
            "uploads",
            "story-thumbnails"
        );

        if (!Directory.Exists(uploadFolder))
            Directory.CreateDirectory(uploadFolder);

        var filePath = Path.Combine(uploadFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var imageUrl = $"/uploads/story-thumbnails/{fileName}";

        return Ok(new
        {
            imageUrl
        });
    }
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAllWriterPosts()
    {
        var posts = await _writerPostService.GetAllWriterPostsAsync();

        return Ok(posts);
    }
    [HttpGet("{storyId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetWriterPostById(int storyId)
    {
        var post = await _writerPostService.GetWriterPostByIdAsync(storyId);

        if (post == null)
            return NotFound("Writer post not found");

        return Ok(post);
    }
    [HttpPut("{StoryId}")]
    [Authorize(Roles = "Writer")]
    
    public async Task<IActionResult> UpdateWriterPost(int storyId, UpdateWriterPostRequest request)
    {
        var UserIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(UserIdClaim, out var userId))
            return Unauthorized();

        var updated =
            await _writerPostService.UpdateWriterPostAsync(storyId, userId, request);

        if (!updated)
            return NotFound("Writer Post not found");

        return Ok("Writer Post Updated Successfully");
    }
    [HttpDelete("{storyId}")]
    [Authorize(Roles = "Writer")]
    public async Task<IActionResult> DeleteWriterPost(int storyId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var deleted =
            await _writerPostService.DeleteWriterPostAsync(storyId, userId);

        if (!deleted)
            return NotFound("Writer Post not found");
        return Ok("Writer Post deleted successfully");

    }
    [HttpPost("{storyId}/like")]
    [Authorize]
    public async Task<IActionResult> LikeWriterPost(int storyId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var liked =
            await _writerPostService.LikeWriterPostAsync(
                storyId,
                userId);

        return Ok(new
        {
            Liked = liked,
            Message = liked
                ? "Post liked successfully"
                : "Post unliked successfully"
        });
    }
   
    [HttpGet("{storyId}/likes")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLikeCountAsync(int storyId)
    {
        var count =
            await _writerPostService.GetLikeCountAsync(storyId);
        return Ok(
            new
            {
                StoryId = storyId,
                LikeCount = count
            });

    }
    [HttpPost("{storyId}/comments")]
    [Authorize]
    public async Task<IActionResult> AddComment(int storyId, CreateCommentRequest request)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var commentId =
            await _writerPostService.AddCommentAsync(storyId, userId, request);

        return Ok(new
        {

            CommentId = commentId,
            Message = "Comment added successfully"
        });
    }
    [HttpGet("{storyId}/comments")]
    [AllowAnonymous]
    public async Task<IActionResult> GetComments(int storyId)
    {
        var comments =
            await _writerPostService.GetCommentsAsync(storyId);

        return Ok(comments);
    }
    [HttpPut("comments/{commentId}")]
    [Authorize]
    public async Task<IActionResult> UpdateComment(
    int commentId,
    UpdateCommentRequest request)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var updated =
            await _writerPostService.UpdateCommentAsync(
                commentId,
                userId,
                request);

        if (!updated)
            return NotFound("Comment not found");

        return Ok("Comment updated successfully");
    }
    [HttpDelete("comments/{commentId}")]
    [Authorize]
    public async Task<IActionResult> DeleteComment(int commentId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if(!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var deleted =
            await _writerPostService.DeleteCommentAsync(commentId, userId);

        if (!deleted)
            return NotFound("Comment not found");

        return Ok("Comment deleted successfully");
    }
    [HttpGet("user/{userId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetWriterPostsByUserId(int userId)
    {
        var posts =
            await _writerPostService.GetWriterPostsByUserIdAsync(userId);

        return Ok(posts);
    }
}
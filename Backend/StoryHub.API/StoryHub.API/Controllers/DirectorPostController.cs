using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StoryHub.Application.DTOs;
using StoryHub.Application.Services;
using System.Security.Claims;

namespace Storyhub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DirectorPostController : ControllerBase
    {
        private readonly DirectorPostService _directorPostService;

        public DirectorPostController(
            DirectorPostService directorPostService)
        {
            _directorPostService = directorPostService;
        }

        [HttpPost]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> CreateDirectorPost(
            CreateDirectorPostRequest request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            try
            {
                var directorPostId =
                    await _directorPostService
                        .CreateDirectorPostAsync(
                            userId,
                            request);

                return Ok(new
                {
                    DirectorPostId = directorPostId,
                    Message = "Director requirement created successfully"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllDirectorPosts()
        {
            var posts =
                await _directorPostService
                    .GetAllDirectorPostsAsync();

            return Ok(posts);
        }

        [HttpGet("{directorPostId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetDirectorPostById(
            int directorPostId)
        {
            var post =
                await _directorPostService
                    .GetDirectorPostByIdAsync(
                        directorPostId);

            if (post == null)
                return NotFound(
                    "Director requirement not found.");

            return Ok(post);
        }

        [HttpGet("user/{userId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetDirectorPostsByUser(
            int userId)
        {
            var posts =
                await _directorPostService
                    .GetDirectorPostsByUserAsync(
                        userId);

            return Ok(posts);
        }

        [HttpPut("{directorPostId}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> UpdateDirectorPost(
            int directorPostId,
            CreateDirectorPostRequest request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            try
            {
                var updated =
                    await _directorPostService
                        .UpdateDirectorPostAsync(
                            directorPostId,
                            userId,
                            request);

                if (!updated)
                    return NotFound(
                        "Director requirement not found.");

                return Ok(new
                {
                    Message =
                        "Director requirement updated successfully"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{directorPostId}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> DeleteDirectorPost(
            int directorPostId)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            var deleted =
                await _directorPostService
                    .DeleteDirectorPostAsync(
                        directorPostId,
                        userId);

            if (!deleted)
                return NotFound(
                    "Director requirement not found.");

            return Ok(new
            {
                Message =
                    "Director requirement deleted successfully"
            });
        }
    }
}
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StoryHub.Application.DTOs;
using StoryHub.Application.Services;
using System.Security.Claims;

namespace Storyhub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProducerPostController : ControllerBase
    {
        private readonly ProducerPostService _producerPostService;

        public ProducerPostController(
            ProducerPostService producerPostService)
        {
            _producerPostService = producerPostService;
        }

        [HttpPost]
        [Authorize(Roles = "Producer")]
        public async Task<IActionResult> CreateProducerPost(
            CreateProducerPostRequest request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            try
            {
                var producerPostId =
                    await _producerPostService
                        .CreateProducerPostAsync(
                            userId,
                            request);

                return Ok(new
                {
                    ProducerPostId = producerPostId,
                    Message = "Producer requirement created successfully"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllProducerPosts()
        {
            var posts =
                await _producerPostService
                    .GetAllProducerPostsAsync();

            return Ok(posts);
        }

        [HttpGet("{producerPostId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProducerPostById(
            int producerPostId)
        {
            var post =
                await _producerPostService
                    .GetProducerPostByIdAsync(
                        producerPostId);

            if (post == null)
                return NotFound(
                    "Producer requirement not found");

            return Ok(post);
        }

        [HttpPut("{producerPostId}")]
        [Authorize(Roles = "Producer")]
        public async Task<IActionResult> UpdateProducerPost(
            int producerPostId,
            CreateProducerPostRequest request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            try
            {
                var updated =
                    await _producerPostService
                        .UpdateProducerPostAsync(
                            producerPostId,
                            userId,
                            request);

                if (!updated)
                    return NotFound(
                        "Producer requirement not found.");

                return Ok(new
                {
                    Message =
                        "Producer requirement updated successfully"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{producerPostId}")]
        [Authorize(Roles = "Producer")]
        public async Task<IActionResult> DeleteProducerPost(
            int producerPostId)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            var deleted =
                await _producerPostService
                    .DeleteProducerPostAsync(
                        producerPostId,
                        userId);

            if (!deleted)
                return NotFound(
                    "Producer requirement not found.");

            return Ok(new
            {
                Message =
                    "Producer requirement deleted successfully"
            });
        }
        [HttpGet("user/{userId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProducerPostsByUserId(
    int userId)
        {
            var posts =
                await _producerPostService
                    .GetProducerPostsByUserIdAsync(userId);

            return Ok(posts);
        }
    }
}